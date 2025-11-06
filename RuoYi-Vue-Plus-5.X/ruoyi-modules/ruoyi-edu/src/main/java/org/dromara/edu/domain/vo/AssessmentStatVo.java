package org.dromara.edu.domain.vo;

import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 综测统计视图对象
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Data
public class AssessmentStatVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 学生姓名
     */
    private String userName;

    /**
     * 学号
     */
    private String studentNo;

    /**
     * 班级
     */
    private String className;

    /**
     * 学院
     */
    private String college;

    /**
     * 专业
     */
    private String major;

    /**
     * 德育基础分
     */
    private BigDecimal scoreMoralBase;

    /**
     * 德育附加分
     */
    private BigDecimal scoreMoralExtra;

    /**
     * 德育总分
     */
    private BigDecimal scoreMoralTotal;

    /**
     * 智育基础分
     */
    private BigDecimal scoreIntellectualBase;

    /**
     * 智育附加分
     */
    private BigDecimal scoreIntellectualExtra;

    /**
     * 智育总分
     */
    private BigDecimal scoreIntellectualTotal;

    /**
     * 体育基础分
     */
    private BigDecimal scorePhysicalBase;

    /**
     * 体育附加分
     */
    private BigDecimal scorePhysicalExtra;

    /**
     * 体育总分
     */
    private BigDecimal scorePhysicalTotal;

    /**
     * 其他加分
     */
    private BigDecimal scoreOther;

    /**
     * 综测总分
     */
    private BigDecimal scoreTotal;

    /**
     * 综测排名
     */
    private Integer ranking;
}

