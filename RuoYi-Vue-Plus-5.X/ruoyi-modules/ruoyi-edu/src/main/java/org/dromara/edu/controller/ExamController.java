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
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.vo.ExamVo;
import org.dromara.edu.domain.vo.ExamProblemVo;
import org.dromara.edu.domain.vo.ExamStudentVo;
import org.dromara.edu.domain.vo.StudentExamVo;
import org.dromara.edu.domain.bo.ExamBo;
import org.dromara.edu.domain.bo.ExamProblemBo;
import org.dromara.edu.service.IExamService;
import org.dromara.edu.service.IExamProblemService;
import org.dromara.edu.service.IExamStudentService;
import org.dromara.common.mybatis.core.page.TableDataInfo;

/**
 * 考试管理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/exam")
public class ExamController extends BaseController {

    private final IExamService examService;
    private final IExamProblemService examProblemService;
    private final IExamStudentService examStudentService;

    /**
     * 查询考试列表
     */
    @SaCheckPermission("edu:exam:list")
    @GetMapping("/list")
    public TableDataInfo<ExamVo> list(ExamBo bo, PageQuery pageQuery) {
        return examService.queryPageList(bo, pageQuery);
    }

    /**
     * 查询学生的考试列表（包含考试状态和得分）
     */
    @GetMapping("/student/list")
    public TableDataInfo<StudentExamVo> studentExamList(PageQuery pageQuery) {
        Long userId = LoginHelper.getUserId();
        return examService.queryStudentExamList(userId, pageQuery);
    }

    /**
     * 导出考试列表
     */
    @SaCheckPermission("edu:exam:export")
    @Log(title = "考试", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(ExamBo bo, HttpServletResponse response) {
        List<ExamVo> list = examService.queryList(bo);
        ExcelUtil.exportExcel(list, "考试", ExamVo.class, response);
    }

    /**
     * 获取考试详细信息
     *
     * @param id 主键
     */
    @SaCheckPermission("edu:exam:query")
    @GetMapping("/{id}")
    public R<ExamVo> getInfo(@NotNull(message = "主键不能为空")
                                     @PathVariable Long id) {
        return R.ok(examService.queryById(id));
    }

    /**
     * 新增考试
     */
    @SaCheckPermission("edu:exam:add")
    @Log(title = "考试", businessType = BusinessType.INSERT)
    @RepeatSubmit()
    @PostMapping()
    public R<Void> add(@Validated(AddGroup.class) @RequestBody ExamBo bo) {
        // 设置创建者ID为当前登录用户
        bo.setCreatorId(LoginHelper.getUserId());
        return toAjax(examService.insertByBo(bo));
    }

    /**
     * 修改考试
     */
    @SaCheckPermission("edu:exam:edit")
    @Log(title = "考试", businessType = BusinessType.UPDATE)
    @RepeatSubmit()
    @PutMapping()
    public R<Void> edit(@Validated(EditGroup.class) @RequestBody ExamBo bo) {
        return toAjax(examService.updateByBo(bo));
    }

    /**
     * 删除考试
     *
     * @param ids 主键串
     */
    @SaCheckPermission("edu:exam:remove")
    @Log(title = "考试", businessType = BusinessType.DELETE)
    @DeleteMapping("/{ids}")
    public R<Void> remove(@NotEmpty(message = "主键不能为空")
                          @PathVariable Long[] ids) {
        return toAjax(examService.deleteWithValidByIds(List.of(ids), true));
    }

    // ==================== 考试题目管理 ====================

    /**
     * 获取考试题目列表
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:query")
    @GetMapping("/{examId}/problems")
    public R<List<ExamProblemVo>> getExamProblems(@PathVariable Long examId) {
        return R.ok(examProblemService.queryByExamId(examId));
    }

    /**
     * 批量添加考试题目（追加模式，跳过已存在的题目）
     *
     * @param examId 考试ID
     * @param problemIds 题目ID列表
     */
    @SaCheckPermission("edu:exam:problem")
    @Log(title = "考试题目", businessType = BusinessType.INSERT)
    @PostMapping("/{examId}/problems")
    public R<Void> addExamProblems(@PathVariable Long examId, 
                                    @RequestBody List<Long> problemIds) {
        // 追加新题目，跳过已存在的
        return toAjax(examProblemService.batchInsert(examId, problemIds));
    }

    /**
     * 更新考试题目（分值和排序）
     *
     * @param id 考试题目ID
     * @param bo 更新数据
     */
    @SaCheckPermission("edu:exam:problem")
    @Log(title = "考试题目", businessType = BusinessType.UPDATE)
    @PutMapping("/problems/{id}")
    public R<Void> updateExamProblem(@PathVariable Long id, @RequestBody ExamProblemBo bo) {
        bo.setId(id);
        return toAjax(examProblemService.updateByBo(bo));
    }

    /**
     * 删除考试题目
     *
     * @param examId 考试ID
     * @param problemId 题目ID
     */
    @SaCheckPermission("edu:exam:problem")
    @Log(title = "考试题目", businessType = BusinessType.DELETE)
    @DeleteMapping("/{examId}/problems/{problemId}")
    public R<Void> removeExamProblem(@PathVariable Long examId, 
                                      @PathVariable Long problemId) {
        return toAjax(examProblemService.deleteByExamIdAndProblemId(examId, problemId));
    }

    // ==================== 考试学生管理 ====================

    /**
     * 获取考试学生列表
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:query")
    @GetMapping("/{examId}/students")
    public R<List<ExamStudentVo>> getExamStudents(@PathVariable Long examId) {
        return R.ok(examStudentService.queryRankingByExamId(examId));
    }

    /**
     * 批量添加考试学生
     *
     * @param examId 考试ID
     * @param userIds 学生ID列表
     */
    @SaCheckPermission("edu:exam:student")
    @Log(title = "考试学生", businessType = BusinessType.INSERT)
    @PostMapping("/{examId}/students")
    public R<Void> addExamStudents(@PathVariable Long examId, 
                                    @RequestBody List<Long> userIds) {
        return toAjax(examStudentService.batchInsert(examId, userIds));
    }

    /**
     * 删除考试学生
     *
     * @param examId 考试ID
     * @param userId 学生ID
     */
    @SaCheckPermission("edu:exam:student")
    @Log(title = "考试学生", businessType = BusinessType.DELETE)
    @DeleteMapping("/{examId}/students/{userId}")
    public R<Void> removeExamStudent(@PathVariable Long examId, 
                                      @PathVariable Long userId) {
        return toAjax(examStudentService.deleteByExamIdAndUserId(examId, userId));
    }

    // ==================== 考试答题相关 ====================

    /**
     * 开始考试
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:query")
    @Log(title = "开始考试", businessType = BusinessType.UPDATE)
    @PostMapping("/{examId}/start")
    public R<Void> startExam(@PathVariable Long examId) {
        Long userId = LoginHelper.getUserId();
        return toAjax(examStudentService.startExam(examId, userId));
    }

    /**
     * 提交考试
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:query")
    @Log(title = "提交考试", businessType = BusinessType.UPDATE)
    @PostMapping("/{examId}/submit")
    public R<Void> submitExam(@PathVariable Long examId) {
        Long userId = LoginHelper.getUserId();
        return toAjax(examStudentService.submitExam(examId, userId));
    }

    /**
     * 获取当前用户的考试状态
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:query")
    @GetMapping("/{examId}/status")
    public R<ExamStudentVo> getExamStatus(@PathVariable Long examId) {
        Long userId = LoginHelper.getUserId();
        return R.ok(examStudentService.queryByExamIdAndUserId(examId, userId));
    }

    // ==================== 成绩统计相关 ====================

    /**
     * 计算考试成绩并更新排名
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:score")
    @Log(title = "计算考试成绩", businessType = BusinessType.UPDATE)
    @PostMapping("/{examId}/calculate")
    public R<Void> calculateScore(@PathVariable Long examId) {
        return toAjax(examStudentService.calculateScore(examId));
    }

    /**
     * 获取考试排名
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:score")
    @GetMapping("/{examId}/ranking")
    public R<List<ExamStudentVo>> getRanking(@PathVariable Long examId) {
        return R.ok(examStudentService.queryRankingByExamId(examId));
    }

    /**
     * 导出考试成绩
     *
     * @param examId 考试ID
     */
    @SaCheckPermission("edu:exam:export")
    @Log(title = "考试成绩", businessType = BusinessType.EXPORT)
    @PostMapping("/{examId}/score/export")
    public void exportScore(@PathVariable Long examId, HttpServletResponse response) {
        List<ExamStudentVo> list = examStudentService.queryRankingByExamId(examId);
        ExcelUtil.exportExcel(list, "考试成绩", ExamStudentVo.class, response);
    }
}
