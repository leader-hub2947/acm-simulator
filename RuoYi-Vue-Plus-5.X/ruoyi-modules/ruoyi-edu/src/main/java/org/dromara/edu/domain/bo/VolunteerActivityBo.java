package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.VolunteerActivity;

import java.math.BigDecimal;
import java.util.Date;

/**
 * 志愿活动业务对象 tb_volunteer_activity
 *
 * @author system
 * @date 2025-10-31
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = VolunteerActivity.class, reverseConvertGenerate = false)
public class VolunteerActivityBo extends BaseEntity {

    /**
     * 活动ID
     */
    @NotNull(message = "活动ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 活动名称
     */
    @NotBlank(message = "活动名称不能为空", groups = { AddGroup.class, EditGroup.class })
    private String title;

    /**
     * 活动描述
     */
    private String description;

    /**
     * 活动地点
     */
    @NotBlank(message = "活动地点不能为空", groups = { AddGroup.class, EditGroup.class })
    private String location;

    /**
     * 活动时间
     */
    @NotNull(message = "活动时间不能为空", groups = { AddGroup.class, EditGroup.class })
    private Date activityTime;

    /**
     * 活动时长（小时）
     */
    @NotNull(message = "活动时长不能为空", groups = { AddGroup.class, EditGroup.class })
    @DecimalMin(value = "0.5", message = "活动时长不能小于0.5小时")
    private BigDecimal duration;

    /**
     * 最大参与人数
     */
    @NotNull(message = "最大参与人数不能为空", groups = { AddGroup.class, EditGroup.class })
    @Min(value = 1, message = "最大参与人数不能小于1")
    private Integer maxParticipants;

    /**
     * 活动状态（0报名中 1进行中 2已结束 3已取消）
     */
    private String activityStatus;

    /**
     * 联系人
     */
    private String contactPerson;

    /**
     * 联系电话
     */
    private String contactPhone;

    /**
     * 备注
     */
    private String remark;

}
