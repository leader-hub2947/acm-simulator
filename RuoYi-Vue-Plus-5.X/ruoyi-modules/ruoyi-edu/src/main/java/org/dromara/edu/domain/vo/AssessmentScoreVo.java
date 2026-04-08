package org.dromara.edu.domain.vo;

import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 综测分数视图对象
 *
 * @author edu
 * @date 2025-12-24
 */
@Data
public class AssessmentScoreVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 德育分数（基础分+附加分）
     */
    private BigDecimal moralScore;

    /**
     * 智育分数（基础分+附加分）
     */
    private BigDecimal intellectualScore;

    /**
     * 体育分数（基础分+附加分）
     */
    private BigDecimal physicalScore;

    /**
     * 其他分数
     */
    private BigDecimal otherScore;

    /**
     * 综测总分
     */
    private BigDecimal totalScore;

    /**
     * 德育基础分
     */
    private BigDecimal moralBaseScore;

    /**
     * 德育附加分
     */
    private BigDecimal moralExtraScore;

    /**
     * 智育基础分
     */
    private BigDecimal intellectualBaseScore;

    /**
     * 智育附加分
     */
    private BigDecimal intellectualExtraScore;

    /**
     * 体育基础分
     */
    private BigDecimal physicalBaseScore;

    /**
     * 体育附加分
     */
    private BigDecimal physicalExtraScore;
}
