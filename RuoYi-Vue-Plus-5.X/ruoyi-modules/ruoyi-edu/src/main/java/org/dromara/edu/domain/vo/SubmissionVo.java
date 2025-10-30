package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import org.dromara.edu.domain.Submission;

import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.Date;

/**
 * 提交记录视图对象 tb_submission
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = Submission.class)
public class SubmissionVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 提交ID
     */
    @ExcelProperty(value = "提交ID")
    private Long id;

    /**
     * 题目ID
     */
    @ExcelProperty(value = "题目ID")
    private Long problemId;

    /**
     * 题目标题
     */
    @ExcelProperty(value = "题目标题")
    private String problemTitle;

    /**
     * 用户ID
     */
    @ExcelProperty(value = "用户ID")
    private Long userId;

    /**
     * 用户名称
     */
    @ExcelProperty(value = "用户名称")
    private String userName;

    /**
     * 编程语言
     */
    @ExcelProperty(value = "编程语言")
    private String language;

    /**
     * 提交代码
     */
    private String code;

    /**
     * 判题状态
     */
    @ExcelProperty(value = "判题状态")
    private String status;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 运行时间（毫秒）
     */
    @ExcelProperty(value = "运行时间")
    private Long runTime;

    /**
     * 运行内存（KB）
     */
    @ExcelProperty(value = "运行内存")
    private Long runMemory;

    /**
     * 通过的测试用例数
     */
    @ExcelProperty(value = "通过测试用例数")
    private Integer passedCases;

    /**
     * 总测试用例数
     */
    @ExcelProperty(value = "总测试用例数")
    private Integer totalCases;

    /**
     * 得分
     */
    @ExcelProperty(value = "得分")
    private Integer score;

    /**
     * 提交类型
     */
    @ExcelProperty(value = "提交类型")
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
     * 是否为草稿
     */
    private String isDraft;

    /**
     * 创建时间
     */
    private Date createTime;

    /**
     * 备注
     */
    private String remark;
}

