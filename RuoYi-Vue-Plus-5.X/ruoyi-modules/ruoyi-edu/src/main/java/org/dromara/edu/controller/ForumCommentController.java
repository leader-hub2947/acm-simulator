package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.ForumCommentBo;
import org.dromara.edu.domain.vo.ForumCommentVo;
import org.dromara.edu.service.IForumCommentService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 论坛评论
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/forum/comment")
public class ForumCommentController extends BaseController {

    private final IForumCommentService forumCommentService;

    /**
     * 查询论坛评论列表
     */
    @SaCheckPermission("forum:comment:list")
    @GetMapping("/list")
    public TableDataInfo<ForumCommentVo> list(ForumCommentBo bo, PageQuery pageQuery) {
        return forumCommentService.queryPageList(bo, pageQuery);
    }

    /**
     * 根据帖子ID查询评论列表（树形结构）
     *
     * @param postId 帖子ID
     */
    @SaCheckPermission("forum:comment:list")
    @GetMapping("/post/{postId}")
    public TableDataInfo<ForumCommentVo> listByPostId(@NotNull(message = "帖子ID不能为空") @PathVariable Long postId,
                                                       PageQuery pageQuery) {
        return forumCommentService.queryListByPostId(postId, pageQuery);
    }

    /**
     * 获取论坛评论详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("forum:comment:query")
    @GetMapping("/{id}")
    public R<ForumCommentVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        return R.ok(forumCommentService.queryById(id));
    }

    /**
     * 新增论坛评论
     */
    @SaCheckPermission("forum:comment:add")
    @Log(title = "论坛评论", businessType = BusinessType.INSERT)
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody ForumCommentBo bo) {
        return toAjax(forumCommentService.insertByBo(bo));
    }

    /**
     * 修改论坛评论
     */
    @SaCheckPermission("forum:comment:edit")
    @Log(title = "论坛评论", businessType = BusinessType.UPDATE)
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody ForumCommentBo bo) {
        return toAjax(forumCommentService.updateByBo(bo));
    }

    /**
     * 删除论坛评论
     *
     * @param ids 主键串
     */
    @SaCheckPermission("forum:comment:remove")
    @Log(title = "论坛评论", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(forumCommentService.deleteWithValidByIds(List.of(ids)));
    }

    /**
     * 评论点赞/取消点赞
     *
     * @param id 评论ID
     */
    @SaCheckPermission("forum:comment:like")
    @Log(title = "评论点赞", businessType = BusinessType.UPDATE)
    @PostMapping("/like/{id}")
    public R<Void> toggleLike(@NotNull(message = "评论ID不能为空") @PathVariable Long id) {
        return toAjax(forumCommentService.toggleLike(id));
    }

}

