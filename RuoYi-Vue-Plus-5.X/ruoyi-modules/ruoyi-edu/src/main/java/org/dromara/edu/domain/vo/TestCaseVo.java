package org.dromara.edu.domain.vo;

import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import org.dromara.common.excel.annotation.ExcelDictFormat;
import org.dromara.common.excel.convert.ExcelDictConvert;
import org.dromara.edu.domain.TestCase;

import java.io.Serial;
import java.io.Serializable;

/**
 * 测试用例视图对象 tb_test_case
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@ExcelIgnoreUnannotated
@AutoMapper(target = TestCase.class)
public class TestCaseVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 测试用例ID
     */
    @ExcelProperty(value = "测试用例ID")
    private Long id;

    /**
     * 题目ID
     */
    @ExcelProperty(value = "题目ID")
    private Long problemId;

    /**
     * 输入数据
     */
    @ExcelProperty(value = "输入数据")
    private String inputData;

    /**
     * 预期输出数据
     */
    @ExcelProperty(value = "预期输出数据")
    private String outputData;

    /**
     * 是否为样例（0否 1是）
     */
    @ExcelProperty(value = "是否为样例", converter = ExcelDictConvert.class)
    @ExcelDictFormat(dictType = "sys_yes_no")
    private String isSample;

    /**
     * 测试用例分值
     */
    @ExcelProperty(value = "测试用例分值")
    private Integer score;

    /**
     * 排序顺序
     */
    @ExcelProperty(value = "排序顺序")
    private Integer sortOrder;

}

