package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.VolunteerActivity;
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
 * 志愿活动业务对象 tb_volunteer_activity
 *
 * @author Lion Li
 * @date 2025-10-28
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
    private String location;

    /**
     * 活动时间
     */
    private Date activityTime;

    /**
     * 活动时长（小时）
     */
    private Long duration;

    /**
     * 最大参与人数
     */
    private Long maxParticipants;

    /**
     * 当前报名人数
     */
    private Long currentParticipants;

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
