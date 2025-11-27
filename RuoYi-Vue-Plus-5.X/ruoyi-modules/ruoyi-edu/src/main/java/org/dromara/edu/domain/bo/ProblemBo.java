package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.Problem;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 题目业务对象 tb_problem
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = Problem.class, reverseConvertGenerate = false)
public class ProblemBo extends BaseEntity {

    /**
     * 题目ID
     */
    @NotNull(message = "题目ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 题目标题
     */
    @NotBlank(message = "题目标题不能为空", groups = { AddGroup.class, EditGroup.class })
    private String title;

    /**
     * 题目描述
     */
    private String description;

    /**
     * 输入格式说明
     */
    private String inputFormat;

    /**
     * 输出格式说明
     */
    private String outputFormat;

    /**
     * 样例输入
     */
    private String sampleInput;

    /**
     * 样例输出
     */
    private String sampleOutput;

    /**
     * 提示信息
     */
    private String hint;

    /**
     * 难度等级（1简单 2中等 3困难）
     */
    private Long difficulty;

    /**
     * 时间限制（毫秒）
     */
    private Long timeLimit;

    /**
     * 内存限制（MB）
     */
    private Long memoryLimit;

    /**
     * 提交总次数
     */
    private Long submitCount;

    /**
     * 通过总次数
     */
    private Long acceptCount;

    /**
     * 通过率（百分比）
     */
    private Long acceptRate;

    /**
     * 题目类型（1系统题库 2个人题库）
     */
    private String problemType;

    /**
     * 创建者ID（教师）
     */
    private Long creatorId;

    /**
     * 状态（0待审核 1已通过 2已拒绝/未发起审核）
     */
    private String status;

    /**
     * 审核人ID
     */
    private Long auditUserId;

    /**
     * 审核意见
     */
    private String auditReason;

    /**
     * 审核时间
     */
    private Date auditTime;

    /**
     * 备注
     */
    private String remark;

    /**
     * 知识点标签名称列表（前端提交）
     */
    private java.util.List<String> knowledgeTags;

    //标识是否是教师用户
    private Boolean label;
}
