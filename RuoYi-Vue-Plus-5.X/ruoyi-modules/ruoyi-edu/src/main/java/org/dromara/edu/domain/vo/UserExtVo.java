package org.dromara.edu.domain.vo;


import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.edu.domain.UserExt;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 用户扩展信息视图对象 tb_user_ext
 *
 * @author edu
 * @date 2025-01-01
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = UserExt.class)
public class UserExtVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键
     */
    @ExcelProperty(value = "主键")
    private Long id;

    /**
     * 用户ID
     */
    @ExcelProperty(value = "用户ID")
    private Long userId;

    /**
     * 用户账号
     */
    @ExcelProperty(value = "用户账号")
    private String userName;

    /**
     * 学院
     */
    @ExcelProperty(value = "学院")
    private String college;

    /**
     * 专业
     */
    @ExcelProperty(value = "专业")
    private String major;

    /**
     * 班级
     */
    @ExcelProperty(value = "班级")
    private String className;

    /**
     * 学号/工号
     */
    @ExcelProperty(value = "学号/工号")
    private String studentNo;

    /**
     * 姓名
     */
    @ExcelProperty(value = "姓名")
    private String name;

    /**
     * 职称（教师）或班委职务（学生）
     */
    @ExcelProperty(value = "职称/职务")
    private String jobTitle;

    /**
     * 志愿时长要求（小时）
     */
    @ExcelProperty(value = "志愿时长要求(小时)")
    private Integer volunteerRequired;

    /**
     * 已完成志愿时长（小时）
     */
    @ExcelProperty(value = "已完成志愿时长(小时)")
    private BigDecimal volunteerCompleted;

    /**
     * 德育基础分
     */
    @ExcelProperty(value = "德育基础分")
    private BigDecimal scoreMoralBase;

    /**
     * 德育附加分
     */
    @ExcelProperty(value = "德育附加分")
    private BigDecimal scoreMoralExtra;

    /**
     * 智育基础分
     */
    @ExcelProperty(value = "智育基础分")
    private BigDecimal scoreIntellectualBase;

    /**
     * 智育附加分
     */
    @ExcelProperty(value = "智育附加分")
    private BigDecimal scoreIntellectualExtra;

    /**
     * 体育基础分
     */
    @ExcelProperty(value = "体育基础分")
    private BigDecimal scorePhysicalBase;

    /**
     * 体育附加分
     */
    @ExcelProperty(value = "体育附加分")
    private BigDecimal scorePhysicalExtra;

    /**
     * 其他加分
     */
    @ExcelProperty(value = "其他加分")
    private BigDecimal scoreOther;

    /**
     * 综测总分
     */
    @ExcelProperty(value = "综测总分")
    private BigDecimal scoreTotal;

    /**
     * 创建时间
     */
    @ExcelProperty(value = "创建时间")
    private Date createTime;

}
