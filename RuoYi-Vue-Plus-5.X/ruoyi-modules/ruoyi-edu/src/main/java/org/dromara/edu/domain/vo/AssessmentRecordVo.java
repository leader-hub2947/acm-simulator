package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

/**
 * 申报记录视图对象
 *
 * @author edu
 * @date 2025-12-24
 */
@Data
@ExcelIgnoreUnannotated
public class AssessmentRecordVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 材料ID
     */
    @ExcelProperty(value = "材料ID")
    private Long id;

    /**
     * 申报项目（奖项/材料名称）
     */
    @ExcelProperty(value = "申报项目")
    private String projectName;

    /**
     * 类型（1德育 2智育 3体育 4其他）
     */
    @ExcelProperty(value = "类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "assessment_material_type")
    private String type;

    /**
     * 类型名称
     */
    private String typeName;

    /**
     * 级别（从材料说明中提取或单独字段）
     */
    @ExcelProperty(value = "级别")
    private String level;

    /**
     * 加分（最终分数）
     */
    @ExcelProperty(value = "加分")
    private BigDecimal score;

    /**
     * 提交日期
     */
    @ExcelProperty(value = "提交日期")
    private Date submitDate;

    /**
     * 状态（0学生已提交 1教师初审通过 2教师初审拒绝 3管理员终审通过 4管理员终审拒绝）
     */
    @ExcelProperty(value = "状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=学生已提交,1=教师初审通过,2=教师初审拒绝,3=管理员终审通过,4=管理员终审拒绝")
    private String status;

    /**
     * 状态名称
     */
    private String statusName;

    /**
     * 操作（查看、编辑、删除等）
     */
    private String operation;
}
