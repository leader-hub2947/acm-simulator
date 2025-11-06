package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import org.dromara.edu.domain.VolunteerActivity;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 志愿活动视图对象 tb_volunteer_activity
 *
 * @author system
 * @date 2025-10-31
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = VolunteerActivity.class)
public class VolunteerActivityVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 活动ID
     */
    @ExcelProperty(value = "活动ID")
    private Long id;

    /**
     * 活动名称
     */
    @ExcelProperty(value = "活动名称")
    private String title;

    /**
     * 活动描述
     */
    @ExcelProperty(value = "活动描述")
    private String description;

    /**
     * 活动地点
     */
    @ExcelProperty(value = "活动地点")
    private String location;

    /**
     * 活动时间
     */
    @ExcelProperty(value = "活动时间")
    private Date activityTime;

    /**
     * 活动时长（小时）
     */
    @ExcelProperty(value = "活动时长")
    private BigDecimal duration;

    /**
     * 最大参与人数
     */
    @ExcelProperty(value = "最大参与人数")
    private Integer maxParticipants;

    /**
     * 当前报名人数
     */
    @ExcelProperty(value = "当前报名人数")
    private Integer currentParticipants;

    /**
     * 剩余名额
     */
    private Integer remainingQuota;

    /**
     * 活动状态（0报名中 1进行中 2已结束 3已取消）
     */
    @ExcelProperty(value = "活动状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "volunteer_activity_status")
    private String activityStatus;

    /**
     * 联系人
     */
    @ExcelProperty(value = "联系人")
    private String contactPerson;

    /**
     * 联系电话
     */
    @ExcelProperty(value = "联系电话")
    private String contactPhone;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private Date createTime;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;

    /**
     * 是否已报名（学生端使用）
     */
    private Boolean hasRegistered;

    /**
     * 报名状态（学生端使用）
     */
    private String registrationStatus;

}
