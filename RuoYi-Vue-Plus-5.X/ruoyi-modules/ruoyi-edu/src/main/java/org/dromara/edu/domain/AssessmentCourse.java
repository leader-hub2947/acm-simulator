package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;
import java.math.BigDecimal;

/**
 * 课程成绩对象 tb_assessment_course
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_assessment_course")
public class AssessmentCourse extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 成绩ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 租户编号
     */
    private String tenantId;

    /**
     * 学生用户ID
     */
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
    private BigDecimal credits;

    /**
     * 课程成绩
     */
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

    /**
     * 创建部门
     */
    private Long createDept;

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;
}
