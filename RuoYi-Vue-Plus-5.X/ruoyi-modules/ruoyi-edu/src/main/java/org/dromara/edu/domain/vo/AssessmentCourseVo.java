package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.edu.domain.AssessmentCourse;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 课程成绩视图对象 tb_assessment_course
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = AssessmentCourse.class)
public class AssessmentCourseVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 成绩ID
     */
    @ExcelProperty(value = "成绩ID")
    private Long id;

    /**
     * 学生用户ID
     */
    @ExcelProperty(value = "学生用户ID")
    private Long userId;

    /**
     * 学生姓名
     */
    @ExcelProperty(value = "学生姓名")
    private String userName;

    /**
     * 学号
     */
    @ExcelProperty(value = "学号")
    private String studentNo;

    /**
     * 班级
     */
    @ExcelProperty(value = "班级")
    private String className;

    /**
     * 课程名称
     */
    @ExcelProperty(value = "课程名称")
    private String courseName;

    /**
     * 课程代码
     */
    @ExcelProperty(value = "课程代码")
    private String courseCode;

    /**
     * 课程学分
     */
    @ExcelProperty(value = "课程学分")
    private BigDecimal credits;

    /**
     * 课程成绩
     */
    @ExcelProperty(value = "课程成绩")
    private BigDecimal score;

    /**
     * 学期（如2024-2025-1）
     */
    @ExcelProperty(value = "学期")
    private String semester;

    /**
     * 学年（如2024-2025）
     */
    @ExcelProperty(value = "学年")
    private String academicYear;

    /**
     * 课程类型（必修/选修）
     */
    @ExcelProperty(value = "课程类型")
    private String courseType;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private Date createTime;
}
