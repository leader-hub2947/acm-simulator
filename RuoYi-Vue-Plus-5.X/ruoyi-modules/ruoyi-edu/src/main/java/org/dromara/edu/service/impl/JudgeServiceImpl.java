package org.dromara.edu.service.impl;

import cn.hutool.json.JSONUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.domain.Problem;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.domain.TestCase;
import org.dromara.edu.domain.vo.JudgeResultVo;
import org.dromara.edu.judge.compiler.CompilerFactory;
import org.dromara.edu.judge.compiler.LanguageCompiler;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;
import org.dromara.edu.judge.dto.ExecuteResult;
import org.dromara.edu.judge.executor.DockerExecutor;
import org.dromara.edu.judge.util.OutputComparator;
import org.dromara.edu.mapper.ProblemMapper;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.mapper.TestCaseMapper;
import org.dromara.edu.service.IJudgeService;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * 判题服务实现 - 基于Docker沙箱
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class JudgeServiceImpl implements IJudgeService {

    private final SubmissionMapper submissionMapper;
    private final ProblemMapper problemMapper;
    private final TestCaseMapper testCaseMapper;
    private final DockerExecutor dockerExecutor;
    private final CompilerFactory compilerFactory;
    private final DockerJudgeConfig config;

    /**
     * 执行判题
     *
     * @param submissionId 提交ID
     * @return 判题结果
     */
    @Override
    public JudgeResultVo judge(Long submissionId) {
        log.info("开始判题: submissionId={}", submissionId);

        // 更新状态为判题中
        updateSubmissionStatus(submissionId, "1", null);

        // 获取提交记录
        Submission submission = submissionMapper.selectById(submissionId);
        if (submission == null) {
            log.error("提交记录不存在: {}", submissionId);
            return createErrorResult("提交记录不存在");
        }

        // 获取题目信息
        Problem problem = problemMapper.selectById(submission.getProblemId());
        if (problem == null) {
            log.error("题目不存在: {}", submission.getProblemId());
            updateSubmissionStatus(submissionId, "8", "题目不存在");
            return createErrorResult("题目不存在");
        }

        // 获取测试用例
        LambdaQueryWrapper<TestCase> wrapper = Wrappers.lambdaQuery();
        wrapper.eq(TestCase::getProblemId, problem.getId())
               .orderByAsc(TestCase::getSortOrder);
        List<TestCase> testCases = testCaseMapper.selectList(wrapper);

        if (testCases.isEmpty()) {
            log.error("题目没有测试用例: {}", problem.getId());
            updateSubmissionStatus(submissionId, "8", "题目没有测试用例");
            return createErrorResult("题目没有测试用例");
        }

        // 执行判题
        JudgeResultVo result = executeJudge(submission, problem, testCases);

        // 更新提交记录
        updateSubmissionResult(submissionId, result);

        // 更新题目统计信息
        updateProblemStatistics(problem.getId(), "2".equals(result.getStatus()));

        log.info("判题完成: submissionId={}, status={}", submissionId, result.getStatus());
        return result;
    }

    /**
     * 执行判题逻辑
     */
    private JudgeResultVo executeJudge(Submission submission, Problem problem, List<TestCase> testCases) {
        JudgeResultVo result = new JudgeResultVo();
        result.setTestCaseResults(new ArrayList<>());
        result.setTotalCases(testCases.size());
        result.setPassedCases(0);
        result.setScore(0);
        result.setRunTime(0L);
        result.setRunMemory(0L);

        // 获取语言编译器
        LanguageCompiler compiler;
        try {
            compiler = compilerFactory.getCompiler(submission.getLanguage());
        } catch (Exception e) {
            result.setStatus("8");
            result.setErrorMessage("不支持的编程语言: " + submission.getLanguage());
            return result;
        }

        // 语法验证
        CompileResult syntaxCheck = compiler.validateSyntax(submission.getCode());
        if (!syntaxCheck.getSuccess()) {
            result.setStatus("6");
            result.setErrorMessage("语法错误: " + syntaxCheck.getErrorMessage());
            return result;
        }

        // 创建工作目录
        String workDir = null;
        try {
            workDir = createWorkDirectory();

            // 编译代码（如果需要）
            CompileResult compileResult = compiler.compile(workDir, submission.getCode());
            if (!compileResult.getSuccess()) {
                result.setStatus("6");
                result.setErrorMessage("编译失败: " + compileResult.getErrorMessage());
                return result;
            }

            // 确保Docker镜像存在
            try {
                dockerExecutor.pullImageIfNotExists(compiler.getDockerImage());
            } catch (Exception e) {
                log.error("拉取Docker镜像失败", e);
                result.setStatus("8");
                result.setErrorMessage("Docker镜像准备失败: " + e.getMessage());
            return result;
        }

        // 执行每个测试用例
        boolean allPassed = true;
        int totalScore = 0;
        long maxRunTime = 0;
        long maxRunMemory = 0;

        for (int i = 0; i < testCases.size(); i++) {
            TestCase testCase = testCases.get(i);
            JudgeResultVo.TestCaseResultVo caseResult = runTestCase(
                    compiler,
                    workDir,
                testCase,
                problem.getTimeLimit(),
                problem.getMemoryLimit(),
                i + 1
            );

            result.getTestCaseResults().add(caseResult);

            if ("2".equals(caseResult.getStatus())) {
                result.setPassedCases(result.getPassedCases() + 1);
                    totalScore += caseResult.getScore() != null ? caseResult.getScore() : 0;
            } else {
                allPassed = false;
            }

                // 安全处理空值
                if (caseResult.getRunTime() != null) {
            maxRunTime = Math.max(maxRunTime, caseResult.getRunTime());
                }
                if (caseResult.getRunMemory() != null) {
            maxRunMemory = Math.max(maxRunMemory, caseResult.getRunMemory());
                }
        }

        result.setScore(totalScore);
        result.setRunTime(maxRunTime);
        result.setRunMemory(maxRunMemory);

        // 设置最终状态
        if (allPassed) {
            result.setStatus("2"); // 通过
        } else {
            // 根据第一个失败的用例设置状态
            for (JudgeResultVo.TestCaseResultVo caseResult : result.getTestCaseResults()) {
                if (!"2".equals(caseResult.getStatus())) {
                    result.setStatus(caseResult.getStatus());
                    result.setErrorMessage(caseResult.getErrorMessage());
                    break;
                }
                }
            }

        } catch (Exception e) {
            log.error("判题执行失败", e);
            result.setStatus("8");
            result.setErrorMessage("系统错误: " + e.getMessage());
        } finally {
            // 清理工作目录
            if (workDir != null) {
                deleteDirectory(workDir);
            }
        }

        return result;
    }

    /**
     * 运行单个测试用例
     */
    private JudgeResultVo.TestCaseResultVo runTestCase(
        LanguageCompiler compiler,
        String workDir,
        TestCase testCase,
        Long timeLimit,
        Long memoryLimit,
        int caseIndex
    ) {
        JudgeResultVo.TestCaseResultVo result = new JudgeResultVo.TestCaseResultVo();
        result.setTestCaseId(testCase.getId());
        result.setCaseIndex(caseIndex);
        result.setInputData(testCase.getInputData());
        result.setExpectedOutput(testCase.getOutputData());
        result.setScore(testCase.getScore() != null ? testCase.getScore() : 0);

        // 初始化默认值，防止空指针
        result.setRunTime(0L);
        result.setRunMemory(0L);

        try {
            // 写入输入文件
            String inputFile = "input.txt";
            Files.write(Paths.get(workDir, inputFile), testCase.getInputData().getBytes(StandardCharsets.UTF_8));

            // 获取运行命令
            String runCommand = compiler.getRunCommand(workDir, inputFile);

            // 执行代码
            ExecuteResult executeResult = dockerExecutor.execute(
                compiler.getDockerImage(),
                workDir,
                runCommand,
                timeLimit != null ? timeLimit / 1000 : config.getDefaultTimeout(),
                memoryLimit != null ? memoryLimit : config.getDefaultMemoryLimit()
            );

            // 设置运行时间和内存（安全处理null值）
            if (executeResult.getRunTime() != null) {
                result.setRunTime(executeResult.getRunTime());
            }
            if (executeResult.getMemoryUsage() != null) {
                result.setRunMemory(executeResult.getMemoryUsage());
            }

            // 检查执行结果
            if (Boolean.TRUE.equals(executeResult.getTimeout())) {
                result.setStatus("4"); // 超时
                result.setErrorMessage("运行超时");
                result.setScore(0);
                return result;
            }

            if (Boolean.TRUE.equals(executeResult.getMemoryExceeded())) {
                result.setStatus("5"); // 内存超限
                result.setErrorMessage("内存超限");
                result.setScore(0);
                return result;
            }

            if (!Boolean.TRUE.equals(executeResult.getSuccess())) {
                result.setStatus("7"); // 运行错误
                result.setErrorMessage(executeResult.getErrorMessage() != null ? executeResult.getErrorMessage() : "运行错误");
                result.setScore(0);
                return result;
            }

            // 获取输出
            String output = executeResult.getOutput();
            result.setActualOutput(output);

            // 比较输出
            boolean matched = OutputComparator.compare(testCase.getOutputData(), output);
            
            if (matched) {
                result.setStatus("2"); // 通过
            } else {
                result.setStatus("3"); // 答案错误
                result.setErrorMessage("输出不匹配");
                result.setScore(0);
                
                // 记录相似度(用于调试)
                double similarity = OutputComparator.similarity(testCase.getOutputData(), output);
                log.debug("输出不匹配,相似度: {}", similarity);
            }

        } catch (Exception e) {
            log.error("运行测试用例失败", e);
            result.setStatus("8"); // 系统错误
            result.setErrorMessage("系统错误: " + e.getMessage());
            result.setScore(0);
        }

        return result;
    }


    /**
     * 创建工作目录
     */
    private String createWorkDirectory() {
        try {
            String baseDir = config.getWorkDir();
            Files.createDirectories(Paths.get(baseDir));
            String workDir = baseDir + "/judge_" + UUID.randomUUID();
            Files.createDirectories(Paths.get(workDir));
            return workDir;
        } catch (IOException e) {
            log.error("创建工作目录失败", e);
            throw new RuntimeException("创建工作目录失败: " + e.getMessage());
        }
    }

    /**
     * 删除工作目录
     */
    private void deleteDirectory(String directory) {
        try {
            java.io.File dir = new java.io.File(directory);
            if (dir.exists()) {
                deleteDirectoryRecursive(dir);
            }
        } catch (Exception e) {
            log.warn("删除工作目录失败: {}", directory, e);
        }
    }

    /**
     * 递归删除目录
     */
    private void deleteDirectoryRecursive(java.io.File directory) {
        if (directory.isDirectory()) {
            java.io.File[] files = directory.listFiles();
            if (files != null) {
                for (java.io.File file : files) {
                    deleteDirectoryRecursive(file);
                }
            }
        }
        directory.delete();
    }

    /**
     * 更新提交状态
     */
    private void updateSubmissionStatus(Long submissionId, String status, String errorMessage) {
        Submission submission = new Submission();
        submission.setId(submissionId);
        submission.setStatus(status);
        submission.setErrorMessage(errorMessage);
        submissionMapper.updateById(submission);
    }

    /**
     * 更新提交结果
     */
    private void updateSubmissionResult(Long submissionId, JudgeResultVo result) {
        Submission submission = new Submission();
        submission.setId(submissionId);
        submission.setStatus(result.getStatus());
        submission.setErrorMessage(result.getErrorMessage());
        submission.setRunTime(result.getRunTime());
        submission.setRunMemory(result.getRunMemory());
        submission.setPassedCases(result.getPassedCases());
        submission.setTotalCases(result.getTotalCases());
        submission.setScore(result.getScore());
        submission.setJudgeDetail(JSONUtil.toJsonStr(result.getTestCaseResults()));
        submissionMapper.updateById(submission);
    }

    /**
     * 更新题目统计信息
     */
    private void updateProblemStatistics(Long problemId, boolean accepted) {
        Problem problem = problemMapper.selectById(problemId);
        if (problem != null) {
            problem.setSubmitCount((problem.getSubmitCount() != null ? problem.getSubmitCount() : 0) + 1);
            if (accepted) {
                problem.setAcceptCount((problem.getAcceptCount() != null ? problem.getAcceptCount() : 0) + 1);
            }
            // 计算通过率
            if (problem.getSubmitCount() > 0) {
                long rate = (problem.getAcceptCount() * 100) / problem.getSubmitCount();
                problem.setAcceptRate(rate);
            }
            problemMapper.updateById(problem);
        }
    }

    /**
     * 创建错误结果
     */
    private JudgeResultVo createErrorResult(String errorMessage) {
        JudgeResultVo result = new JudgeResultVo();
        result.setStatus("8");
        result.setErrorMessage(errorMessage);
        result.setPassedCases(0);
        result.setTotalCases(0);
        result.setScore(0);
        result.setRunTime(0L);
        result.setRunMemory(0L);
        result.setTestCaseResults(new ArrayList<>());
        return result;
    }
}

