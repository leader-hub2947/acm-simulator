package org.dromara.edu.domain;

import org.dromara.common.tenant.core.TenantEntity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;

/**
 * 提交记录对象 tb_submission
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_submission")
public class Submission extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 提交ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 题目ID
     */
    private Long problemId;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 编程语言（java/cpp/python）
     */
    private String language;

    /**
     * 提交代码
     */
    private String code;

    /**
     * 判题状态（0待判题 1判题中 2通过 3错误 4超时 5内存超限 6编译错误 7运行错误 8系统错误）
     */
    private String status;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 运行时间（毫秒）
     */
    private Long runTime;

    /**
     * 运行内存（KB）
     */
    private Long runMemory;

    /**
     * 通过的测试用例数
     */
    private Integer passedCases;

    /**
     * 总测试用例数
     */
    private Integer totalCases;

    /**
     * 得分
     */
    private Integer score;

    /**
     * 提交类型（1练习 2考试 3竞赛）
     */
    private String submitType;

    /**
     * 考试ID（提交类型为考试/竞赛时）
     */
    private Long examId;

    /**
     * 判题详情（JSON格式，包含每个测试用例的结果）
     */
    private String judgeDetail;

    /**
     * 是否为草稿（0否 1是）
     */
    private String isDraft;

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

