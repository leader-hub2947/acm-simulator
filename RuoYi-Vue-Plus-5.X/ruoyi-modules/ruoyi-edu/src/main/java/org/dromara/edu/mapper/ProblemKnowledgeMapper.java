package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Param;
import org.dromara.edu.domain.ProblemKnowledge;
import org.dromara.edu.domain.vo.KnowledgeTagVo;

import java.util.List;
import java.util.Map;

/**
 * 题目知识点关联Mapper接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ProblemKnowledgeMapper extends BaseMapper<ProblemKnowledge> {

    /**
     * 根据题目ID查询关联的知识点标签列表
     *
     * @param problemId 题目ID
     * @return 知识点标签列表
     */
    List<KnowledgeTagVo> selectKnowledgeTagsByProblemId(Long problemId);

    /**
     * 根据知识点ID查询关联的题目ID列表
     *
     * @param knowledgeId 知识点ID
     * @return 题目ID列表
     */
    List<Long> selectProblemIdsByKnowledgeId(Long knowledgeId);

    /**
     * 批量查询题目的知识点标签
     *
     * @param problemIds 题目ID列表
     * @return 题目知识点映射列表
     */
    List<Map<String, Object>> selectProblemKnowledgeTags(@Param("problemIds") List<Long> problemIds);

}

