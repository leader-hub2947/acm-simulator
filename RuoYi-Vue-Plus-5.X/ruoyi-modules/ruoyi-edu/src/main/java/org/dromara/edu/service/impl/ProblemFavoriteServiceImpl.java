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
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.mapper.ProblemFavoriteMapper;
import org.dromara.edu.mapper.ProblemKnowledgeMapper;
import org.dromara.edu.mapper.ProblemMapper;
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

