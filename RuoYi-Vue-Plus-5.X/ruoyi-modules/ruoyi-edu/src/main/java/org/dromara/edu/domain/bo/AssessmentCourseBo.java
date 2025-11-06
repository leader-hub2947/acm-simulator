package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.AssessmentCourse;

import java.math.BigDecimal;

/**
 * 课程成绩业务对象 tb_assessment_course
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = AssessmentCourse.class, reverseConvertGenerate = false)
public class AssessmentCourseBo extends BaseEntity {

    /**
     * 成绩ID
     */
    @NotNull(message = "成绩ID不能为空", groups = {EditGroup.class})
    private Long id;

    /**
     * 学生用户ID
     */
    @NotNull(message = "学生用户ID不能为空", groups = {AddGroup.class})
    private Long userId;

    /**
     * 课程名称
     */
    @NotBlank(message = "课程名称不能为空", groups = {AddGroup.class})
    private String courseName;

    /**
     * 课程代码
     */
    private String courseCode;

    /**
     * 课程学分
     */
    @NotNull(message = "课程学分不能为空", groups = {AddGroup.class})
    private BigDecimal credits;

    /**
     * 课程成绩
     */
    @NotNull(message = "课程成绩不能为空", groups = {AddGroup.class})
    private BigDecimal score;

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
