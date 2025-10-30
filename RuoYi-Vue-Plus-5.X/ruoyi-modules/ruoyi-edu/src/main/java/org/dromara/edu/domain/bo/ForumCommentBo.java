package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.ForumComment;

/**
 * 论坛评论业务对象 tb_forum_comment
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = ForumComment.class, reverseConvertGenerate = false)
public class ForumCommentBo extends BaseEntity {

    /**
     * 评论ID
     */
    @NotNull(message = "评论ID不能为空", groups = {EditGroup.class})
    private Long id;

    /**
     * 帖子ID
     */
    @NotNull(message = "帖子ID不能为空", groups = {AddGroup.class})
    private Long postId;

    /**
     * 父评论ID（0表示一级评论）
     */
    private Long parentId;

    /**
     * 评论内容
     */
    @NotBlank(message = "评论内容不能为空", groups = {AddGroup.class, EditGroup.class})
    private String content;

    /**
     * 回复目标用户ID
     */
    private Long replyToUserId;

}

