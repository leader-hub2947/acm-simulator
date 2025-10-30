package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.AssessmentCourse;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;

/**
 * 课程成绩业务对象 tb_assessment_course
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = AssessmentCourse.class, reverseConvertGenerate = false)
public class AssessmentCourseBo extends BaseEntity {

    /**
     * 成绩ID
     */
    @NotNull(message = "成绩ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 学生用户ID
     */
    @NotNull(message = "学生用户ID不能为空", groups = { AddGroup.class, EditGroup.class })
    private Long userId;

    /**
     * 课程名称
     */
    private String courseName;

    /**
     * 课程代码
     */
    private String courseCode;

    /**
     * 课程学分
     */
    private Long credits;

    /**
     * 课程成绩
     */
    private Long score;

    /**
     * 学期（如2024-2025-1）
     */
    private String semester;

    /**
     * 学年（如2024-2025）
     */
    private String academicYear;

    /**
     * 课程类型（必修/选修）
     */
    private String courseType;


}
