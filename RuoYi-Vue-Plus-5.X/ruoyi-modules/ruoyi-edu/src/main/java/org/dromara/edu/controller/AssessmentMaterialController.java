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
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.edu.domain.vo.AssessmentMaterialVo;
import org.dromara.edu.service.IAssessmentMaterialService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 综测材料Controller
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/assessment/material")
public class AssessmentMaterialController extends BaseController {

    private final IAssessmentMaterialService assessmentMaterialService;

    /**
     * 查询综测材料列表
     */
    @SaCheckPermission("edu:assessment:material:list")
    @GetMapping("/list")
    public TableDataInfo<AssessmentMaterialVo> list(AssessmentMaterialBo bo, PageQuery pageQuery) {
        // 教师和管理员查询所有材料
        return assessmentMaterialService.queryPageList(bo, pageQuery);
    }

    /**
     * 查询我的综测材料列表（学生端专用）
     * 注意：必须放在 /{id} 之前，否则会被 /{id} 匹配
     */
    @SaCheckPermission("edu:assessment:material:student")
    @GetMapping("/myList")
    public TableDataInfo<AssessmentMaterialVo> myList(AssessmentMaterialBo bo, PageQuery pageQuery) {
        // 自动设置为当前登录用户
        bo.setUserId(LoginHelper.getUserId());
        return assessmentMaterialService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出综测材料列表
     */
    @SaCheckPermission("edu:assessment:material:export")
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
    @SaCheckPermission("edu:assessment:material:query")
    @GetMapping("/{id:\\d+}")
    public R<AssessmentMaterialVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        return R.ok(assessmentMaterialService.queryById(id));
    }

    /**
     * 新增综测材料
     */
    @SaCheckPermission("edu:assessment:material:add")
    @Log(title = "综测材料", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody AssessmentMaterialBo bo) {
        // 自动设置为当前登录用户ID
        bo.setUserId(LoginHelper.getUserId());
        return toAjax(assessmentMaterialService.insertByBo(bo));
    }

    /**
     * 修改综测材料
     */
    @SaCheckPermission("edu:assessment:material:edit")
    @Log(title = "综测材料", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody AssessmentMaterialBo bo) {
        // 学生修改时，验证是否是自己的材料
        AssessmentMaterialVo material = assessmentMaterialService.queryById(bo.getId());
        if (material != null && !LoginHelper.getUserId().equals(material.getUserId())) {
            return R.fail("无权修改他人的材料");
        }
        return toAjax(assessmentMaterialService.updateByBo(bo));
    }

    /**
     * 教师初审综测材料
     */
    @SaCheckPermission("edu:assessment:material:teacherAudit")
    @Log(title = "综测材料", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping("/teacherAudit")
    public R<Void> teacherAudit(@RequestParam Long id, 
                                @RequestParam String status, 
                                @RequestParam String teacherScore,
                                @RequestParam(required = false) String teacherRemark) {
        return toAjax(assessmentMaterialService.teacherAudit(id, status, teacherScore, teacherRemark));
    }

    /**
     * 管理员终审综测材料
     */
    @SaCheckPermission("edu:assessment:material:adminAudit")
    @Log(title = "综测材料", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping("/adminAudit")
    public R<Void> adminAudit(@RequestParam Long id, 
                             @RequestParam String status, 
                             @RequestParam String finalScore,
                             @RequestParam(required = false) String adminRemark) {
        return toAjax(assessmentMaterialService.adminAudit(id, status, finalScore, adminRemark));
    }

    /**
     * 删除综测材料
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:assessment:material:remove")
    @Log(title = "综测材料", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(assessmentMaterialService.deleteWithValidByIds(List.of(ids), true));
    }
}
