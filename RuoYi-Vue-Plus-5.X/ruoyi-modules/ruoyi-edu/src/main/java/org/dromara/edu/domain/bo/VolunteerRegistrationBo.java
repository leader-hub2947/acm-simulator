package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.VolunteerRegistration;

import java.math.BigDecimal;

/**
 * 志愿活动报名业务对象 tb_volunteer_registration
 *
 * @author system
 * @date 2025-10-31
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = VolunteerRegistration.class, reverseConvertGenerate = false)
public class VolunteerRegistrationBo extends BaseEntity {

    /**
     * 报名ID
     */
    @NotNull(message = "报名ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 活动ID
     */
    @NotNull(message = "活动ID不能为空", groups = { AddGroup.class })
    private Long activityId;

    /**
     * 申请类型（1报名 2取消报名）
     */
    @NotBlank(message = "申请类型不能为空", groups = { AddGroup.class })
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
     * 审核意见
     */
    private String auditReason;

    /**
     * 实际参与时长（小时）
     */
    @DecimalMin(value = "0", message = "实际参与时长不能小于0")
    private BigDecimal actualDuration;

    /**
     * 是否实际参与（0否 1是）
     */
    private String isParticipated;

}
