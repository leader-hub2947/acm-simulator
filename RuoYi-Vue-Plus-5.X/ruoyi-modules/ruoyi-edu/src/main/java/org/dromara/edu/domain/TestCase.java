package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.mybatis.core.domain.BaseEntity;

import java.io.Serial;

/**
 * 测试用例对象 tb_test_case
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_test_case")
public class TestCase extends BaseEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 测试用例ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 题目ID
     */
    private Long problemId;

    /**
     * 输入数据
     */
    private String inputData;

    /**
     * 预期输出数据
     */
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

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

}

