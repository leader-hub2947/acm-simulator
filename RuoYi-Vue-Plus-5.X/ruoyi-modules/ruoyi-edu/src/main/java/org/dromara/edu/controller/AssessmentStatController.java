package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.excel.utils.ExcelUtil;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.vo.AssessmentStatVo;
import org.dromara.edu.service.IAssessmentStatService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 综测统计Controller
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/assessment/stat")
public class AssessmentStatController extends BaseController {

    private final IAssessmentStatService assessmentStatService;

    /**
     * 查询综测统计排名列表
     * 根据登录用户角色自动调整查询范围：
     * - 管理员：查看所有学生
     * - 教师：查看自己辅导班级的学生
     * - 学生：查看自己班级的学生
     */
//    @SaCheckPermission("edu:assessment:stat:list")
    @GetMapping("/ranking")
    public TableDataInfo<AssessmentStatVo> ranking(
        @RequestParam(required = false) String college,
        @RequestParam(required = false) String major,
        @RequestParam(required = false) String className,
        PageQuery pageQuery) {
        Long userId = LoginHelper.getUserId();
        return assessmentStatService.queryRankingList(userId, college, major, className, pageQuery);
    }

    /**
     * 导出综测统计排名
     */
    @SaCheckPermission("edu:assessment:stat:export")
    @Log(title = "综测统计", businessType = BusinessType.EXPORT)
    @PostMapping("/export")
    public void export(
        @RequestParam(required = false) String college,
        @RequestParam(required = false) String major,
        @RequestParam(required = false) String className,
        HttpServletResponse response) {
        Long userId = LoginHelper.getUserId();
        List<AssessmentStatVo> list = assessmentStatService.queryRankingList(userId, college, major, className);
        ExcelUtil.exportExcel(list, "综测统计排名", AssessmentStatVo.class, response);
    }

    /**
     * 查询个人综测统计
     */
    @SaCheckPermission("edu:assessment:stat:query")
    @GetMapping("/personal")
    public R<AssessmentStatVo> personal() {
        Long userId = LoginHelper.getUserId();
        return R.ok(assessmentStatService.queryPersonalStat(userId));
    }

    /**
     * 查询指定用户综测统计
     */
    @SaCheckPermission("edu:assessment:stat:query")
    @GetMapping("/personal/{userId}")
    public R<AssessmentStatVo> personalByUserId(@PathVariable Long userId) {
        return R.ok(assessmentStatService.queryPersonalStat(userId));
    }
}

