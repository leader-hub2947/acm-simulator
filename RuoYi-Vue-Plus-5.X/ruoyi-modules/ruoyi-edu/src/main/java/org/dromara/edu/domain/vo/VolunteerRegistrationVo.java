package org.dromara.edu.domain.vo;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.edu.domain.VolunteerRegistration;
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
 * 志愿活动报名视图对象 tb_volunteer_registration
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = VolunteerRegistration.class)
public class VolunteerRegistrationVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 报名ID
     */
    @ExcelProperty(value = "报名ID")
    private Long id;

    /**
     * 活动ID
     */
    @ExcelProperty(value = "活动ID")
    private Long activityId;

    /**
     * 学生用户ID
     */
    @ExcelProperty(value = "学生用户ID")
    private Long userId;

    /**
     * 申请类型（1报名 2取消报名）
     */
    @ExcelProperty(value = "申请类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "1=报名,2=取消报名")
    private String applyType;

    /**
     * 申请原因（取消时必填）
     */
    @ExcelProperty(value = "申请原因", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "取=消时必填")
    private String applyReason;

    /**
     * 审核状态（0待审核 1已通过 2已拒绝）
     */
    @ExcelProperty(value = "审核状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=待审核,1=已通过,2=已拒绝")
    private String registrationStatus;

    /**
     * 审核人ID
     */
    @ExcelProperty(value = "审核人ID")
    private Long auditUserId;

    /**
     * 审核意见
     */
    @ExcelProperty(value = "审核意见")
    private String auditReason;

    /**
     * 审核时间
     */
    @ExcelProperty(value = "审核时间")
    private Date auditTime;

    /**
     * 实际参与时长（小时）
     */
    @ExcelProperty(value = "实际参与时长", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "小=时")
    private Long actualDuration;

    /**
     * 是否实际参与（0否 1是）
     */
    @ExcelProperty(value = "是否实际参与", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=否,1=是")
    private String isParticipated;


}
