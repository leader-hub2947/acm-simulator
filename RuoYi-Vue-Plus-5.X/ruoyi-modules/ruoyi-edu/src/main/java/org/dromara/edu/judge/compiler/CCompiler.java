package org.dromara.edu.judge.compiler;

import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;
import org.springframework.stereotype.Component;

/**
 * C语言编译器
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
public class CCompiler extends AbstractLanguageCompiler {

    public CCompiler(DockerJudgeConfig config) {
        super(config);
    }

    @Override
    public String getLanguage() {
        return "c";
    }

    @Override
    public String getSourceFileName() {
        return "main.c";
    }

    @Override
    public String getDockerImage() {
        return config.getCImage();
    }

    @Override
    public boolean needsCompilation() {
        return true;
    }

    @Override
    public CompileResult compile(String workDir, String sourceCode) {
        try {
            // 写入源文件
            writeSourceFile(workDir, sourceCode);
            
            // C语言编译在Docker容器中进行
            return CompileResult.success("main");
        } catch (Exception e) {
            log.error("C语言编译准备失败", e);
            return CompileResult.failure("编译准备失败: " + e.getMessage());
        }
    }

    @Override
    public String getRunCommand(String workDir, String inputFile) {
        // 编译并运行
        return String.format(
            "cd /app && gcc -O2 -std=c11 -o main main.c -lm && timeout %ds ./main < %s",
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

        // 检查是否包含main函数
        if (!code.contains("int main") && !code.contains("void main")) {
            return CompileResult.failure("C语言代码必须包含 main 函数");
        }

        // 检查是否包含头文件
        if (!code.contains("#include")) {
            return CompileResult.failure("建议包含必要的头文件 (如 #include <stdio.h>)");
        }

        return CompileResult.success();
    }
}

