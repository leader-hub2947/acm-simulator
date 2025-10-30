package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 考试学生关联对象 tb_exam_student
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_exam_student")
public class ExamStudent extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 考试ID
     */
    private Long examId;

    /**
     * 学生用户ID
     */
    private Long userId;

    /**
     * 考试总分
     */
    private BigDecimal totalScore;

    /**
     * 排名
     */
    private Integer ranking;

    /**
     * 考试状态（0未开始 1进行中 2已提交）
     */
    private String examStatus;

    /**
     * 开始答题时间
     */
    private Date startTime;

    /**
     * 提交时间
     */
    private Date submitTime;

}

