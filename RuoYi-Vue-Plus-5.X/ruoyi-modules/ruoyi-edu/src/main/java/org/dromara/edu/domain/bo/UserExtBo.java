package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.UserExt;

import java.math.BigDecimal;

/**
 * 用户扩展信息业务对象 tb_user_ext
 *
 * @author edu
 * @date 2025-01-01
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = UserExt.class, reverseConvertGenerate = false)
public class UserExtBo extends BaseEntity {

    /**
     * 主键
     */
    @NotNull(message = "主键不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 用户ID
     */
    @NotNull(message = "用户ID不能为空", groups = { AddGroup.class, EditGroup.class })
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

}
