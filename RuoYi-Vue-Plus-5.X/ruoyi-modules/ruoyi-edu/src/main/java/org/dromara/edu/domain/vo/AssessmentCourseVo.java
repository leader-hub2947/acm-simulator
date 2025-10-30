package org.dromara.edu.domain.vo;

import org.dromara.edu.domain.AssessmentCourse;
import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.Date;



/**
 * 课程成绩视图对象 tb_assessment_course
 *
 * @author Lion Li
 * @date 2025-10-28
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
    private Long credits;

    /**
     * 课程成绩
     */
    @ExcelProperty(value = "课程成绩")
    private Long score;

    /**
     * 学期（如2024-2025-1）
     */
    @ExcelProperty(value = "学期", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "如=2024-2025-1")
    private String semester;

    /**
     * 学年（如2024-2025）
     */
    @ExcelProperty(value = "学年", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "如=2024-2025")
    private String academicYear;

    /**
     * 课程类型（必修/选修）
     */
    @ExcelProperty(value = "课程类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "必=修/选修")
    private String courseType;


}
