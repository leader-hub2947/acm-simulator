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
import org.dromara.common.idempotent.annotation.RepeatSubmit;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.KnowledgeTagBo;
import org.dromara.edu.domain.vo.KnowledgeTagVo;
import org.dromara.edu.service.IKnowledgeTagService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 知识点标签
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/knowledgeTag")
public class KnowledgeTagController extends BaseController {

    private final IKnowledgeTagService knowledgeTagService;

    /**
     * 查询知识点标签列表
     */
    @SaCheckPermission("edu:knowledgeTag:list")
    @GetMapping("/list")
    public TableDataInfo<KnowledgeTagVo> list(KnowledgeTagBo bo, PageQuery pageQuery) {
        return knowledgeTagService.queryPageList(bo, pageQuery);
    }

    /**
     * 查询所有知识点标签（用于下拉选择）
     */
    @SaCheckPermission("edu:knowledgeTag:list")
    @GetMapping("/all")
    public R<List<KnowledgeTagVo>> getAllTags() {
        return R.ok(knowledgeTagService.queryAllTags());
    }

    /**
     * 根据分类查询知识点标签
     */
    @SaCheckPermission("edu:knowledgeTag:list")
    @GetMapping("/category/{category}")
    public R<List<KnowledgeTagVo>> getByCategory(@PathVariable String category) {
        return R.ok(knowledgeTagService.queryByCategory(category));
    }

    /**
     * 导出知识点标签列表
     */
    @SaCheckPermission("edu:knowledgeTag:export")
    @Log(title = "知识点标签", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(KnowledgeTagBo bo, HttpServletResponse response) {
        List<KnowledgeTagVo> list = knowledgeTagService.queryList(bo);
        ExcelUtil.exportExcel(list, "知识点标签", KnowledgeTagVo.class, response);
    }

    /**
     * 获取知识点标签详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:knowledgeTag:query")
    @GetMapping("/{id}")
    public R<KnowledgeTagVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        return R.ok(knowledgeTagService.queryById(id));
    }

    /**
     * 新增知识点标签
     */
    @SaCheckPermission("edu:knowledgeTag:add")
    @Log(title = "知识点标签", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody KnowledgeTagBo bo) {
        return toAjax(knowledgeTagService.insertByBo(bo));
    }

    /**
     * 修改知识点标签
     */
    @SaCheckPermission("edu:knowledgeTag:edit")
    @Log(title = "知识点标签", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody KnowledgeTagBo bo) {
        return toAjax(knowledgeTagService.updateByBo(bo));
    }

    /**
     * 删除知识点标签
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:knowledgeTag:remove")
    @Log(title = "知识点标签", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(knowledgeTagService.deleteWithValidByIds(List.of(ids), true));
    }

}

