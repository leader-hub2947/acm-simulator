package org.dromara.edu.judge.compiler;

import org.dromara.edu.judge.dto.CompileResult;

/**
 * 语言编译器接口
 *
 * @author Lion Li
 * @date 2025-10-29
 */
public interface LanguageCompiler {

    /**
     * 获取语言名称
     *
     * @return 语言名称
     */
    String getLanguage();

    /**
     * 获取源代码文件名
     *
     * @return 文件名
     */
    String getSourceFileName();

    /**
     * 获取Docker镜像名称
     *
     * @return 镜像名称
     */
    String getDockerImage();

    /**
     * 是否需要编译
     *
     * @return true需要编译,false不需要
     */
    boolean needsCompilation();

    /**
     * 编译代码
     *
     * @param workDir 工作目录
     * @param sourceCode 源代码
     * @return 编译结果
     */
    CompileResult compile(String workDir, String sourceCode);

    /**
     * 获取运行命令
     *
     * @param workDir 工作目录
     * @param inputFile 输入文件路径
     * @return 运行命令
     */
    String getRunCommand(String workDir, String inputFile);

    /**
     * 代码语法验证
     *
     * @param code 源代码
     * @return 验证结果
     */
    CompileResult validateSyntax(String code);
}

