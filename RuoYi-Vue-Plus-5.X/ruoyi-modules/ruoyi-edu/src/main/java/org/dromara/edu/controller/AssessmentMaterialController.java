package org.dromara.edu.controller;

import java.util.List;

import lombok.RequiredArgsConstructor;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.*;
import cn.dev33.satoken.annotation.SaCheckPermission;
import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;
import org.dromara.common.idempotent.annotation.RepeatSubmit;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.web.core.BaseController;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.core.domain.R;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.excel.utils.ExcelUtil;
import org.dromara.edu.domain.vo.AssessmentMaterialVo;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.edu.service.IAssessmentMaterialService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 综测材料
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/assessmentMaterial")
public class AssessmentMaterialController extends BaseController {

    private final IAssessmentMaterialService assessmentMaterialService;

    /**
     * 查询综测材料列表
     */
    @SaCheckPermission("edu:assessmentMaterial:list")
    @GetMapping("/list")
    public TableDataInfo<AssessmentMaterialVo> list(AssessmentMaterialBo bo, PageQuery pageQuery) {
        return assessmentMaterialService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出综测材料列表
     */
    @SaCheckPermission("edu:assessmentMaterial:export")
    @Log(title = "综测材料", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(AssessmentMaterialBo bo, HttpServletResponse response) {
        List<AssessmentMaterialVo> list = assessmentMaterialService.queryList(bo);
        ExcelUtil.exportExcel(list, "综测材料", AssessmentMaterialVo.class, response);
    }

    /**
     * 获取综测材料详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:assessmentMaterial:query")
    @GetMapping("/{id}")
    public R<AssessmentMaterialVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(assessmentMaterialService.queryById(id));
    }

    /**
     * 新增综测材料
     */
    @SaCheckPermission("edu:assessmentMaterial:add")
    @Log(title = "综测材料", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody AssessmentMaterialBo bo) {
        return toAjax(assessmentMaterialService.insertByBo(bo));
    }

    /**
     * 修改综测材料
     */
    @SaCheckPermission("edu:assessmentMaterial:edit")
    @Log(title = "综测材料", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody AssessmentMaterialBo bo) {
        return toAjax(assessmentMaterialService.updateByBo(bo));
    }

    /**
     * 删除综测材料
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:assessmentMaterial:remove")
    @Log(title = "综测材料", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(assessmentMaterialService.deleteWithValidByIds(List.of(ids), true));
    }
}
