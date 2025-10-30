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
import org.dromara.edu.domain.bo.UserExtBo;
import org.dromara.edu.domain.vo.UserExtVo;
import org.dromara.edu.service.IUserExtService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 用户扩展信息
 *
 * @author edu
 * @date 2025-01-01
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/userExt")
public class UserExtController extends BaseController {

    private final IUserExtService userExtService;

    /**
     * 查询用户扩展信息列表
     */
    @SaCheckPermission("system:userExt:list")
    @GetMapping("/list")
    public TableDataInfo<UserExtVo> list(UserExtBo bo, PageQuery pageQuery) {
        return userExtService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出用户扩展信息列表
     */
    @SaCheckPermission("system:userExt:export")
    @Log(title = "用户扩展信息", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(UserExtBo bo, HttpServletResponse response) {
        List<UserExtVo> list = userExtService.queryList(bo);
        ExcelUtil.exportExcel(list, "用户扩展信息", UserExtVo.class, response);
    }

    /**
     * 获取用户扩展信息详细信息
     */
    @SaCheckPermission("system:userExt:query")
    @GetMapping("/{id}")
    public R<UserExtVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(userExtService.queryById(id));
    }

    /**
     * 根据用户ID获取用户扩展信息
     */
    @SaCheckPermission("system:userExt:query")
    @GetMapping("/user/{userId}")
    public R<UserExtVo> getInfoByUserId(@NotNull(message = "用户ID不能为空")
                                            @PathVariable Long userId) {
        return R.ok(userExtService.queryByUserId(userId));
    }

    /**
     * 新增用户扩展信息
     */
    @SaCheckPermission("system:userExt:add")
    @Log(title = "用户扩展信息", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody UserExtBo bo) {
        return toAjax(userExtService.insertByBo(bo));
    }

    /**
     * 修改用户扩展信息
     */
    @SaCheckPermission("system:userExt:edit")
    @Log(title = "用户扩展信息", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody UserExtBo bo) {
        return toAjax(userExtService.updateByBo(bo));
    }

    /**
     * 删除用户扩展信息
     */
    @SaCheckPermission("system:userExt:remove")
    @Log(title = "用户扩展信息", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(userExtService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 更新志愿时长
     */
    @SaCheckPermission("system:userExt:edit")
    @Log(title = "更新志愿时长", businessType = BusinessType.UPDATE)
    @PutMapping("/volunteerHours/{userId}/{hours}")
    public R<Void> updateVolunteerHours(@PathVariable Long userId, 
                                        @PathVariable java.math.BigDecimal hours) {
        return toAjax(userExtService.updateVolunteerHours(userId, hours));
    }

    /**
     * 计算并更新综测总分
     */
    @SaCheckPermission("system:userExt:edit")
    @Log(title = "计算综测总分", businessType = BusinessType.UPDATE)
    @PutMapping("/calculateScore/{userId}")
    public R<Void> calculateTotalScore(@PathVariable Long userId) {
        return toAjax(userExtService.calculateAndUpdateTotalScore(userId));
    }
}
