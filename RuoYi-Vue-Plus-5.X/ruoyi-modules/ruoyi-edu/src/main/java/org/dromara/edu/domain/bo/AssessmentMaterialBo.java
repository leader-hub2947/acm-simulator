package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.AssessmentMaterial;

import java.math.BigDecimal;
import java.util.Date;

/**
 * 综测材料业务对象 tb_assessment_material
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = AssessmentMaterial.class, reverseConvertGenerate = false)
public class AssessmentMaterialBo extends BaseEntity {

    /**
     * 材料ID
     */
    @NotNull(message = "材料ID不能为空", groups = {EditGroup.class})
    private Long id;

    /**
     * 学生用户ID（由后端自动设置，前端无需填写）
     */
    private Long userId;

    /**
     * 材料类型（1德育 2智育 3体育 4其他）
     */
    @NotBlank(message = "材料类型不能为空", groups = {AddGroup.class})
    private String materialType;

    /**
     * 奖项/材料名称
     */
    @NotBlank(message = "材料名称不能为空", groups = {AddGroup.class})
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
    @NotNull(message = "自评加分不能为空", groups = {AddGroup.class})
    private BigDecimal selfScore;

    /**
     * 教师评定分数
     */
    private BigDecimal teacherScore;

    /**
     * 管理员终审分数
     */
    private BigDecimal finalScore;

    /**
     * 材料状态（0学生已提交 1教师初审通过 2教师初审拒绝 3管理员终审通过 4管理员终审拒绝）
     */
    private String materialStatus;

    /**
     * 教师审核意见
     */
    private String teacherRemark;

    /**
     * 管理员审核意见
     */
    private String adminRemark;
}
