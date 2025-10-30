package org.dromara.edu.domain.vo;


import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import org.dromara.edu.domain.ForumPost;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 论坛帖子视图对象 tb_forum_post
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = ForumPost.class)
public class ForumPostVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 帖子ID
     */
    @ExcelProperty(value = "帖子ID")
    private Long id;

    /**
     * 帖子标题
     */
    @ExcelProperty(value = "帖子标题")
    private String title;

    /**
     * 帖子内容
     */
    @ExcelProperty(value = "帖子内容")
    private String content;

    /**
     * 发帖人用户ID
     */
    @ExcelProperty(value = "发帖人用户ID")
    private Long userId;

    /**
     * 发帖人昵称
     */
    @ExcelProperty(value = "发帖人昵称")
    private String nickName;

    /**
     * 发帖人头像
     */
    private String avatar;

    /**
     * 关联题目ID
     */
    @ExcelProperty(value = "关联题目ID")
    private Long problemId;

    /**
     * 题目标题
     */
    @ExcelProperty(value = "题目标题")
    private String problemTitle;

    /**
     * 标签（JSON数组）
     */
    @ExcelProperty(value = "标签")
    private String tags;

    /**
     * 浏览次数
     */
    @ExcelProperty(value = "浏览次数")
    private Integer viewCount;

    /**
     * 点赞数
     */
    @ExcelProperty(value = "点赞数")
    private Integer likeCount;

    /**
     * 回复数
     */
    @ExcelProperty(value = "回复数")
    private Integer replyCount;

    /**
     * 是否置顶（0否 1是）
     */
    @ExcelProperty(value = "是否置顶", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "sys_yes_no")
    private String isTop;

    /**
     * 是否精华（0否 1是）
     */
    @ExcelProperty(value = "是否精华", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "sys_yes_no")
    private String isEssence;

    /**
     * 帖子状态（0正常 1已锁定 2已隐藏）
     */
    @ExcelProperty(value = "帖子状态")
    private String status;

    /**
     * 当前用户是否点赞
     */
    private Boolean isLiked;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private LocalDateTime createTime;

}
