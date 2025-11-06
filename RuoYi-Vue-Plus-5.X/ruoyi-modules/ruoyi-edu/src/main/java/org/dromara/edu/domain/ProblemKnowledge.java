package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.Date;

/**
 * 题目知识点关联对象 tb_problem_knowledge
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@TableName("tb_problem_knowledge")
public class ProblemKnowledge implements Serializable {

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

    /**
     * 创建者
     */
    @TableField(fill = FieldFill.INSERT)
    private Long createBy;

    /**
     * 创建时间
     */
    @TableField(fill = FieldFill.INSERT)
    private Date createTime;

}

