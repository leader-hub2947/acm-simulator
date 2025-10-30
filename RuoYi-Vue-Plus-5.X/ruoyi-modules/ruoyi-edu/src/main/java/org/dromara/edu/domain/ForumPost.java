package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;

/**
 * 论坛帖子对象 tb_forum_post
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_forum_post")
public class ForumPost extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 帖子ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 租户编号
     */
    private String tenantId;

    /**
     * 帖子标题
     */
    private String title;

    /**
     * 帖子内容
     */
    private String content;

    /**
     * 发帖人用户ID
     */
    private Long userId;

    /**
     * 关联题目ID（可为空）
     */
    private Long problemId;

    /**
     * 标签（JSON数组）
     */
    private String tags;

    /**
     * 浏览次数
     */
    private Integer viewCount;

    /**
     * 点赞数
     */
    private Integer likeCount;

    /**
     * 回复数
     */
    private Integer replyCount;

    /**
     * 是否置顶（0否 1是）
     */
    private String isTop;

    /**
     * 是否精华（0否 1是）
     */
    private String isEssence;

    /**
     * 帖子状态（0正常 1已锁定 2已隐藏）
     */
    private String status;

    /**
     * 创建部门
     */
    private Long createDept;

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

}
