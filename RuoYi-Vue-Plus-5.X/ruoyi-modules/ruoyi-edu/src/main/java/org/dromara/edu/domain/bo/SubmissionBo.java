package org.dromara.edu.domain.bo;

import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;
import org.dromara.edu.domain.Submission;

/**
 * 提交记录业务对象 tb_submission
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = Submission.class, reverseConvertGenerate = false)
public class SubmissionBo extends BaseEntity {

    /**
     * 提交ID
     */
    @NotNull(message = "提交ID不能为空", groups = {EditGroup.class})
    private Long id;

    /**
     * 题目ID
     */
    @NotNull(message = "题目ID不能为空", groups = {AddGroup.class, EditGroup.class})
    private Long problemId;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 编程语言
     */
    @NotBlank(message = "编程语言不能为空", groups = {AddGroup.class, EditGroup.class})
    private String language;

    /**
     * 提交代码
     */
    @NotBlank(message = "提交代码不能为空", groups = {AddGroup.class, EditGroup.class})
    private String code;

    /**
     * 判题状态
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
     * 考试ID
     */
    private Long examId;

    /**
     * 判题详情
     */
    private String judgeDetail;

    /**
     * 是否为草稿（0否 1是）
     */
    private String isDraft;

    /**
     * 备注
     */
    private String remark;
}

