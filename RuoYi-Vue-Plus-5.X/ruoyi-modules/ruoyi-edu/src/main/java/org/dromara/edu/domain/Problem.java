package org.dromara.edu.domain;

import org.dromara.common.tenant.core.TenantEntity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.io.Serial;

/**
 * 题目对象 tb_problem
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_problem")
public class Problem extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 题目ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 题目标题
     */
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
     * 状态（0待审核 1已通过 2已拒绝）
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
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

    /**
     * 备注
     */
    private String remark;


}
