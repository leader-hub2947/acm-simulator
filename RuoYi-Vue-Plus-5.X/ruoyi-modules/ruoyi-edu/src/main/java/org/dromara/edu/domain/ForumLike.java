package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;
import java.time.LocalDateTime;

/**
 * 论坛点赞记录对象 tb_forum_like
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@TableName("tb_forum_like")
public class ForumLike {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 点赞ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 租户编号
     */
    private String tenantId;

    /**
     * 目标类型（1帖子 2评论）
     */
    private String targetType;

    /**
     * 目标ID
     */
    private Long targetId;

    /**
     * 点赞用户ID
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

