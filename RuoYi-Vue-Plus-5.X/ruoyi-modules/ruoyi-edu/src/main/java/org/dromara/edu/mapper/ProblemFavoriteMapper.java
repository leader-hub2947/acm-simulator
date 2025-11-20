package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.apache.ibatis.annotations.Param;
import org.dromara.edu.domain.ProblemFavorite;
import org.dromara.edu.domain.vo.ProblemVo;

/**
 * 题目收藏Mapper接口
 *
 * @author Lion Li
 * @date 2025-11-07
 */
public interface ProblemFavoriteMapper extends BaseMapper<ProblemFavorite> {

    /**
     * 分页查询用户收藏的题目列表
     *
     * @param page 分页对象
     * @param userId 用户ID
     * @param title 题目标题（可选）
     * @param difficulty 难度（可选）
     * @param knowledgeTag 知识点（可选）
     * @return 题目分页列表
     */
    Page<ProblemVo> selectFavoriteProblemPage(
        Page<ProblemVo> page,
        @Param("userId") Long userId,
        @Param("title") String title,
        @Param("difficulty") Long difficulty,
        @Param("knowledgeTag") String knowledgeTag
    );

}

