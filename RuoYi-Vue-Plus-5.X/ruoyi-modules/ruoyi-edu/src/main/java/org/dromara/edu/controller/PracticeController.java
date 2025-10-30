package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.ProblemBo;
import org.dromara.edu.domain.bo.SubmissionBo;
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.domain.vo.SubmissionVo;
import org.dromara.edu.service.IProblemService;
import org.dromara.edu.service.ISubmissionService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 练习中心控制器
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/practice")
public class PracticeController extends BaseController {

    private final IProblemService problemService;
    private final ISubmissionService submissionService;

    /**
     * 查询练习题目列表（仅显示已通过审核的系统题库）
     */
    @GetMapping("/problems")
    public TableDataInfo<ProblemVo> listProblems(ProblemBo bo, PageQuery pageQuery) {
        // 只查询已通过审核的系统题库
        bo.setProblemType("1");
        bo.setStatus("1");
        return problemService.queryPageList(bo, pageQuery);
    }

    /**
     * 获取练习题目详情
     *
     * @param id 题目ID
     */
    @GetMapping("/problem/{id}")
    public R<ProblemVo> getProblemDetail(@PathVariable Long id) {
        ProblemVo problem = problemService.queryDetailById(id);
        // 不返回测试用例的输出数据，只返回样例
        if (problem.getTestCases() != null) {
            problem.getTestCases().forEach(testCase -> {
                if (!"1".equals(testCase.getIsSample())) {
                    testCase.setOutputData(null);
                }
            });
        }
        return R.ok(problem);
    }

    /**
     * 获取我的提交记录
     *
     * @param problemId 题目ID（可选）
     */
    @GetMapping("/mysubmissions")
    public TableDataInfo<SubmissionVo> getMySubmissions(
        @RequestParam(required = false) Long problemId,
        PageQuery pageQuery) {
        Long userId = LoginHelper.getUserId();
        
        if (problemId != null) {
            return submissionService.queryUserSubmissions(problemId, userId, pageQuery);
        } else {
            SubmissionBo bo = new SubmissionBo();
            bo.setUserId(userId);
            bo.setSubmitType("1"); // 练习模式
            return submissionService.queryPageList(bo, pageQuery);
        }
    }

    /**
     * 提交练习代码
     *
     * @param bo 提交信息
     */
    @PostMapping("/submit")
    public R<Long> submit(@RequestBody SubmissionBo bo) {
        // 设置为练习模式
        bo.setSubmitType("1");
        bo.setUserId(LoginHelper.getUserId());
        Long submissionId = submissionService.submitAndJudge(bo);
        return R.ok(submissionId);
    }

    /**
     * 获取提交结果
     *
     * @param id 提交ID
     */
    @GetMapping("/submission/{id}")
    public R<SubmissionVo> getSubmissionResult(@PathVariable Long id) {
        SubmissionVo submission = submissionService.queryById(id);
        
        // 验证是否是当前用户的提交
        if (!LoginHelper.getUserId().equals(submission.getUserId())) {
            return R.fail("无权查看该提交记录");
        }
        
        return R.ok(submission);
    }

    /**
     * 保存代码草稿（不判题）
     *
     * @param bo 提交信息
     */
    @PostMapping("/saveDraft")
    public R<Void> saveDraft(@RequestBody SubmissionBo bo) {
        bo.setSubmitType("1"); // 练习模式
        bo.setUserId(LoginHelper.getUserId());
        submissionService.saveDraft(bo);
        return R.ok();
    }

    /**
     * 获取用户最近的代码
     *
     * @param problemId 题目ID
     * @param language 编程语言
     */
    @GetMapping("/latestCode/{problemId}/{language}")
    public R<String> getLatestCode(@PathVariable Long problemId, @PathVariable String language) {
        Long userId = LoginHelper.getUserId();
        String code = submissionService.getLatestCode(problemId, userId, language);
        // 使用 R.ok(msg, data) 形式，确保代码在 data 字段中
        return R.ok("操作成功", code != null ? code : "");
    }
}

