package org.dromara.edu.judge.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 编译结果
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompileResult {

    /**
     * 是否成功
     */
    private Boolean success;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 编译输出
     */
    private String output;

    /**
     * 编译时间 (毫秒)
     */
    private Long compileTime;

    /**
     * 可执行文件路径 (如果适用)
     */
    private String executablePath;

    public static CompileResult success() {
        return CompileResult.builder()
            .success(true)
            .build();
    }

    public static CompileResult success(String executablePath) {
        return CompileResult.builder()
            .success(true)
            .executablePath(executablePath)
            .build();
    }

    public static CompileResult failure(String errorMessage) {
        return CompileResult.builder()
            .success(false)
            .errorMessage(errorMessage)
            .build();
    }
}

