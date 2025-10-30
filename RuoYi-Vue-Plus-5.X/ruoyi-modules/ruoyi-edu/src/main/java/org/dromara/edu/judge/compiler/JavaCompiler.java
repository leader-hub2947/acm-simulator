package org.dromara.edu.judge.compiler;

import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.CompileResult;
import org.springframework.stereotype.Component;

/**
 * Java编译器
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
public class JavaCompiler extends AbstractLanguageCompiler {

    public JavaCompiler(DockerJudgeConfig config) {
        super(config);
    }

    @Override
    public String getLanguage() {
        return "java";
    }

    @Override
    public String getSourceFileName() {
        return "Main.java";
    }

    @Override
    public String getDockerImage() {
        return config.getJavaImage();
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
            
            // Java编译在Docker容器中进行,这里只是准备工作
            // 实际编译由DockerExecutor执行
            return CompileResult.success();
        } catch (Exception e) {
            log.error("Java编译准备失败", e);
            return CompileResult.failure("编译准备失败: " + e.getMessage());
        }
    }

    @Override
    public String getRunCommand(String workDir, String inputFile) {
        // 编译并运行
        return String.format(
            "cd /app && javac Main.java && timeout %ds java Main < %s",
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

        // 检查是否包含public class
        if (!code.contains("public") || !code.contains("class")) {
            return CompileResult.failure("Java代码必须包含 public class");
        }

        // 检查类名是否为Main
        if (!code.contains("class Main")) {
            return CompileResult.failure("Java类名必须为 Main");
        }

        // 检查是否包含main方法
        if (!code.contains("public static void main")) {
            return CompileResult.failure("Java代码必须包含 public static void main 方法");
        }

        return CompileResult.success();
    }
}

