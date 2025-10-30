package org.dromara.edu.judge.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 执行结果
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExecuteResult {

    /**
     * 是否成功
     */
    private Boolean success;

    /**
     * 退出码
     */
    private Integer exitCode;

    /**
     * 标准输出
     */
    private String output;

    /**
     * 错误输出
     */
    private String errorOutput;

    /**
     * 是否超时
     */
    private Boolean timeout;

    /**
     * 是否内存超限
     */
    private Boolean memoryExceeded;

    /**
     * 运行时间 (毫秒)
     */
    private Long runTime;

    /**
     * 内存使用 (KB)
     */
    private Long memoryUsage;

    /**
     * 错误信息
     */
    private String errorMessage;

    public static ExecuteResult success(String output, Long runTime, Long memoryUsage) {
        return ExecuteResult.builder()
            .success(true)
            .exitCode(0)
            .output(output)
            .timeout(false)
            .memoryExceeded(false)
            .runTime(runTime != null ? runTime : 0L)
            .memoryUsage(memoryUsage != null ? memoryUsage : 0L)
            .build();
    }

    public static ExecuteResult timeout(Long runTime) {
        return ExecuteResult.builder()
            .success(false)
            .timeout(true)
            .memoryExceeded(false)
            .runTime(runTime != null ? runTime : 0L)
            .memoryUsage(0L)
            .errorMessage("运行超时")
            .exitCode(-1)
            .build();
    }

    public static ExecuteResult memoryExceeded(Long memoryUsage) {
        return ExecuteResult.builder()
            .success(false)
            .timeout(false)
            .memoryExceeded(true)
            .memoryUsage(memoryUsage != null ? memoryUsage : 0L)
            .runTime(0L)
            .errorMessage("内存超限")
            .exitCode(-1)
            .build();
    }

    public static ExecuteResult runtimeError(String errorOutput, Integer exitCode) {
        return ExecuteResult.builder()
            .success(false)
            .timeout(false)
            .memoryExceeded(false)
            .exitCode(exitCode != null ? exitCode : -1)
            .errorOutput(errorOutput)
            .runTime(0L)
            .memoryUsage(0L)
            .errorMessage("运行错误: " + (errorOutput != null ? errorOutput : "未知错误"))
            .build();
    }

    public static ExecuteResult failure(String errorMessage) {
        return ExecuteResult.builder()
            .success(false)
            .timeout(false)
            .memoryExceeded(false)
            .runTime(0L)
            .memoryUsage(0L)
            .exitCode(-1)
            .errorMessage(errorMessage != null ? errorMessage : "未知错误")
            .build();
    }
}

