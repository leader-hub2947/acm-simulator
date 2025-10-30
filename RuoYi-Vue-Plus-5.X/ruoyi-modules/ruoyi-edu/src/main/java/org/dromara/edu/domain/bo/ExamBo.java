package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.Exam;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 考试业务对象 tb_exam
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = Exam.class, reverseConvertGenerate = false)
public class ExamBo extends BaseEntity {

    /**
     * 考试ID
     */
    @NotNull(message = "考试ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 考试标题
     */
    @NotBlank(message = "考试标题不能为空", groups = { AddGroup.class, EditGroup.class })
    private String title;

    /**
     * 考试说明
     */
    private String description;

    /**
     * 考试类型（1练习 2考试 3竞赛）
     */
    private String examType;

    /**
     * 开始时间
     */
    private Date startTime;

    /**
     * 结束时间
     */
    private Date endTime;

    /**
     * 考试时长（分钟）
     */
    private Long duration;

    /**
     * 总分
     */
    private Long totalScore;

    /**
     * 及格分数
     */
    private Long passScore;

    /**
     * 考试状态（0未开始 1进行中 2已结束）
     */
    private String examStatus;

    /**
     * 是否公开（0否 1是）
     */
    private String isPublic;

    /**
     * 允许查看答案（0否 1是）
     */
    private String allowViewAnswer;

    /**
     * 创建者ID（教师）
     */
    private Long creatorId;

    /**
     * 备注
     */
    private String remark;


}
