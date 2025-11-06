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
import org.dromara.edu.domain.bo.AssessmentCourseBo;
import org.dromara.edu.domain.vo.AssessmentCourseVo;
import org.dromara.edu.service.IAssessmentCourseService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 课程成绩Controller
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/assessment/course")
public class AssessmentCourseController extends BaseController {

    private final IAssessmentCourseService assessmentCourseService;

    /**
     * 查询课程成绩列表
     */
    @SaCheckPermission("edu:assessment:course:list")
    @GetMapping("/list")
    public TableDataInfo<AssessmentCourseVo> list(AssessmentCourseBo bo, PageQuery pageQuery) {
        return assessmentCourseService.queryPageList(bo, pageQuery);
    }

    /**
     * 导出课程成绩列表
     */
    @SaCheckPermission("edu:assessment:course:export")
    @Log(title = "课程成绩", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(AssessmentCourseBo bo, HttpServletResponse response) {
        List<AssessmentCourseVo> list = assessmentCourseService.queryList(bo);
        ExcelUtil.exportExcel(list, "课程成绩", AssessmentCourseVo.class, response);
    }

    /**
     * 获取课程成绩详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:assessment:course:query")
    @GetMapping("/{id}")
    public R<AssessmentCourseVo> getInfo(@NotNull(message = "主键不能为空") @PathVariable Long id) {
        return R.ok(assessmentCourseService.queryById(id));
    }

    /**
     * 新增课程成绩
     */
    @SaCheckPermission("edu:assessment:course:add")
    @Log(title = "课程成绩", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody AssessmentCourseBo bo) {
        return toAjax(assessmentCourseService.insertByBo(bo));
    }

    /**
     * 修改课程成绩
     */
    @SaCheckPermission("edu:assessment:course:edit")
    @Log(title = "课程成绩", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody AssessmentCourseBo bo) {
        return toAjax(assessmentCourseService.updateByBo(bo));
    }

    /**
     * 批量导入课程成绩
     */
    @SaCheckPermission("edu:assessment:course:import")
    @Log(title = "课程成绩", businessType = BusinessType.IMPORT)
    @PostMapping("/import")
    public R<String> importData(@RequestPart("file") MultipartFile file, 
                                @RequestParam(defaultValue = "false") Boolean updateSupport) throws Exception {
        String message = assessmentCourseService.importCourse(file, updateSupport);
        return R.ok(message);
    }

    /**
     * 下载导入模板
     */
    @SaCheckPermission("edu:assessment:course:import")
    @PostMapping("/importTemplate")
    public void importTemplate(HttpServletResponse response) {
        ExcelUtil.exportExcel(List.of(), "课程成绩导入模板", AssessmentCourseVo.class, response);
    }

    /**
     * 删除课程成绩
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:assessment:course:remove")
    @Log(title = "课程成绩", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空") @PathVariable Long[] ids) {
        return toAjax(assessmentCourseService.deleteWithValidByIds(List.of(ids), true));
    }
}
