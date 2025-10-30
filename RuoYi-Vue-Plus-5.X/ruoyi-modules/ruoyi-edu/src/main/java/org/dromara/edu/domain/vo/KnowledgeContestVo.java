package org.dromara.edu.domain.vo;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.dromara.edu.domain.KnowledgeContest;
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
 * 知识竞赛视图对象 tb_knowledge_contest
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = KnowledgeContest.class)
public class KnowledgeContestVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 竞赛ID
     */
    @ExcelProperty(value = "竞赛ID")
    private Long id;

    /**
     * 竞赛名称
     */
    @ExcelProperty(value = "竞赛名称")
    private String title;

    /**
     * 竞赛描述
     */
    @ExcelProperty(value = "竞赛描述")
    private String description;

    /**
     * 主办方
     */
    @ExcelProperty(value = "主办方")
    private String organizer;

    /**
     * 竞赛时间
     */
    @ExcelProperty(value = "竞赛时间")
    private Date contestTime;

    /**
     * 报名截止时间
     */
    @ExcelProperty(value = "报名截止时间")
    private Date registrationDeadline;

    /**
     * 外部报名链接
     */
    @ExcelProperty(value = "外部报名链接")
    private String externalLink;

    /**
     * 竞赛级别（校级/省级/国家级/国际级）
     */
    @ExcelProperty(value = "竞赛级别", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "校=级/省级/国家级/国际级")
    private String contestLevel;

    /**
     * 竞赛类别
     */
    @ExcelProperty(value = "竞赛类别")
    private String contestCategory;

    /**
     * 竞赛状态（0待审核 1已发布 2已拒绝 3已结束）
     */
    @ExcelProperty(value = "竞赛状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "0=待审核,1=已发布,2=已拒绝,3=已结束")
    private String contestStatus;

    /**
     * 提交人ID（教师）
     */
    @ExcelProperty(value = "提交人ID", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "教=师")
    private Long submitterId;

    /**
     * 审核人ID（管理员）
     */
    @ExcelProperty(value = "审核人ID", converter = ExcelDictConvert.class)
    @ExcelDictFormat(readConverterExp = "管=理员")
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
     * 报名人数统计
     */
    @ExcelProperty(value = "报名人数统计")
    private Long registrationCount;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;


}
