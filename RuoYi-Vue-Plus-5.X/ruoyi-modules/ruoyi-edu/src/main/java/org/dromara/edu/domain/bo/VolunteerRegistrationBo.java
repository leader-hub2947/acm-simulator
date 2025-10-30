package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.VolunteerRegistration;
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
 * 志愿活动报名业务对象 tb_volunteer_registration
 *
 * @author Lion Li
 * @date 2025-10-28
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
    @NotNull(message = "活动ID不能为空", groups = { AddGroup.class, EditGroup.class })
    private Long activityId;

    /**
     * 学生用户ID
     */
    @NotNull(message = "学生用户ID不能为空", groups = { AddGroup.class, EditGroup.class })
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
    private Long actualDuration;

    /**
     * 是否实际参与（0否 1是）
     */
    private String isParticipated;


}
