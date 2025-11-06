package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.domain.Problem;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.domain.vo.UserProblemStatusVo;
import org.dromara.edu.domain.vo.UserStatisticsVo;
import org.dromara.edu.mapper.ProblemMapper;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.service.IStatisticsService;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 统计Service业务层处理
 *
 * @author Lion Li
 * @date 2025-11-04
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class StatisticsServiceImpl implements IStatisticsService {

    private final SubmissionMapper submissionMapper;
    private final ProblemMapper problemMapper;

    /**
     * 获取用户统计信息
     *
     * @param userId 用户ID
     * @return 用户统计信息
     */
    @Override
    public UserStatisticsVo getUserStatistics(Long userId) {
        UserStatisticsVo vo = new UserStatisticsVo();

        // 查询题库总数（只统计已通过审核的系统题库）
        LambdaQueryWrapper<Problem> problemWrapper = Wrappers.lambdaQuery();
        problemWrapper.eq(Problem::getProblemType, "1")
            .eq(Problem::getStatus, "1");
        long totalProblems = problemMapper.selectCount(problemWrapper);
        vo.setTotalProblems(totalProblems);

        // 查询用户的所有提交记录（只统计练习模式的非草稿提交）
        LambdaQueryWrapper<Submission> submissionWrapper = Wrappers.lambdaQuery();
        submissionWrapper.eq(Submission::getUserId, userId)
            .eq(Submission::getSubmitType, "1")  // 练习模式
            .eq(Submission::getIsDraft, "0");     // 非草稿
        List<Submission> submissions = submissionMapper.selectList(submissionWrapper);

        // 总提交次数
        long totalSubmissions = submissions.size();
        vo.setTotalSubmissions(totalSubmissions);

        // 通过次数（status = 2 表示通过）
        long acceptedSubmissions = submissions.stream()
            .filter(s -> "2".equals(s.getStatus()))
            .count();
        vo.setAcceptedSubmissions(acceptedSubmissions);

        // 通过率
        double acceptRate = totalSubmissions > 0 
            ? (double) acceptedSubmissions / totalSubmissions * 100 
            : 0.0;
        vo.setAcceptRate(Math.round(acceptRate * 100.0) / 100.0); // 保留两位小数

        // 按题目分组，统计每个题目的状态
        Map<Long, List<Submission>> problemSubmissions = submissions.stream()
            .collect(Collectors.groupingBy(Submission::getProblemId));

        // 已解决题目数（至少有一次通过的题目）
        long solvedProblems = problemSubmissions.entrySet().stream()
            .filter(entry -> entry.getValue().stream().anyMatch(s -> "2".equals(s.getStatus())))
            .count();
        vo.setSolvedProblems(solvedProblems);

        // 尝试中题目数（有提交但从未通过的题目）
        long attemptedProblems = problemSubmissions.entrySet().stream()
            .filter(entry -> entry.getValue().stream().noneMatch(s -> "2".equals(s.getStatus())))
            .count();
        vo.setAttemptedProblems(attemptedProblems);

        // 最后活跃时间（最后一次提交时间）
        submissions.stream()
            .map(Submission::getCreateTime)
            .filter(Objects::nonNull)
            .max(Date::compareTo)
            .ifPresent(vo::setLastActivityTime);

        // TODO: 知识点掌握情况统计（需要关联知识点表）
        vo.setKnowledgePointMap("{}");

        return vo;
    }

    /**
     * 获取用户题目状态列表
     *
     * @param userId 用户ID
     * @return 用户题目状态列表
     */
    @Override
    public List<UserProblemStatusVo> getUserProblemStatus(Long userId) {
        // 查询所有已通过审核的系统题库
        LambdaQueryWrapper<Problem> problemWrapper = Wrappers.lambdaQuery();
        problemWrapper.eq(Problem::getProblemType, "1")
            .eq(Problem::getStatus, "1");
        List<Problem> problems = problemMapper.selectList(problemWrapper);

        // 查询用户的所有提交记录（只统计练习模式的非草稿提交）
        LambdaQueryWrapper<Submission> submissionWrapper = Wrappers.lambdaQuery();
        submissionWrapper.eq(Submission::getUserId, userId)
            .eq(Submission::getSubmitType, "1")  // 练习模式
            .eq(Submission::getIsDraft, "0");     // 非草稿
        List<Submission> submissions = submissionMapper.selectList(submissionWrapper);

        // 按题目分组
        Map<Long, List<Submission>> problemSubmissions = submissions.stream()
            .collect(Collectors.groupingBy(Submission::getProblemId));

        // 构建结果列表
        return problems.stream().map(problem -> {
            UserProblemStatusVo vo = new UserProblemStatusVo();
            vo.setProblemId(problem.getId());

            List<Submission> submissionList = problemSubmissions.get(problem.getId());
            
            if (submissionList == null || submissionList.isEmpty()) {
                // 未开始
                vo.setStatus("UNSOLVED");
                vo.setSubmitCount(0);
                vo.setIsAccepted(false);
            } else {
                // 提交次数
                vo.setSubmitCount(submissionList.size());

                // 是否通过
                boolean isAccepted = submissionList.stream()
                    .anyMatch(s -> "2".equals(s.getStatus()));
                vo.setIsAccepted(isAccepted);

                // 状态
                vo.setStatus(isAccepted ? "SOLVED" : "ATTEMPTED");

                // 最后提交时间
                submissionList.stream()
                    .map(Submission::getCreateTime)
                    .filter(Objects::nonNull)
                    .max(Date::compareTo)
                    .ifPresent(vo::setLastSubmitTime);
            }

            return vo;
        }).collect(Collectors.toList());
    }
}

