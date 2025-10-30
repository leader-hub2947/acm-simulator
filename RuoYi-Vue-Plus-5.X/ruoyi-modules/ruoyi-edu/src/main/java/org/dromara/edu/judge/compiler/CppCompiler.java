package org.dromara.edu.judge.compiler;

import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;
import org.springframework.stereotype.Component;

/**
 * C++编译器
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
public class CppCompiler extends AbstractLanguageCompiler {

    public CppCompiler(DockerJudgeConfig config) {
        super(config);
    }

    @Override
    public String getLanguage() {
        return "cpp";
    }

    @Override
    public String getSourceFileName() {
        return "main.cpp";
    }

    @Override
    public String getDockerImage() {
        return config.getCppImage();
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
            
            // C++编译在Docker容器中进行
            return CompileResult.success("main");
        } catch (Exception e) {
            log.error("C++编译准备失败", e);
            return CompileResult.failure("编译准备失败: " + e.getMessage());
        }
    }

    @Override
    public String getRunCommand(String workDir, String inputFile) {
        // 编译并运行
        return String.format(
            "cd /app && g++ -O2 -std=c++17 -o main main.cpp && timeout %ds ./main < %s",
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
            return CompileResult.failure("C++代码必须包含 main 函数");
        }

        // 检查基本的括号配对
        int braceCount = 0;
        for (char c : code.toCharArray()) {
            if (c == '{') braceCount++;
            if (c == '}') braceCount--;
            if (braceCount < 0) {
                return CompileResult.failure("括号不匹配");
            }
        }
        if (braceCount != 0) {
            return CompileResult.failure("括号不匹配");
        }

        return CompileResult.success();
    }
}

