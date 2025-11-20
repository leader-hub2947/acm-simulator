package org.dromara.edu.domain.vo;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 学生考试列表视图对象
 *
 * @author Lion Li
 * @date 2025-11-07
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class StudentExamVo extends ExamVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 题目数量
     */
    private Integer problemCount;

    /**
     * 创建者姓名（出题教师）
     */
    private String creatorName;

    /**
     * 学生考试状态（0未开始 1进行中 2已提交）
     */
    private String studentExamStatus;

    /**
     * 学生得分
     */
    private BigDecimal studentScore;

    /**
     * 学生开始时间
     */
    private Date studentStartTime;

    /**
     * 学生提交时间
     */
    private Date studentSubmitTime;
}

