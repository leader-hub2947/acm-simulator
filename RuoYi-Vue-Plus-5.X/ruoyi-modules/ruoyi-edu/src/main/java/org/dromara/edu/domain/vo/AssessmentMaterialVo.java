package org.dromara.edu.domain.vo;

import org.dromara.common.translation.annotation.Translation;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.common.translation.constant.TransConstant;
import org.dromara.edu.domain.AssessmentMaterial;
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
 * 综测材料视图对象 tb_assessment_material
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = AssessmentMaterial.class)
public class AssessmentMaterialVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 材料ID
     */
    @ExcelProperty(value = "材料ID")
    private Long id;

    /**
     * 学生用户ID
     */
    @ExcelProperty(value = "学生用户ID")
    private Long userId;

    /**
     * 材料类型（1德育 2智育 3体育 4其他）
     */
    @ExcelProperty(value = "材料类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "assessment_material_type")
    private String materialType;

    /**
     * 奖项/材料名称
     */
    @ExcelProperty(value = "奖项/材料名称")
    private String title;

    /**
     * 材料说明
     */
    @ExcelProperty(value = "材料说明")
    private String description;

    /**
     * 证明材料文件URL（JSON数组）
     */
    @ExcelProperty(value = "证明材料文件URL", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "J=SON数组")
    private String fileUrls;

    /**
     * 证明材料文件URL（JSON数组）Url
     */
    @Translation(type = TransConstant.OSS_ID_TO_URL, mapper = "fileUrls")
    private String fileUrlsUrl;
    /**
     * 学生自评加分
     */
    @ExcelProperty(value = "学生自评加分")
    private Long selfScore;

    /**
     * 教师评定分数
     */
    @ExcelProperty(value = "教师评定分数")
    private Long teacherScore;

    /**
     * 管理员终审分数
     */
    @ExcelProperty(value = "管理员终审分数")
    private Long finalScore;

    /**
     * 材料状态（0学生已提交 1教师初审通过 2教师初审拒绝 3管理员终审通过 4管理员终审拒绝）
     */
    @ExcelProperty(value = "材料状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=学生已提交,1=教师初审通过,2=教师初审拒绝,3=管理员终审通过,4=管理员终审拒绝")
    private String materialStatus;

    /**
     * 教师审核意见
     */
    @ExcelProperty(value = "教师审核意见")
    private String teacherRemark;

    /**
     * 教师审核人ID
     */
    @ExcelProperty(value = "教师审核人ID")
    private Long teacherAuditUserId;

    /**
     * 教师审核时间
     */
    @ExcelProperty(value = "教师审核时间")
    private Date teacherAuditTime;

    /**
     * 管理员审核意见
     */
    @ExcelProperty(value = "管理员审核意见")
    private String adminRemark;

    /**
     * 管理员审核人ID
     */
    @ExcelProperty(value = "管理员审核人ID")
    private Long adminAuditUserId;

    /**
     * 管理员审核时间
     */
    @ExcelProperty(value = "管理员审核时间")
    private Date adminAuditTime;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;


}
