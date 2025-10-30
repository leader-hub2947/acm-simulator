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
import org.dromara.edu.domain.bo.TestCaseBo;
import org.dromara.edu.domain.vo.TestCaseVo;
import org.dromara.edu.service.ITestCaseService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 测试用例
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/testCase")
public class TestCaseController extends BaseController {

    private final ITestCaseService testCaseService;

    /**
     * 查询测试用例列表
     */
    @SaCheckPermission("oj:problem:list")
    @GetMapping("/list")
    public TableDataInfo<TestCaseVo> list(TestCaseBo bo, PageQuery pageQuery) {
        return testCaseService.queryPageList(bo, pageQuery);
    }

    /**
     * 根据题目ID查询测试用例列表
     */
    @SaCheckPermission("oj:problem:query")
    @GetMapping("/listByProblemId/{problemId}")
    public R<List<TestCaseVo>> listByProblemId(@PathVariable Long problemId) {
        return R.ok(testCaseService.queryByProblemId(problemId));
    }

    /**
     * 导出测试用例列表
     */
    @SaCheckPermission("oj:problem:export")
    @Log(title = "测试用例", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(TestCaseBo bo, HttpServletResponse response) {
        List<TestCaseVo> list = testCaseService.queryList(bo);
        ExcelUtil.exportExcel(list, "测试用例", TestCaseVo.class, response);
    }

    /**
     * 获取测试用例详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("oj:problem:query")
    @GetMapping("/{id}")
    public R<TestCaseVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        return R.ok(testCaseService.queryById(id));
    }

    /**
     * 新增测试用例
     */
    @SaCheckPermission("oj:problem:add")
    @Log(title = "测试用例", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody TestCaseBo bo) {
        return toAjax(testCaseService.insertByBo(bo));
    }

    /**
     * 修改测试用例
     */
    @SaCheckPermission("oj:problem:edit")
    @Log(title = "测试用例", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody TestCaseBo bo) {
        return toAjax(testCaseService.updateByBo(bo));
    }

    /**
     * 删除测试用例
     *
     * @param ids 主键串
     */
    @SaCheckPermission("oj:problem:remove")
    @Log(title = "测试用例", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(testCaseService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 批量保存测试用例
     */
    @SaCheckPermission("oj:problem:edit")
    @Log(title = "测试用例", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PostMapping("/batchSave/{problemId}")
    public R<Void> batchSave(@PathVariable Long problemId,
                             @RequestBody List<TestCaseBo> testCases) {
        return toAjax(testCaseService.batchSave(problemId, testCases));
    }
}

