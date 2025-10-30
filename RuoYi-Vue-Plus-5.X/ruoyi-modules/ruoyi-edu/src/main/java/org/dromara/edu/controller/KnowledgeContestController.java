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
import org.dromara.edu.domain.vo.KnowledgeContestVo;
import org.dromara.edu.domain.bo.KnowledgeContestBo;
import org.dromara.edu.service.IKnowledgeContestService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 知识竞赛
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/knowledgeContest")
public class KnowledgeContestController extends BaseController {

    private final IKnowledgeContestService knowledgeContestService;

    /**
     * 查询知识竞赛列表
     */
    @SaCheckPermission("edu:knowledgeContest:list")
    @GetMapping("/list")
    public TableDataInfo<KnowledgeContestVo> list(KnowledgeContestBo bo, PageQuery pageQuery) {
        return knowledgeContestService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出知识竞赛列表
     */
    @SaCheckPermission("edu:knowledgeContest:export")
    @Log(title = "知识竞赛", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(KnowledgeContestBo bo, HttpServletResponse response) {
        List<KnowledgeContestVo> list = knowledgeContestService.queryList(bo);
        ExcelUtil.exportExcel(list, "知识竞赛", KnowledgeContestVo.class, response);
    }

    /**
     * 获取知识竞赛详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:knowledgeContest:query")
    @GetMapping("/{id}")
    public R<KnowledgeContestVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(knowledgeContestService.queryById(id));
    }

    /**
     * 新增知识竞赛
     */
    @SaCheckPermission("edu:knowledgeContest:add")
    @Log(title = "知识竞赛", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody KnowledgeContestBo bo) {
        return toAjax(knowledgeContestService.insertByBo(bo));
    }

    /**
     * 修改知识竞赛
     */
    @SaCheckPermission("edu:knowledgeContest:edit")
    @Log(title = "知识竞赛", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody KnowledgeContestBo bo) {
        return toAjax(knowledgeContestService.updateByBo(bo));
    }

    /**
     * 删除知识竞赛
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:knowledgeContest:remove")
    @Log(title = "知识竞赛", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(knowledgeContestService.deleteWithValidByIds(List.of(ids), true));
    }
}
