package org.dromara.edu.domain.vo;


import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import org.dromara.edu.domain.VolunteerRegistration;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 志愿活动报名视图对象 tb_volunteer_registration
 *
 * @author system
 * @date 2025-10-31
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
     * 活动名称
     */
    @ExcelProperty(value = "活动名称")
    private String activityTitle;

    /**
     * 学生用户ID
     */
    @ExcelProperty(value = "用户ID")
    private Long userId;

    /**
     * 学生姓名
     */
    @ExcelProperty(value = "学生姓名")
    private String userName;

    /**
     * 学号
     */
    @ExcelProperty(value = "学号")
    private String studentNo;

    /**
     * 班级
     */
    @ExcelProperty(value = "班级")
    private String className;

    /**
     * 申请类型（1报名 2取消报名）
     */
    @ExcelProperty(value = "申请类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "volunteer_apply_type")
    private String applyType;

    /**
     * 申请原因
     */
    @ExcelProperty(value = "申请原因")
    private String applyReason;

    /**
     * 审核状态（0待审核 1已通过 2已拒绝）
     */
    @ExcelProperty(value = "审核状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "volunteer_audit_status")
    private String registrationStatus;

    /**
     * 审核人ID
     */
    private Long auditUserId;

    /**
     * 审核人姓名
     */
    @ExcelProperty(value = "审核人")
    private String auditUserName;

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
    @ExcelProperty(value = "实际参与时长")
    private BigDecimal actualDuration;

    /**
     * 是否实际参与（0否 1是）
     */
    @ExcelProperty(value = "是否实际参与", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=否,1=是")
    private String isParticipated;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "申请时间")
    private Date createTime;

}
