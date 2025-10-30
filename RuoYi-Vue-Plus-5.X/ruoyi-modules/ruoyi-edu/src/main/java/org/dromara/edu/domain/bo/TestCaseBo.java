package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.TestCase;

/**
 * 测试用例业务对象 tb_test_case
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = TestCase.class, reverseConvertGenerate = false)
public class TestCaseBo extends BaseEntity {

    /**
     * 测试用例ID
     */
    @NotNull(message = "测试用例ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 题目ID
     */
    @NotNull(message = "题目ID不能为空", groups = { AddGroup.class, EditGroup.class })
    private Long problemId;

    /**
     * 输入数据
     */
    @NotBlank(message = "输入数据不能为空", groups = { AddGroup.class, EditGroup.class })
    private String inputData;

    /**
     * 预期输出数据
     */
    @NotBlank(message = "输出数据不能为空", groups = { AddGroup.class, EditGroup.class })
    private String outputData;

    /**
     * 是否为样例（0否 1是）
     */
    private String isSample;

    /**
     * 测试用例分值
     */
    private Integer score;

    /**
     * 排序顺序
     */
    private Integer sortOrder;

}

