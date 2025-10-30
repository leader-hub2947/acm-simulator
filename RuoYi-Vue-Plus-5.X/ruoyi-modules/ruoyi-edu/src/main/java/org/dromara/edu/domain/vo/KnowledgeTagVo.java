package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import org.dromara.edu.domain.KnowledgeTag;

import java.io.Serial;
import java.io.Serializable;

/**
 * 知识点标签视图对象 tb_knowledge_tag
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = KnowledgeTag.class)
public class KnowledgeTagVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 知识点ID
     */
    @ExcelProperty(value = "知识点ID")
    private Long id;

    /**
     * 知识点名称
     */
    @ExcelProperty(value = "知识点名称")
    private String tagName;

    /**
     * 知识点分类
     */
    @ExcelProperty(value = "知识点分类")
    private String tagCategory;

    /**
     * 标签颜色
     */
    @ExcelProperty(value = "标签颜色")
    private String tagColor;

    /**
     * 知识点描述
     */
    @ExcelProperty(value = "知识点描述")
    private String description;

    /**
     * 排序顺序
     */
    @ExcelProperty(value = "排序顺序")
    private Integer sortOrder;

    /**
     * 关联题目数量
     */
    @ExcelProperty(value = "关联题目数量")
    private Integer problemCount;

    /**
     * 状态（0正常 1停用）
     */
    @ExcelProperty(value = "状态", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "sys_normal_disable")
    private String status;

    /**
     * 备注
     */
    @ExcelProperty(value = "备注")
    private String remark;

}

