package org.dromara.edu.domain.vo;

import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

/**
 * 判题结果视图对象
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
public class JudgeResultVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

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
     * 每个测试用例的详细结果
     */
    private List<TestCaseResultVo> testCaseResults;

    /**
     * 测试用例结果
     */
    @Data
    public static class TestCaseResultVo implements Serializable {

        @Serial
        private static final long serialVersionUID = 1L;

        /**
         * 测试用例ID
         */
        private Long testCaseId;

        /**
         * 测试用例序号
         */
        private Integer caseIndex;

        /**
         * 状态（2通过 3错误 4超时 5内存超限 7运行错误）
         */
        private String status;

        /**
         * 运行时间（毫秒）
         */
        private Long runTime;

        /**
         * 运行内存（KB）
         */
        private Long runMemory;

        /**
         * 输入数据
         */
        private String inputData;

        /**
         * 期望输出
         */
        private String expectedOutput;

        /**
         * 实际输出
         */
        private String actualOutput;

        /**
         * 得分
         */
        private Integer score;

        /**
         * 错误信息
         */
        private String errorMessage;
    }
}

