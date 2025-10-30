package org.dromara.edu.domain;

import org.dromara.common.tenant.core.TenantEntity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.translation.annotation.Translation;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.common.translation.constant.TransConstant;

import java.io.Serial;

/**
 * 综测材料对象 tb_assessment_material
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_assessment_material")
public class AssessmentMaterial extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 材料ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 学生用户ID
     */
    private Long userId;

    /**
     * 材料类型（1德育 2智育 3体育 4其他）
     */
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
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

    /**
     * 备注
     */
    private String remark;


}
