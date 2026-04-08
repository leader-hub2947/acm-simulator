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
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.edu.domain.vo.UserExtVo;
import org.dromara.edu.domain.vo.VolunteerActivityVo;
import org.dromara.edu.service.IVolunteerActivityService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 志愿活动管理
 *
 * @author system
 * @date 2025-10-31
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/volunteer/activity")
public class VolunteerActivityController extends BaseController {

    private final IVolunteerActivityService volunteerActivityService;

    /**
     * 查询志愿活动列表
     */
    @SaCheckPermission("edu:volunteer:activity:list")
    @GetMapping("/list")
    public TableDataInfo<VolunteerActivityVo> list(VolunteerActivityBo bo, PageQuery pageQuery) {
        return volunteerActivityService.queryPageList(bo, pageQuery);
    }

    /**
     * 获取志愿时长完成情况
     */
    @GetMapping("/getVolunteerHours")
    public UserExtVo getVolunteerHours() {
        return volunteerActivityService.getVolunteerHours();
    }

    /**
     * 导出志愿活动列表
     */
    @SaCheckPermission("edu:volunteer:activity:export")
    @Log(title = "志愿活动", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(VolunteerActivityBo bo, HttpServletResponse response) {
        List<VolunteerActivityVo> list = volunteerActivityService.queryList(bo);
        ExcelUtil.exportExcel(list, "志愿活动", VolunteerActivityVo.class, response);
    }

    /**
     * 获取志愿活动详细信息
     */
    @SaCheckPermission("edu:volunteer:activity:query")
    @GetMapping("/{id}")
    public R<VolunteerActivityVo> getInfo(@NotNull(message = "主键不能为空")
                                          @PathVariable Long id) {
        return R.ok(volunteerActivityService.queryById(id));
    }

    /**
     * 新增志愿活动
     */
    @SaCheckPermission("edu:volunteer:activity:add")
    @Log(title = "志愿活动", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody VolunteerActivityBo bo) {
        return toAjax(volunteerActivityService.insertByBo(bo));
    }

    /**
     * 修改志愿活动
     */
    @SaCheckPermission("edu:volunteer:activity:edit")
    @Log(title = "志愿活动", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody VolunteerActivityBo bo) {
        return toAjax(volunteerActivityService.updateByBo(bo));
    }

    /**
     * 删除志愿活动
     */
    @SaCheckPermission("edu:volunteer:activity:remove")
    @Log(title = "志愿活动", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(volunteerActivityService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 更新活动状态
     */
    @SaCheckPermission("edu:volunteer:activity:edit")
    @Log(title = "志愿活动", businessType = BusinessType.UPDATE)
    @PutMapping("/status/{id}/{status}")
    public R<Void> updateStatus(@PathVariable Long id, @PathVariable String status) {
        return toAjax(volunteerActivityService.updateActivityStatus(id, status));
    }

    /**
     * 获取可报名的活动列表（学生端）
     */
    @GetMapping("/available")
    public TableDataInfo<VolunteerActivityVo> availableList(PageQuery pageQuery) {
        return volunteerActivityService.queryAvailableActivities(pageQuery);
    }
}
