package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.ExamStudent;

import java.math.BigDecimal;
import java.util.Date;

/**
 * 考试学生关联业务对象 tb_exam_student
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = ExamStudent.class, reverseConvertGenerate = false)
public class ExamStudentBo extends BaseEntity {

    /**
     * ID
     */
    @NotNull(message = "ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 考试ID
     */
    @NotNull(message = "考试ID不能为空", groups = { AddGroup.class, EditGroup.class })
    private Long examId;

    /**
     * 学生用户ID
     */
    @NotNull(message = "学生用户ID不能为空", groups = { AddGroup.class, EditGroup.class })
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

