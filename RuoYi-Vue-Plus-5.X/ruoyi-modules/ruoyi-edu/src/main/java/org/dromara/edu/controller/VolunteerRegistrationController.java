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
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.edu.domain.vo.VolunteerParticipationVo;
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;
import org.dromara.edu.service.IVolunteerRegistrationService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * 志愿活动报名管理
 *
 * @author system
 * @date 2025-10-31
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/volunteer/registration")
public class VolunteerRegistrationController extends BaseController {

    private final IVolunteerRegistrationService volunteerRegistrationService;

    /**
     * 查询志愿活动报名列表
     */
    @SaCheckPermission("edu:volunteer:registration:list")
    @GetMapping("/list")
    public TableDataInfo<VolunteerRegistrationVo> list(VolunteerRegistrationBo bo, PageQuery pageQuery) {
        return volunteerRegistrationService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出志愿活动报名列表
     */
    @SaCheckPermission("edu:volunteer:registration:export")
    @Log(title = "志愿活动报名", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(VolunteerRegistrationBo bo, HttpServletResponse response) {
        List<VolunteerRegistrationVo> list = volunteerRegistrationService.queryList(bo);
        ExcelUtil.exportExcel(list, "志愿活动报名", VolunteerRegistrationVo.class, response);
    }

    /**
     * 获取志愿活动报名详细信息
     */
    @SaCheckPermission("edu:volunteer:registration:query")
    @GetMapping("/{id}")
    public R<VolunteerRegistrationVo> getInfo(@NotNull(message = "主键不能为空")
                                              @PathVariable Long id) {
        return R.ok(volunteerRegistrationService.queryById(id));
    }

    /**
     * 新增志愿活动报名
     */
    @SaCheckPermission("edu:volunteer:registration:add")
    @Log(title = "志愿活动报名", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody VolunteerRegistrationBo bo) {
        return toAjax(volunteerRegistrationService.insertByBo(bo));
    }

    /**
     * 修改志愿活动报名
     */
    @SaCheckPermission("edu:volunteer:registration:edit")
    @Log(title = "志愿活动报名", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody VolunteerRegistrationBo bo) {
        return toAjax(volunteerRegistrationService.updateByBo(bo));
    }

    /**
     * 删除志愿活动报名
     */
//    @SaCheckPermission("edu:volunteer:registration:remove")
    @Log(title = "志愿活动报名", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(volunteerRegistrationService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 学生报名活动
     */
    @Log(title = "志愿活动报名", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping("/register/{activityId}")
    public R<Void> register(@PathVariable Long activityId) {
        return toAjax(volunteerRegistrationService.registerActivity(activityId));
    }

    /**
     * 学生取消报名
     */
    @Log(title = "志愿活动报名", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PostMapping("/cancel/{activityId}")
    public R<Void> cancel(@PathVariable Long activityId, @RequestParam String reason) {
        return toAjax(volunteerRegistrationService.cancelRegistration(activityId, reason));
    }

    /**
     * 审核报名申请
     */
    @SaCheckPermission("edu:volunteer:registration:audit")
    @Log(title = "志愿活动报名审核", businessType = BusinessType.UPDATE)
    @PutMapping("/audit/{id}")
    public R<Void> audit(@PathVariable Long id,
                        @RequestParam String status,
                        @RequestParam(required = false) String auditReason) {
        return toAjax(volunteerRegistrationService.auditRegistration(id, status, auditReason));
    }

    /**
     * 更新实际参与时长
     */
    @SaCheckPermission("edu:volunteer:registration:edit")
    @Log(title = "志愿活动时长更新", businessType = BusinessType.UPDATE)
    @PutMapping("/duration/{id}")
    public R<Void> updateDuration(@PathVariable Long id,
                                  @RequestParam BigDecimal duration,
                                  @RequestParam String isParticipated) {
        return toAjax(volunteerRegistrationService.updateActualDuration(id, duration, isParticipated));
    }

    /**
     * 批量设置实际参与时长（活动结束后）
     */
    @SaCheckPermission("edu:volunteer:registration:edit")
    @Log(title = "志愿活动批量时长更新", businessType = BusinessType.UPDATE)
    @PostMapping("/batchDuration/{activityId}")
    public R<Void> batchUpdateDuration(@PathVariable Long activityId,
                                       @RequestParam BigDecimal duration) {
        return toAjax(volunteerRegistrationService.batchUpdateActualDuration(activityId, duration));
    }

    /**
     * 查询我的报名记录
     */
    @GetMapping("/my")
    public TableDataInfo<VolunteerRegistrationVo> myRegistrations(PageQuery pageQuery) {
        return volunteerRegistrationService.queryMyRegistrations(pageQuery);
    }

    /**
     * 查询待审核的报名列表
     */
    @SaCheckPermission("edu:volunteer:registration:audit")
    @GetMapping("/pending")
    public TableDataInfo<VolunteerRegistrationVo> pendingAudit(PageQuery pageQuery) {
        return volunteerRegistrationService.queryPendingAudit(pageQuery);
    }

    /**
     * 查询当前用户已结束活动的参与记录
     */
    @GetMapping("/finished")
    public R<List<VolunteerParticipationVo>> finishedParticipations() {
        return R.ok(volunteerRegistrationService.queryFinishedParticipations());
    }

}
