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
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.domain.bo.ProblemBo;
import org.dromara.edu.service.IProblemService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 题目
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/problem")
public class ProblemController extends BaseController {

    private final IProblemService problemService;

    /**
     * 查询题目列表
     */
    @SaCheckPermission("oj:problem:list")
    @GetMapping("/list")
    public TableDataInfo<ProblemVo> list(ProblemBo bo, PageQuery pageQuery) {
        return problemService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出题目列表
     */
    @SaCheckPermission("oj:problem:export")
    @Log(title = "题目", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(ProblemBo bo, HttpServletResponse response) {
        List<ProblemVo> list = problemService.queryList(bo);
        ExcelUtil.exportExcel(list, "题目", ProblemVo.class, response);
    }

    /**
     * 获取题目详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("oj:problem:query")
    @GetMapping("/{id}")
    public R<ProblemVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(problemService.queryById(id));
    }

    /**
     * 新增题目
     */
    @SaCheckPermission("oj:problem:add")
    @Log(title = "题目", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody ProblemBo bo) {
        return toAjax(problemService.insertByBo(bo));
    }

    /**
     * 修改题目
     */
    @SaCheckPermission("oj:problem:edit")
    @Log(title = "题目", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody ProblemBo bo) {
        return toAjax(problemService.updateByBo(bo));
    }

    /**
     * 删除题目
     *
     * @param ids 主键串
     */
    @SaCheckPermission("oj:problem:remove")
    @Log(title = "题目", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(problemService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 审核题目
     *
     * @param id          题目ID
     * @param status      审核状态（1已通过 2已拒绝）
     * @param auditReason 审核意见
     */
    @SaCheckPermission("oj:problem:audit")
    @Log(title = "题目审核", businessType = BusinessType.UPDATE)
    @PutMapping("/audit/{id}")
    public R<Void> audit(@PathVariable Long id,
                         @RequestParam String status,
                         @RequestParam(required = false) String auditReason) {
        return toAjax(problemService.auditProblem(id, status, auditReason));
    }

    /**
     * 获取题目详细信息（包含测试用例）
     *
     * @param id 主键
     */
    @SaCheckPermission("oj:problem:query")
    @GetMapping("/detail/{id}")
    public R<ProblemVo> getDetail(@NotNull(message = "主键不能为空")
                                  @PathVariable Long id) {
        return R.ok(problemService.queryDetailById(id));
    }

    /**
     * 申请题目入库（将状态从2改为0）
     *
     * @param ids 题目ID数组
     */
    @SaCheckPermission("oj:problem:edit")
    @Log(title = "题目申请入库", businessType = BusinessType.UPDATE)
    @PutMapping("/apply")
    public R<Void> applyToSystem(@NotEmpty(message = "题目ID不能为空")
                                 @RequestBody Long[] ids) {
        return toAjax(problemService.applyToSystem(List.of(ids)));
    }
}
