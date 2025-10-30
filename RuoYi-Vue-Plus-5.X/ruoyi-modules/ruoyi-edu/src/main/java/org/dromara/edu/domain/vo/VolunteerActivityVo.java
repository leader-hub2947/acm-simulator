package org.dromara.edu.domain.vo;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.edu.domain.VolunteerActivity;
import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.Date;



/**
 * 志愿活动视图对象 tb_volunteer_activity
 *
 * @author Lion Li
 * @date 2025-10-28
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
    @ExcelProperty(value = "活动时长", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "小=时")
    private Long duration;

    /**
     * 最大参与人数
     */
    @ExcelProperty(value = "最大参与人数")
    private Long maxParticipants;

    /**
     * 当前报名人数
     */
    @ExcelProperty(value = "当前报名人数")
    private Long currentParticipants;

    /**
     * 活动状态（0报名中 1进行中 2已结束 3已取消）
     */
    @ExcelProperty(value = "活动状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=报名中,1=进行中,2=已结束,3=已取消")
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
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;


}
