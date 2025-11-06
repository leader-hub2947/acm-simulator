package org.dromara.edu.domain.vo;


import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.edu.domain.ExamStudent;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 考试学生关联视图对象 tb_exam_student
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = ExamStudent.class)
public class ExamStudentVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * ID
     */
    @ExcelProperty(value = "ID")
    private Long id;

    /**
     * 考试ID
     */
    @ExcelProperty(value = "考试ID")
    private Long examId;

    /**
     * 学生用户ID
     */
    @ExcelProperty(value = "学生用户ID")
    private Long userId;

    /**
     * 考试总分
     */
    @ExcelProperty(value = "考试总分")
    private BigDecimal totalScore;

    /**
     * 排名
     */
    @ExcelProperty(value = "排名")
    private Integer ranking;

    /**
     * 考试状态（0未开始 1进行中 2已提交）
     */
    @ExcelProperty(value = "考试状态")
    private String examStatus;

    /**
     * 开始答题时间
     */
    @ExcelProperty(value = "开始答题时间")
    private Date startTime;

    /**
     * 提交时间
     */
    @ExcelProperty(value = "提交时间")
    private Date submitTime;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private Date createTime;

    /**
     * 用户账号（关联查询）
     */
    private String userName;

    /**
     * 学号（关联查询）
     */
    private String studentNo;

    /**
     * 班级（关联查询）
     */
    private String className;

    /**
     * 学生真实姓名（关联查询）
     */
    private String name;

}

