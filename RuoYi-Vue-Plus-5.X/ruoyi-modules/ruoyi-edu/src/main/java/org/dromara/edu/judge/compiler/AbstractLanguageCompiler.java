package org.dromara.edu.judge.compiler;

import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

/**
 * 语言编译器抽象类
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
public abstract class AbstractLanguageCompiler implements LanguageCompiler {

    protected final DockerJudgeConfig config;

    protected AbstractLanguageCompiler(DockerJudgeConfig config) {
        this.config = config;
    }

    /**
     * 写入源代码文件
     *
     * @param workDir 工作目录
     * @param sourceCode 源代码
     * @return 源文件路径
     */
    protected String writeSourceFile(String workDir, String sourceCode) {
        try {
            String filePath = workDir + "/" + getSourceFileName();
            Files.write(Paths.get(filePath), sourceCode.getBytes(StandardCharsets.UTF_8));
            return filePath;
        } catch (IOException e) {
            log.error("写入源代码文件失败", e);
            throw new RuntimeException("写入源代码文件失败: " + e.getMessage());
        }
    }

    @Override
    public CompileResult validateSyntax(String code) {
        // 默认实现：基本语法检查
        if (code == null || code.trim().isEmpty()) {
            return CompileResult.failure("代码不能为空");
        }
        return CompileResult.success();
    }
}

