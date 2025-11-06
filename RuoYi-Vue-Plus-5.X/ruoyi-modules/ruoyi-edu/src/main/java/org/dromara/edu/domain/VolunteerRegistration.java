package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 志愿活动报名对象 tb_volunteer_registration
 *
 * @author system
 * @date 2025-10-31
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_volunteer_registration")
public class VolunteerRegistration extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 报名ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 租户编号
     */
    private String tenantId;

    /**
     * 活动ID
     */
    private Long activityId;

    /**
     * 学生用户ID
     */
    private Long userId;

    /**
     * 申请类型（1报名 2取消报名）
     */
    private String applyType;

    /**
     * 申请原因（取消时必填）
     */
    private String applyReason;

    /**
     * 审核状态（0待审核 1已通过 2已拒绝）
     */
    private String registrationStatus;

    /**
     * 审核人ID
     */
    private Long auditUserId;

    /**
     * 审核意见
     */
    private String auditReason;

    /**
     * 审核时间
     */
    private Date auditTime;

    /**
     * 实际参与时长（小时）
     */
    private BigDecimal actualDuration;

    /**
     * 是否实际参与（0否 1是）
     */
    private String isParticipated;

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

}
