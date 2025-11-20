package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serial;
import java.time.LocalDateTime;

/**
 * 题目收藏对象 tb_problem_favorite
 *
 * @author Lion Li
 * @date 2025-11-07
 */
@Data
@TableName("tb_problem_favorite")
public class ProblemFavorite {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 收藏ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 租户编号
     */
    private String tenantId;

    /**
     * 题目ID
     */
    private Long problemId;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 创建者
     */
    private Long createBy;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

}

