package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.tenant.core.TenantEntity;

import java.io.Serial;
import java.math.BigDecimal;

/**
 * 用户扩展信息对象 tb_user_ext
 *
 * @author edu
 * @date 2025-01-01
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_user_ext")
public class UserExt extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 学院
     */
    private String college;

    /**
     * 专业
     */
    private String major;

    /**
     * 班级
     */
    private String className;

    /**
     * 学号/工号
     */
    private String studentNo;

    /**
     * 姓名
     */
    private String name;

    /**
     * 职称（教师）或班委职务（学生）
     */
    private String jobTitle;

    /**
     * 志愿时长要求（小时）
     */
    private Integer volunteerRequired;

    /**
     * 已完成志愿时长（小时）
     */
    private BigDecimal volunteerCompleted;

    /**
     * 德育基础分
     */
    private BigDecimal scoreMoralBase;

    /**
     * 德育附加分
     */
    private BigDecimal scoreMoralExtra;

    /**
     * 智育基础分
     */
    private BigDecimal scoreIntellectualBase;

    /**
     * 智育附加分
     */
    private BigDecimal scoreIntellectualExtra;

    /**
     * 体育基础分
     */
    private BigDecimal scorePhysicalBase;

    /**
     * 体育附加分
     */
    private BigDecimal scorePhysicalExtra;

    /**
     * 其他加分
     */
    private BigDecimal scoreOther;

    /**
     * 综测总分
     */
    private BigDecimal scoreTotal;

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

}
