package org.dromara.edu.service.impl;

import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.dromara.edu.domain.bo.AssessmentCourseBo;
import org.dromara.edu.domain.vo.AssessmentCourseVo;
import org.dromara.edu.domain.AssessmentCourse;
import org.dromara.edu.mapper.AssessmentCourseMapper;
import org.dromara.edu.service.IAssessmentCourseService;

import java.util.List;
import java.util.Map;
import java.util.Collection;

/**
 * 课程成绩Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class AssessmentCourseServiceImpl implements IAssessmentCourseService {

    private final AssessmentCourseMapper baseMapper;

    /**
     * 查询课程成绩
     *
     * @param id 主键
     * @return 课程成绩
     */
    @Override
    public AssessmentCourseVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询课程成绩列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 课程成绩分页列表
     */
    @Override
    public TableDataInfo<AssessmentCourseVo> queryPageList(AssessmentCourseBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<AssessmentCourse> lqw = buildQueryWrapper(bo);
        Page<AssessmentCourseVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的课程成绩列表
     *
     * @param bo 查询条件
     * @return 课程成绩列表
     */
    @Override
    public List<AssessmentCourseVo> queryList(AssessmentCourseBo bo) {
        LambdaQueryWrapper<AssessmentCourse> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<AssessmentCourse> buildQueryWrapper(AssessmentCourseBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<AssessmentCourse> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(AssessmentCourse::getId);
        lqw.eq(bo.getUserId() != null, AssessmentCourse::getUserId, bo.getUserId());
        lqw.like(StringUtils.isNotBlank(bo.getCourseName()), AssessmentCourse::getCourseName, bo.getCourseName());
        lqw.eq(StringUtils.isNotBlank(bo.getCourseCode()), AssessmentCourse::getCourseCode, bo.getCourseCode());
        lqw.eq(bo.getCredits() != null, AssessmentCourse::getCredits, bo.getCredits());
        lqw.eq(bo.getScore() != null, AssessmentCourse::getScore, bo.getScore());
        lqw.eq(StringUtils.isNotBlank(bo.getSemester()), AssessmentCourse::getSemester, bo.getSemester());
        lqw.eq(StringUtils.isNotBlank(bo.getAcademicYear()), AssessmentCourse::getAcademicYear, bo.getAcademicYear());
        lqw.eq(StringUtils.isNotBlank(bo.getCourseType()), AssessmentCourse::getCourseType, bo.getCourseType());
        return lqw;
    }

    /**
     * 新增课程成绩
     *
     * @param bo 课程成绩
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(AssessmentCourseBo bo) {
        AssessmentCourse add = MapstructUtils.convert(bo, AssessmentCourse.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改课程成绩
     *
     * @param bo 课程成绩
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(AssessmentCourseBo bo) {
        AssessmentCourse update = MapstructUtils.convert(bo, AssessmentCourse.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(AssessmentCourse entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除课程成绩信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if(isValid){
            //TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }
}
