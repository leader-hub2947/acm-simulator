package org.dromara.edu.domain;

import org.dromara.common.tenant.core.TenantEntity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.io.Serial;

/**
 * 志愿活动对象 tb_volunteer_activity
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_volunteer_activity")
public class VolunteerActivity extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 活动ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 活动名称
     */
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
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

    /**
     * 备注
     */
    private String remark;


}
