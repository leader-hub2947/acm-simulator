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
import org.dromara.edu.domain.vo.VolunteerActivityVo;
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.edu.service.IVolunteerActivityService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 志愿活动
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/volunteerActivity")
public class VolunteerActivityController extends BaseController {

    private final IVolunteerActivityService volunteerActivityService;

    /**
     * 查询志愿活动列表
     */
    @SaCheckPermission("edu:volunteerActivity:list")
    @GetMapping("/list")
    public TableDataInfo<VolunteerActivityVo> list(VolunteerActivityBo bo, PageQuery pageQuery) {
        return volunteerActivityService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出志愿活动列表
     */
    @SaCheckPermission("edu:volunteerActivity:export")
    @Log(title = "志愿活动", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(VolunteerActivityBo bo, HttpServletResponse response) {
        List<VolunteerActivityVo> list = volunteerActivityService.queryList(bo);
        ExcelUtil.exportExcel(list, "志愿活动", VolunteerActivityVo.class, response);
    }

    /**
     * 获取志愿活动详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:volunteerActivity:query")
    @GetMapping("/{id}")
    public R<VolunteerActivityVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(volunteerActivityService.queryById(id));
    }

    /**
     * 新增志愿活动
     */
    @SaCheckPermission("edu:volunteerActivity:add")
    @Log(title = "志愿活动", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody VolunteerActivityBo bo) {
        return toAjax(volunteerActivityService.insertByBo(bo));
    }

    /**
     * 修改志愿活动
     */
    @SaCheckPermission("edu:volunteerActivity:edit")
    @Log(title = "志愿活动", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody VolunteerActivityBo bo) {
        return toAjax(volunteerActivityService.updateByBo(bo));
    }

    /**
     * 删除志愿活动
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:volunteerActivity:remove")
    @Log(title = "志愿活动", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(volunteerActivityService.deleteWithValidByIds(List.of(ids), true));
    }
}
