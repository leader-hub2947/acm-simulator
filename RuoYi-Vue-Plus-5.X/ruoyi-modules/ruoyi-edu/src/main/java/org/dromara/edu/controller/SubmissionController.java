package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.excel.utils.ExcelUtil;
import org.dromara.common.idempotent.annotation.RepeatSubmit;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.bo.SubmissionBo;
import org.dromara.edu.domain.vo.SubmissionVo;
import org.dromara.edu.service.ISubmissionService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 提交记录控制器
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/submission")
public class SubmissionController extends BaseController {

    private final ISubmissionService submissionService;

    /**
     * 查询提交记录列表
     */
    @SaCheckPermission("edu:submission:list")
    @GetMapping("/list")
    public TableDataInfo<SubmissionVo> list(SubmissionBo bo, PageQuery pageQuery) {
        return submissionService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出提交记录列表
     */
    @SaCheckPermission("edu:submission:export")
    @Log(title = "提交记录", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(SubmissionBo bo, HttpServletResponse response) {
        List<SubmissionVo> list = submissionService.queryList(bo);
        ExcelUtil.exportExcel(list, "提交记录", SubmissionVo.class, response);
    }

    /**
     * 获取提交记录详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:submission:query")
    @GetMapping("/{id}")
    public R<SubmissionVo> getInfo(@NotNull(message = "主键不能为空")
                                    @PathVariable Long id) {
        return R.ok(submissionService.queryById(id));
    }

    /**
     * 删除提交记录
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:submission:remove")
    @Log(title = "提交记录", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(submissionService.deleteWithValidByIds(List.of(ids), true));
    }

    /**
     * 提交代码并判题
     *
     * @param bo 提交信息
     */
    @Log(title = "代码提交", businessType = BusinessType.INSERT)
    @RepeatSubmit(interval = 3000, message = "请勿频繁提交")
    @PostMapping("/submit")
    public R<Long> submit(@Validated(AddGroup.class) @RequestBody SubmissionBo bo) {
        Long submissionId = submissionService.submitAndJudge(bo);
        return R.ok(submissionId);
    }

    /**
     * 查询用户在指定题目的提交记录
     *
     * @param problemId 题目ID
     * @param userId    用户ID
     */
    @GetMapping("/user/{problemId}/{userId}")
    public TableDataInfo<SubmissionVo> getUserSubmissions(
        @PathVariable Long problemId,
        @PathVariable Long userId,
        PageQuery pageQuery) {
        return submissionService.queryUserSubmissions(problemId, userId, pageQuery);
    }
}

