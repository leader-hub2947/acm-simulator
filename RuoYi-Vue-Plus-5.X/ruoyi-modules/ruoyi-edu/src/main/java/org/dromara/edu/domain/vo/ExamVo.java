package org.dromara.edu.domain.vo;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.edu.domain.Exam;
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
 * 考试视图对象 tb_exam
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = Exam.class)
public class ExamVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 考试ID
     */
    @ExcelProperty(value = "考试ID")
    private Long id;

    /**
     * 考试标题
     */
    @ExcelProperty(value = "考试标题")
    private String title;

    /**
     * 考试说明
     */
    @ExcelProperty(value = "考试说明")
    private String description;

    /**
     * 考试类型（1练习 2考试 3竞赛）
     */
    @ExcelProperty(value = "考试类型", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "1=练习,2=考试,3=竞赛")
    private String examType;

    /**
     * 开始时间
     */
    @ExcelProperty(value = "开始时间")
    private Date startTime;

    /**
     * 结束时间
     */
    @ExcelProperty(value = "结束时间")
    private Date endTime;

    /**
     * 考试时长（分钟）
     */
    @ExcelProperty(value = "考试时长", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "分=钟")
    private Long duration;

    /**
     * 总分
     */
    @ExcelProperty(value = "总分")
    private Long totalScore;

    /**
     * 及格分数
     */
    @ExcelProperty(value = "及格分数")
    private Long passScore;

    /**
     * 考试状态（0未开始 1进行中 2已结束）
     */
    @ExcelProperty(value = "考试状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=未开始,1=进行中,2=已结束")
    private String examStatus;

    /**
     * 是否公开（0否 1是）
     */
    @ExcelProperty(value = "是否公开", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=否,1=是")
    private String isPublic;

    /**
     * 允许查看答案（0否 1是）
     */
    @ExcelProperty(value = "允许查看答案", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=否,1=是")
    private String allowViewAnswer;

    /**
     * 创建者ID（教师）
     */
    @ExcelProperty(value = "创建者ID", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "教=师")
    private Long creatorId;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;


}
