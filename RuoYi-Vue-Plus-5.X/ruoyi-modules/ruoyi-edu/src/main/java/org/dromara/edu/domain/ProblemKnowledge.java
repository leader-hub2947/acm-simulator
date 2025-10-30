package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;

/**
 * 题目知识点关联对象 tb_problem_knowledge
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@TableName("tb_problem_knowledge")
public class ProblemKnowledge extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 关联ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 题目ID
     */
    private Long problemId;

    /**
     * 知识点ID
     */
    private Long knowledgeId;

}

