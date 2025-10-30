package org.dromara.edu.service;

import org.dromara.edu.domain.vo.AssessmentCourseVo;
import org.dromara.edu.domain.bo.AssessmentCourseBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 课程成绩Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IAssessmentCourseService {

    /**
     * 查询课程成绩
     *
     * @param id 主键
     * @return 课程成绩
     */
    AssessmentCourseVo queryById(Long id);

    /**
     * 分页查询课程成绩列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 课程成绩分页列表
     */
    TableDataInfo<AssessmentCourseVo> queryPageList(AssessmentCourseBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的课程成绩列表
     *
     * @param bo 查询条件
     * @return 课程成绩列表
     */
    List<AssessmentCourseVo> queryList(AssessmentCourseBo bo);

    /**
     * 新增课程成绩
     *
     * @param bo 课程成绩
     * @return 是否新增成功
     */
    Boolean insertByBo(AssessmentCourseBo bo);

    /**
     * 修改课程成绩
     *
     * @param bo 课程成绩
     * @return 是否修改成功
     */
    Boolean updateByBo(AssessmentCourseBo bo);

    /**
     * 校验并批量删除课程成绩信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
