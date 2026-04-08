package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 志愿活动参与记录视图对象
 *
 * @author system
 * @date 2025-12-09
 */
@Data
@ExcelIgnoreUnannotated
public class VolunteerParticipationVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 活动时间
     */
    @ExcelProperty(value = "活动时间")
    private Date activityTime;

    /**
     * 活动名称 
     */
    @ExcelProperty(value = "活动名称")
    private String activityTitle;

    /**
     * 实际参与时长（小时）
     */
    @ExcelProperty(value = "实际参与时长")
    private BigDecimal actualDuration;

}
