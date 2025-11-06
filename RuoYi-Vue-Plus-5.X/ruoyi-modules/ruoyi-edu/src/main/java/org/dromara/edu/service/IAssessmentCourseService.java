package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.AssessmentCourseBo;
import org.dromara.edu.domain.vo.AssessmentCourseVo;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collection;
import java.util.List;

/**
 * 课程成绩Service接口
 *
 * @author ruoyi
 * @date 2025-11-05
 */
public interface IAssessmentCourseService {

    /**
     * 查询课程成绩
     */
    AssessmentCourseVo queryById(Long id);

    /**
     * 分页查询课程成绩列表
     */
    TableDataInfo<AssessmentCourseVo> queryPageList(AssessmentCourseBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的课程成绩列表
     */
    List<AssessmentCourseVo> queryList(AssessmentCourseBo bo);

    /**
     * 新增课程成绩
     */
    Boolean insertByBo(AssessmentCourseBo bo);

    /**
     * 修改课程成绩
     */
    Boolean updateByBo(AssessmentCourseBo bo);

    /**
     * 批量导入课程成绩
     */
    String importCourse(MultipartFile file, Boolean updateSupport) throws Exception;

    /**
     * 计算并更新学生智育基础分
     */
    Boolean calculateIntellectualBaseScore(Long userId);

    /**
     * 校验并批量删除课程成绩信息
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
