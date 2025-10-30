package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.ForumPost;

/**
 * 论坛帖子业务对象 tb_forum_post
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = ForumPost.class, reverseConvertGenerate = false)
public class ForumPostBo extends BaseEntity {

    /**
     * 帖子ID
     */
    @NotNull(message = "帖子ID不能为空", groups = {EditGroup.class})
    private Long id;

    /**
     * 帖子标题
     */
    @NotBlank(message = "帖子标题不能为空", groups = {AddGroup.class, EditGroup.class})
    private String title;

    /**
     * 帖子内容
     */
    @NotBlank(message = "帖子内容不能为空", groups = {AddGroup.class, EditGroup.class})
    private String content;

    /**
     * 关联题目ID（可为空）
     */
    private Long problemId;

    /**
     * 标签（JSON数组）
     */
    private String tags;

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

}
