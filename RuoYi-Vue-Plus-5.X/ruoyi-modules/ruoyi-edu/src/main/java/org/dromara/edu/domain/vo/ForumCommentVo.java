package org.dromara.edu.domain.vo;


import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.edu.domain.ForumComment;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 论坛评论视图对象 tb_forum_comment
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = ForumComment.class)
public class ForumCommentVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 评论ID
     */
    @ExcelProperty(value = "评论ID")
    private Long id;

    /**
     * 帖子ID
     */
    @ExcelProperty(value = "帖子ID")
    private Long postId;

    /**
     * 父评论ID
     */
    @ExcelProperty(value = "父评论ID")
    private Long parentId;

    /**
     * 评论人用户ID
     */
    @ExcelProperty(value = "评论人用户ID")
    private Long userId;

    /**
     * 评论人昵称
     */
    @ExcelProperty(value = "评论人昵称")
    private String nickName;

    /**
     * 评论人头像
     */
    private String avatar;

    /**
     * 评论内容
     */
    @ExcelProperty(value = "评论内容")
    private String content;

    /**
     * 点赞数
     */
    @ExcelProperty(value = "点赞数")
    private Integer likeCount;

    /**
     * 回复目标用户ID
     */
    @ExcelProperty(value = "回复目标用户ID")
    private Long replyToUserId;

    /**
     * 回复目标用户昵称
     */
    @ExcelProperty(value = "回复目标用户昵称")
    private String replyToNickName;

    /**
     * 当前用户是否点赞
     */
    private Boolean isLiked;

    /**
     * 子评论列表
     */
    private List<ForumCommentVo> children;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private LocalDateTime createTime;

}

