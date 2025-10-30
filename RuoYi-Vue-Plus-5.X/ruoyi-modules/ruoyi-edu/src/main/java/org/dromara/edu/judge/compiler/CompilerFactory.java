package org.dromara.edu.judge.compiler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 编译器工厂
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CompilerFactory {

    private final List<LanguageCompiler> compilers;
    private final Map<String, LanguageCompiler> compilerMap = new HashMap<>();

    /**
     * 初始化编译器映射
     */
    public void init() {
        for (LanguageCompiler compiler : compilers) {
            compilerMap.put(compiler.getLanguage().toLowerCase(), compiler);
        }
        log.info("编译器工厂初始化完成,支持的语言: {}", compilerMap.keySet());
    }

    /**
     * 根据语言获取编译器
     *
     * @param language 语言名称
     * @return 编译器
     */
    public LanguageCompiler getCompiler(String language) {
        if (compilerMap.isEmpty()) {
            init();
        }
        
        LanguageCompiler compiler = compilerMap.get(language.toLowerCase());
        if (compiler == null) {
            throw new IllegalArgumentException("不支持的编程语言: " + language);
        }
        return compiler;
    }

    /**
     * 检查是否支持该语言
     *
     * @param language 语言名称
     * @return 是否支持
     */
    public boolean isSupported(String language) {
        if (compilerMap.isEmpty()) {
            init();
        }
        return compilerMap.containsKey(language.toLowerCase());
    }
}

