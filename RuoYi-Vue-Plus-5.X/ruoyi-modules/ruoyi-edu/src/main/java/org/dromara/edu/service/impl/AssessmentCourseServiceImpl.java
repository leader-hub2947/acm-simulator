package org.dromara.edu.service.impl;

import cn.hutool.core.util.ObjectUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.excel.utils.ExcelUtil;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.AssessmentCourse;
import org.dromara.edu.domain.bo.AssessmentCourseBo;
import org.dromara.edu.domain.vo.AssessmentCourseVo;
import org.dromara.edu.mapper.AssessmentCourseMapper;
import org.dromara.edu.service.IAssessmentCourseService;
import org.dromara.edu.service.IUserExtService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.List;

/**
 * 课程成绩Service业务层处理
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@RequiredArgsConstructor
@Service
public class AssessmentCourseServiceImpl implements IAssessmentCourseService {

    private final AssessmentCourseMapper baseMapper;
    private final IUserExtService userExtService;

    /**
     * 查询课程成绩
     */
    @Override
    public AssessmentCourseVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询课程成绩列表
     */
    @Override
    public TableDataInfo<AssessmentCourseVo> queryPageList(AssessmentCourseBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<AssessmentCourse> lqw = buildQueryWrapper(bo);
        Page<AssessmentCourseVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的课程成绩列表
     */
    @Override
    public List<AssessmentCourseVo> queryList(AssessmentCourseBo bo) {
        LambdaQueryWrapper<AssessmentCourse> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<AssessmentCourse> buildQueryWrapper(AssessmentCourseBo bo) {
        LambdaQueryWrapper<AssessmentCourse> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getUserId() != null, AssessmentCourse::getUserId, bo.getUserId());
        lqw.like(StringUtils.isNotBlank(bo.getCourseName()), AssessmentCourse::getCourseName, bo.getCourseName());
        lqw.eq(StringUtils.isNotBlank(bo.getCourseCode()), AssessmentCourse::getCourseCode, bo.getCourseCode());
        lqw.eq(StringUtils.isNotBlank(bo.getSemester()), AssessmentCourse::getSemester, bo.getSemester());
        lqw.eq(StringUtils.isNotBlank(bo.getAcademicYear()), AssessmentCourse::getAcademicYear, bo.getAcademicYear());
        lqw.orderByDesc(AssessmentCourse::getCreateTime);
        return lqw;
    }

    /**
     * 新增课程成绩
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean insertByBo(AssessmentCourseBo bo) {
        AssessmentCourse add = MapstructUtils.convert(bo, AssessmentCourse.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
            // 重新计算智育基础分
            calculateIntellectualBaseScore(add.getUserId());
        }
        return flag;
    }

    /**
     * 修改课程成绩
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateByBo(AssessmentCourseBo bo) {
        AssessmentCourse update = MapstructUtils.convert(bo, AssessmentCourse.class);
        validEntityBeforeSave(update);
        boolean flag = baseMapper.updateById(update) > 0;
        if (flag) {
            // 重新计算智育基础分
            calculateIntellectualBaseScore(update.getUserId());
        }
        return flag;
    }

    /**
     * 批量导入课程成绩
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public String importCourse(MultipartFile file, Boolean updateSupport) throws Exception {
        List<AssessmentCourseVo> courseList = ExcelUtil.importExcel(file.getInputStream(), AssessmentCourseVo.class);
        if (ObjectUtil.isNull(courseList) || courseList.isEmpty()) {
            throw new RuntimeException("导入数据不能为空！");
        }
        
        int successNum = 0;
        int failureNum = 0;
        StringBuilder successMsg = new StringBuilder();
        StringBuilder failureMsg = new StringBuilder();
        
        for (AssessmentCourseVo courseVo : courseList) {
            try {
                // 根据学号查询用户ID
                Long userId = userExtService.getUserIdByStudentNo(courseVo.getStudentNo());
                if (userId == null) {
                    failureNum++;
                    failureMsg.append("<br/>").append(failureNum).append("、学号 ").append(courseVo.getStudentNo()).append(" 不存在");
                    continue;
                }
                
                AssessmentCourseBo bo = new AssessmentCourseBo();
                bo.setUserId(userId);
                bo.setCourseName(courseVo.getCourseName());
                bo.setCourseCode(courseVo.getCourseCode());
                bo.setCredits(courseVo.getCredits());
                bo.setScore(courseVo.getScore());
                bo.setSemester(courseVo.getSemester());
                bo.setAcademicYear(courseVo.getAcademicYear());
                bo.setCourseType(courseVo.getCourseType());
                
                insertByBo(bo);
                successNum++;
            } catch (Exception e) {
                failureNum++;
                String msg = "<br/>" + failureNum + "、课程 " + courseVo.getCourseName() + " 导入失败：";
                failureMsg.append(msg).append(e.getMessage());
            }
        }
        
        if (failureNum > 0) {
            failureMsg.insert(0, "很抱歉，导入失败！共 " + failureNum + " 条数据格式不正确，错误如下：");
            throw new RuntimeException(failureMsg.toString());
        } else {
            successMsg.insert(0, "恭喜您，数据已全部导入成功！共 " + successNum + " 条，数据如下：");
        }
        return successMsg.toString();
    }

    /**
     * 计算并更新学生智育基础分
     * 智育基础分 = 总成绩 / 总学分
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean calculateIntellectualBaseScore(Long userId) {
        // 查询该用户所有课程成绩
        LambdaQueryWrapper<AssessmentCourse> lqw = Wrappers.lambdaQuery();
        lqw.eq(AssessmentCourse::getUserId, userId);
        List<AssessmentCourse> courseList = baseMapper.selectList(lqw);
        
        if (courseList.isEmpty()) {
            return false;
        }
        
        // 计算总成绩和总学分
        BigDecimal totalScore = BigDecimal.ZERO;
        BigDecimal totalCredits = BigDecimal.ZERO;
        
        for (AssessmentCourse course : courseList) {
            BigDecimal courseScore = course.getScore().multiply(course.getCredits());
            totalScore = totalScore.add(courseScore);
            totalCredits = totalCredits.add(course.getCredits());
        }
        
        // 计算智育基础分（保留2位小数）
        BigDecimal intellectualBaseScore = totalScore.divide(totalCredits, 2, RoundingMode.HALF_UP);
        
        // 更新用户扩展表
        return userExtService.updateIntellectualBaseScore(userId, intellectualBaseScore);
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(AssessmentCourse entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除课程成绩信息
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // TODO 做一些业务上的校验,判断是否需要校验
        }
        boolean flag = baseMapper.deleteByIds(ids) > 0;
        
        // 删除后重新计算相关学生的智育基础分
        if (flag) {
            for (Long id : ids) {
                AssessmentCourse course = baseMapper.selectById(id);
                if (course != null) {
                    calculateIntellectualBaseScore(course.getUserId());
                }
            }
        }
        
        return flag;
    }
}
