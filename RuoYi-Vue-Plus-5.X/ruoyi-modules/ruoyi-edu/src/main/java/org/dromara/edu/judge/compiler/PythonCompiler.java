package org.dromara.edu.judge.compiler;

import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;
import org.springframework.stereotype.Component;

/**
 * Python编译器(解释型语言,无需编译)
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
public class PythonCompiler extends AbstractLanguageCompiler {

    public PythonCompiler(DockerJudgeConfig config) {
        super(config);
    }

    @Override
    public String getLanguage() {
        return "python";
    }

    @Override
    public String getSourceFileName() {
        return "main.py";
    }

    @Override
    public String getDockerImage() {
        return config.getPythonImage();
    }

    @Override
    public boolean needsCompilation() {
        return false;
    }

    @Override
    public CompileResult compile(String workDir, String sourceCode) {
        try {
            // 写入源文件
            writeSourceFile(workDir, sourceCode);
            
            // Python无需编译
            return CompileResult.success();
        } catch (Exception e) {
            log.error("Python文件准备失败", e);
            return CompileResult.failure("文件准备失败: " + e.getMessage());
        }
    }

    @Override
    public String getRunCommand(String workDir, String inputFile) {
        return String.format(
            "cd /app && timeout %ds python3 main.py < %s",
            config.getDefaultTimeout(),
            inputFile
        );
    }

    @Override
    public CompileResult validateSyntax(String code) {
        CompileResult baseResult = super.validateSyntax(code);
        if (!baseResult.getSuccess()) {
            return baseResult;
        }

        // 简单的Python语法检查
        // 检查是否有基本的缩进结构
        String[] lines = code.split("\n");
        for (String line : lines) {
            String trimmed = line.trim();
            // 检查是否有tab和空格混用
            if (line.startsWith("\t") && line.contains("    ")) {
                return CompileResult.failure("不要混用Tab和空格进行缩进");
            }
        }

        return CompileResult.success();
    }
}

