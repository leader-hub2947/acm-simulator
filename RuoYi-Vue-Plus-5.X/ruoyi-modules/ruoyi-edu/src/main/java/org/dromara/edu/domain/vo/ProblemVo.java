package org.dromara.edu.domain.vo;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.edu.domain.Problem;
import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.Date;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonInclude;



/**
 * 题目视图对象 tb_problem
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = Problem.class)
public class ProblemVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 题目ID
     */
    @ExcelProperty(value = "题目ID")
    private Long id;

    /**
     * 题目标题
     */
    @ExcelProperty(value = "题目标题")
    private String title;

    /**
     * 题目描述
     */
    @ExcelProperty(value = "题目描述")
    private String description;

    /**
     * 输入格式说明
     */
    @ExcelProperty(value = "输入格式说明")
    private String inputFormat;

    /**
     * 输出格式说明
     */
    @ExcelProperty(value = "输出格式说明")
    private String outputFormat;

    /**
     * 样例输入
     */
    @ExcelProperty(value = "样例输入")
    private String sampleInput;

    /**
     * 样例输出
     */
    @ExcelProperty(value = "样例输出")
    private String sampleOutput;

    /**
     * 提示信息
     */
    @ExcelProperty(value = "提示信息")
    private String hint;

    /**
     * 难度等级（1简单 2中等 3困难）
     */
    @ExcelProperty(value = "难度等级", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "1=简单,2=中等,3=困难")
    private Long difficulty;

    /**
     * 时间限制（毫秒）
     */
    @ExcelProperty(value = "时间限制", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "毫=秒")
    private Long timeLimit;

    /**
     * 内存限制（MB）
     */
    @ExcelProperty(value = "内存限制", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "M=B")
    private Long memoryLimit;

    /**
     * 提交总次数
     */
    @ExcelProperty(value = "提交总次数")
    private Long submitCount;

    /**
     * 通过总次数
     */
    @ExcelProperty(value = "通过总次数")
    private Long acceptCount;

    /**
     * 通过率（百分比）
     */
    @ExcelProperty(value = "通过率", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "百=分比")
    private Long acceptRate;

    /**
     * 题目类型（1系统题库 2个人题库）
     */
    @ExcelProperty(value = "题目类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "1=系统题库,2=个人题库")
    private String problemType;

    /**
     * 创建者ID（教师）
     */
    @ExcelProperty(value = "创建者ID", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "教=师")
    private Long creatorId;

    /**
     * 状态（0待审核 1已通过 2已拒绝）
     */
    @ExcelProperty(value = "状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=待审核,1=已通过,2=已拒绝")
    private String status;

    /**
     * 审核人ID
     */
    @ExcelProperty(value = "审核人ID")
    private Long auditUserId;

    /**
     * 审核意见
     */
    @ExcelProperty(value = "审核意见")
    private String auditReason;

    /**
     * 审核时间
     */
    @ExcelProperty(value = "审核时间")
    private Date auditTime;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;

    /**
     * 测试用例列表
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private List<TestCaseVo> testCases;

    /**
     * 知识点标签列表
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private List<String> knowledgeTags;

    /**
     * 当前用户状态（accepted已通过 attempted尝试中 null/未设置=未尝试）
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String userStatus;

}
