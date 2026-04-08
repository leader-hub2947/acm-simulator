package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.common.core.exception.ServiceException;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.Problem;
import org.dromara.edu.domain.ProblemFavorite;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.mapper.ProblemFavoriteMapper;
import org.dromara.edu.mapper.ProblemKnowledgeMapper;
import org.dromara.edu.mapper.ProblemMapper;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.service.IProblemFavoriteService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 题目收藏Service业务层处理
 *
 * @author Lion Li
 * @date 2025-11-07
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class ProblemFavoriteServiceImpl implements IProblemFavoriteService {

    private final ProblemFavoriteMapper baseMapper;
    private final ProblemMapper problemMapper;
    private final ProblemKnowledgeMapper problemKnowledgeMapper;
    private final SubmissionMapper submissionMapper;

    @Override
    public TableDataInfo<ProblemVo> queryFavoriteProblemList(
        String title,
        Long difficulty,
        String knowledgeTag,
        PageQuery pageQuery
    ) {
        Long userId = LoginHelper.getUserId();

        // 使用MyBatis-Plus分页
        Page<ProblemVo> page = new Page<>(pageQuery.getPageNum(), pageQuery.getPageSize());
        Page<ProblemVo> result = baseMapper.selectFavoriteProblemPage(page, userId, title, difficulty, knowledgeTag);

        // 填充知识点标签
        fillKnowledgeTags(result.getRecords());
        // 填充用户状态
        fillUserStatus(result.getRecords());

        // 构建分页结果
        return TableDataInfo.build(result);
    }

    @Override
    public Boolean checkFavorite(Long problemId) {
        Long userId = LoginHelper.getUserId();

        LambdaQueryWrapper<ProblemFavorite> lqw = Wrappers.lambdaQuery(ProblemFavorite.class);
        lqw.eq(ProblemFavorite::getUserId, userId);
        lqw.eq(ProblemFavorite::getProblemId, problemId);

        return baseMapper.selectCount(lqw) > 0;
    }

    @Override
    public Map<Long, Boolean> batchCheckFavorite(List<Long> problemIds) {
        if (problemIds == null || problemIds.isEmpty()) {
            return new HashMap<>();
        }

        Long userId = LoginHelper.getUserId();

        LambdaQueryWrapper<ProblemFavorite> lqw = Wrappers.lambdaQuery(ProblemFavorite.class);
        lqw.eq(ProblemFavorite::getUserId, userId);
        lqw.in(ProblemFavorite::getProblemId, problemIds);

        List<ProblemFavorite> favorites = baseMapper.selectList(lqw);
        Set<Long> favoriteProblemIds = favorites.stream()
            .map(ProblemFavorite::getProblemId)
            .collect(Collectors.toSet());

        // 构建返回结果
        Map<Long, Boolean> result = new HashMap<>();
        for (Long problemId : problemIds) {
            result.put(problemId, favoriteProblemIds.contains(problemId));
        }

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean addFavorite(Long problemId) {
        // 检查题目是否存在
        Problem problem = problemMapper.selectById(problemId);
        if (problem == null) {
            throw new ServiceException("题目不存在");
        }

        Long userId = LoginHelper.getUserId();

        // 检查是否已收藏
        LambdaQueryWrapper<ProblemFavorite> checkLqw = Wrappers.lambdaQuery(ProblemFavorite.class);
        checkLqw.eq(ProblemFavorite::getUserId, userId);
        checkLqw.eq(ProblemFavorite::getProblemId, problemId);

        if (baseMapper.selectCount(checkLqw) > 0) {
            throw new ServiceException("已收藏该题目，无需重复操作");
        }

        // 添加收藏记录
        ProblemFavorite favorite = new ProblemFavorite();
        favorite.setProblemId(problemId);
        favorite.setUserId(userId);

        return baseMapper.insert(favorite) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean removeFavorite(Long problemId) {
        Long userId = LoginHelper.getUserId();

        LambdaQueryWrapper<ProblemFavorite> lqw = Wrappers.lambdaQuery(ProblemFavorite.class);
        lqw.eq(ProblemFavorite::getUserId, userId);
        lqw.eq(ProblemFavorite::getProblemId, problemId);

        int count = baseMapper.delete(lqw);
        if (count == 0) {
            throw new ServiceException("未收藏该题目");
        }

        return true;
    }

    /**
     * 批量填充题目的用户状态
     *
     * @param problemList 题目列表
     */
    private void fillUserStatus(List<ProblemVo> problemList) {
        if (problemList == null || problemList.isEmpty()) {
            return;
        }

        try {
            // 获取当前用户ID
            Long userId = LoginHelper.getUserId();

            // 提取所有题目ID
            List<Long> problemIds = problemList.stream()
                .map(ProblemVo::getId)
                .collect(Collectors.toList());

            // 批量查询用户对这些题目的提交状态
            LambdaQueryWrapper<Submission> lqw = Wrappers.lambdaQuery();
            lqw.eq(Submission::getUserId, userId);
            lqw.in(Submission::getProblemId, problemIds);
            lqw.eq(Submission::getIsDraft, "0"); // 只统计非草稿的提交
            lqw.select(Submission::getProblemId, Submission::getStatus);

            List<Submission> submissions = submissionMapper.selectList(lqw);

            // 将提交记录按题目ID分组
            Map<Long, List<Submission>> submissionMap = submissions.stream()
                .collect(Collectors.groupingBy(Submission::getProblemId));

            // 为每道题目设置用户状态
            for (ProblemVo problemVo : problemList) {
                List<Submission> userSubmissions = submissionMap.get(problemVo.getId());
                if (userSubmissions == null || userSubmissions.isEmpty()) {
                    // 没有提交记录，保持null（前端显示"未尝试"）
                    continue;
                }

                // 检查是否有通过的提交（status=2）
                boolean hasAccepted = userSubmissions.stream()
                    .anyMatch(s -> "2".equals(s.getStatus()));

                if (hasAccepted) {
                    problemVo.setUserStatus("accepted");
                } else {
                    problemVo.setUserStatus("attempted");
                }
            }
        } catch (Exception e) {
            // 获取用户ID失败（未登录）或其他异常，忽略用户状态填充
            log.debug("填充用户状态失败: {}", e.getMessage());
        }
    }

    /**
     * 填充知识点标签
     */
    private void fillKnowledgeTags(List<ProblemVo> problemList) {
        if (problemList == null || problemList.isEmpty()) {
            return;
        }

        List<Long> problemIds = problemList.stream()
            .map(ProblemVo::getId)
            .collect(Collectors.toList());

        // 查询所有题目的知识点关联
        List<Map<String, Object>> knowledgeList = problemKnowledgeMapper.selectProblemKnowledgeTags(problemIds);

        // 按题目ID分组
        Map<Long, List<String>> problemKnowledgeMap = new HashMap<>();
        for (Map<String, Object> item : knowledgeList) {
            Long problemId = (Long) item.get("problem_id");
            String tagName = (String) item.get("tag_name");

            problemKnowledgeMap.computeIfAbsent(problemId, k -> new ArrayList<>()).add(tagName);
        }

        // 设置每个题目的知识点标签
        for (ProblemVo problem : problemList) {
            List<String> tags = problemKnowledgeMap.get(problem.getId());
            problem.setKnowledgeTags(tags != null ? tags : new ArrayList<>());
        }
    }

}

