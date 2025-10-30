package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.AssessmentMaterial;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;
import org.dromara.common.translation.annotation.Translation;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.common.translation.constant.TransConstant;

/**
 * 综测材料业务对象 tb_assessment_material
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = AssessmentMaterial.class, reverseConvertGenerate = false)
public class AssessmentMaterialBo extends BaseEntity {

    /**
     * 材料ID
     */
    @NotNull(message = "材料ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 学生用户ID
     */
    @NotNull(message = "学生用户ID不能为空", groups = { AddGroup.class, EditGroup.class })
    private Long userId;

    /**
     * 材料类型（1德育 2智育 3体育 4其他）
     */
    @NotBlank(message = "材料类型（1德育 2智育 3体育 4其他）不能为空", groups = { AddGroup.class, EditGroup.class })
    private String materialType;

    /**
     * 奖项/材料名称
     */
    private String title;

    /**
     * 材料说明
     */
    private String description;

    /**
     * 证明材料文件URL（JSON数组）
     */
    private String fileUrls;

    /**
     * 学生自评加分
     */
    private Long selfScore;

    /**
     * 教师评定分数
     */
    private Long teacherScore;

    /**
     * 管理员终审分数
     */
    private Long finalScore;

    /**
     * 材料状态（0学生已提交 1教师初审通过 2教师初审拒绝 3管理员终审通过 4管理员终审拒绝）
     */
    private String materialStatus;

    /**
     * 教师审核意见
     */
    private String teacherRemark;

    /**
     * 教师审核人ID
     */
    private Long teacherAuditUserId;

    /**
     * 教师审核时间
     */
    private Date teacherAuditTime;

    /**
     * 管理员审核意见
     */
    private String adminRemark;

    /**
     * 管理员审核人ID
     */
    private Long adminAuditUserId;

    /**
     * 管理员审核时间
     */
    private Date adminAuditTime;

    /**
     * 备注
     */
    private String remark;


}
