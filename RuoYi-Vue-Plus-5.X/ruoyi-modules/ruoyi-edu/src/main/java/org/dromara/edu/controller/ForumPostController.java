package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.excel.utils.ExcelUtil;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.ForumPostBo;
import org.dromara.edu.domain.vo.ForumPostVo;
import org.dromara.edu.service.IForumPostService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 论坛帖子
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/forum/post")
public class ForumPostController extends BaseController {

    private final IForumPostService forumPostService;

    /**
     * 查询论坛帖子列表
     */
    @SaCheckPermission("forum:post:list")
    @GetMapping("/list")
    public TableDataInfo<ForumPostVo> list(ForumPostBo bo, PageQuery pageQuery) {
        return forumPostService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出论坛帖子列表
     */
    @SaCheckPermission("forum:post:export")
    @Log(title = "论坛帖子", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(ForumPostBo bo, HttpServletResponse response) {
        List<ForumPostVo> list = forumPostService.queryList(bo);
        ExcelUtil.exportExcel(list, "论坛帖子", ForumPostVo.class, response);
    }

    /**
     * 获取论坛帖子详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("forum:post:query")
    @GetMapping("/{id}")
    public R<ForumPostVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        // 增加浏览次数
        forumPostService.incrementViewCount(id);
        return R.ok(forumPostService.queryById(id));
    }

    /**
     * 新增论坛帖子
     */
    @SaCheckPermission("forum:post:add")
    @Log(title = "论坛帖子", businessType = BusinessType.INSERT)
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody ForumPostBo bo) {
        return toAjax(forumPostService.insertByBo(bo));
    }

    /**
     * 修改论坛帖子
     */
    @SaCheckPermission("forum:post:edit")
    @Log(title = "论坛帖子", businessType = BusinessType.UPDATE)
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody ForumPostBo bo) {
        return toAjax(forumPostService.updateByBo(bo));
    }

    /**
     * 删除论坛帖子
     *
     * @param ids 主键串
     */
    @SaCheckPermission("forum:post:remove")
    @Log(title = "论坛帖子", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(forumPostService.deleteWithValidByIds(List.of(ids)));
    }

    /**
     * 帖子点赞/取消点赞
     *
     * @param id 帖子ID
     */
    @SaCheckPermission("forum:post:like")
    @Log(title = "帖子点赞", businessType = BusinessType.UPDATE)
    @PostMapping("/like/{id}")
    public R<Void> toggleLike(@NotNull(message = "帖子ID不能为空") @PathVariable Long id) {
        return toAjax(forumPostService.toggleLike(id));
    }

    /**
     * 置顶/取消置顶
     *
     * @param id    帖子ID
     * @param isTop 是否置顶
     */
    @SaCheckPermission("forum:post:top")
    @Log(title = "帖子置顶", businessType = BusinessType.UPDATE)
    @PutMapping("/top/{id}")
    public R<Void> setTop(@NotNull(message = "帖子ID不能为空") @PathVariable Long id,
                          @RequestParam String isTop) {
        return toAjax(forumPostService.setTop(id, isTop));
    }

    /**
     * 设置精华/取消精华
     *
     * @param id        帖子ID
     * @param isEssence 是否精华
     */
    @SaCheckPermission("forum:post:essence")
    @Log(title = "帖子精华", businessType = BusinessType.UPDATE)
    @PutMapping("/essence/{id}")
    public R<Void> setEssence(@NotNull(message = "帖子ID不能为空") @PathVariable Long id,
                              @RequestParam String isEssence) {
        return toAjax(forumPostService.setEssence(id, isEssence));
    }

    /**
     * 锁定/解锁帖子
     *
     * @param id     帖子ID
     * @param status 状态
     */
    @SaCheckPermission("forum:post:status")
    @Log(title = "帖子状态", businessType = BusinessType.UPDATE)
    @PutMapping("/status/{id}")
    public R<Void> setStatus(@NotNull(message = "帖子ID不能为空") @PathVariable Long id,
                             @RequestParam String status) {
        return toAjax(forumPostService.setStatus(id, status));
    }

    /**
     * 获取热门帖子列表
     * 按照点赞数、浏览次数、回复数综合排序
     *
     * @param limit 数量限制，默认10
     */
    @SaCheckPermission("forum:post:list")
    @GetMapping("/hot")
    public R<List<ForumPostVo>> getHotPosts(@RequestParam(defaultValue = "10") Integer limit) {
        return R.ok(forumPostService.queryHotPosts(limit));
    }

    /**
     * 获取标签云数据
     * 统计所有标签的使用次数
     *
     * @param limit 数量限制，默认20
     */
    @SaCheckPermission("forum:post:list")
    @GetMapping("/tags/cloud")
    public R<List<Map<String, Object>>> getTagCloud(@RequestParam(defaultValue = "20") Integer limit) {
        return R.ok(forumPostService.queryTagCloud(limit));
    }

    /**
     * 获取今日发帖数量
     */
    @SaCheckPermission("forum:post:list")
    @GetMapping("/today/count")
    public R<Long> getTodayPostCount() {
        return R.ok(forumPostService.queryTodayPostCount());
    }

}
