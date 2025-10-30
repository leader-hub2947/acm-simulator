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
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.edu.service.IVolunteerRegistrationService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 志愿活动报名
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/volunteerRegistration")
public class VolunteerRegistrationController extends BaseController {

    private final IVolunteerRegistrationService volunteerRegistrationService;

    /**
     * 查询志愿活动报名列表
     */
    @SaCheckPermission("edu:volunteerRegistration:list")
    @GetMapping("/list")
    public TableDataInfo<VolunteerRegistrationVo> list(VolunteerRegistrationBo bo, PageQuery pageQuery) {
        return volunteerRegistrationService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出志愿活动报名列表
     */
    @SaCheckPermission("edu:volunteerRegistration:export")
    @Log(title = "志愿活动报名", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(VolunteerRegistrationBo bo, HttpServletResponse response) {
        List<VolunteerRegistrationVo> list = volunteerRegistrationService.queryList(bo);
        ExcelUtil.exportExcel(list, "志愿活动报名", VolunteerRegistrationVo.class, response);
    }

    /**
     * 获取志愿活动报名详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:volunteerRegistration:query")
    @GetMapping("/{id}")
    public R<VolunteerRegistrationVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(volunteerRegistrationService.queryById(id));
    }

    /**
     * 新增志愿活动报名
     */
    @SaCheckPermission("edu:volunteerRegistration:add")
    @Log(title = "志愿活动报名", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody VolunteerRegistrationBo bo) {
        return toAjax(volunteerRegistrationService.insertByBo(bo));
    }

    /**
     * 修改志愿活动报名
     */
    @SaCheckPermission("edu:volunteerRegistration:edit")
    @Log(title = "志愿活动报名", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody VolunteerRegistrationBo bo) {
        return toAjax(volunteerRegistrationService.updateByBo(bo));
    }

    /**
     * 删除志愿活动报名
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:volunteerRegistration:remove")
    @Log(title = "志愿活动报名", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(volunteerRegistrationService.deleteWithValidByIds(List.of(ids), true));
    }
}
