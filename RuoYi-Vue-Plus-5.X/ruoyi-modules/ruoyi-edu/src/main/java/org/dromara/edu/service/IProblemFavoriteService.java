package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.vo.ProblemVo;

import java.util.List;
import java.util.Map;

/**
 * 题目收藏Service接口
 *
 * @author Lion Li
 * @date 2025-11-07
 */
public interface IProblemFavoriteService {

    /**
     * 查询当前用户收藏的题目列表
     *
     * @param title 题目标题（可选）
     * @param difficulty 难度（可选）
     * @param knowledgeTag 知识点（可选）
     * @param pageQuery 分页参数
     * @return 题目分页列表
     */
    TableDataInfo<ProblemVo> queryFavoriteProblemList(
        String title,
        Long difficulty,
        String knowledgeTag,
        PageQuery pageQuery
    );

    /**
     * 检查题目是否已收藏
     *
     * @param problemId 题目ID
     * @return 是否已收藏
     */
    Boolean checkFavorite(Long problemId);

    /**
     * 批量检查题目收藏状态
     *
     * @param problemIds 题目ID列表
     * @return 收藏状态映射（题目ID -> 是否已收藏）
     */
    Map<Long, Boolean> batchCheckFavorite(List<Long> problemIds);

    /**
     * 添加收藏
     *
     * @param problemId 题目ID
     * @return 是否添加成功
     */
    Boolean addFavorite(Long problemId);

    /**
     * 取消收藏
     *
     * @param problemId 题目ID
     * @return 是否取消成功
     */
    Boolean removeFavorite(Long problemId);

}

