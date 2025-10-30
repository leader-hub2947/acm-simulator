package org.dromara.edu.domain;

import org.dromara.common.tenant.core.TenantEntity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.io.Serial;

/**
 * 考试对象 tb_exam
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_exam")
public class Exam extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 考试ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 考试标题
     */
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
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

    /**
     * 备注
     */
    private String remark;


}
