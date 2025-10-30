package org.dromara.edu.judge.util;

import lombok.extern.slf4j.Slf4j;

/**
 * 输出比较器
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
public class OutputComparator {

    /**
     * 比较输出(忽略行尾空格和多余空行)
     *
     * @param expected 期望输出
     * @param actual 实际输出
     * @return 是否匹配
     */
    public static boolean compare(String expected, String actual) {
        if (expected == null || actual == null) {
            return expected == actual;
        }

        // 标准化输出
        String normalizedExpected = normalize(expected);
        String normalizedActual = normalize(actual);

        return normalizedExpected.equals(normalizedActual);
    }

    /**
     * 严格比较(逐字符比较)
     *
     * @param expected 期望输出
     * @param actual 实际输出
     * @return 是否匹配
     */
    public static boolean strictCompare(String expected, String actual) {
        if (expected == null || actual == null) {
            return expected == actual;
        }
        return expected.equals(actual);
    }

    /**
     * 忽略大小写比较
     *
     * @param expected 期望输出
     * @param actual 实际输出
     * @return 是否匹配
     */
    public static boolean compareIgnoreCase(String expected, String actual) {
        if (expected == null || actual == null) {
            return expected == actual;
        }

        String normalizedExpected = normalize(expected).toLowerCase();
        String normalizedActual = normalize(actual).toLowerCase();

        return normalizedExpected.equals(normalizedActual);
    }

    /**
     * 标准化输出
     * 1. 去除每行末尾的空格
     * 2. 统一换行符为\n
     * 3. 去除文件末尾的空行
     * 4. 将多个连续空格替换为单个空格
     */
    private static String normalize(String output) {
        if (output == null) {
            return "";
        }

        // 统一换行符
        String normalized = output.replace("\r\n", "\n").replace("\r", "\n");

        // 分行处理
        String[] lines = normalized.split("\n");
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < lines.length; i++) {
            String line = lines[i];
            
            // 去除行尾空格
            line = line.replaceAll("\\s+$", "");
            
            // 将多个连续空格替换为单个空格
            line = line.replaceAll("\\s+", " ");
            
            // 去除行首空格(可选,根据需求)
            // line = line.trim();
            
            result.append(line);
            
            // 非最后一行添加换行符
            if (i < lines.length - 1) {
                result.append("\n");
            }
        }

        // 去除末尾的多余换行
        String finalResult = result.toString();
        while (finalResult.endsWith("\n\n")) {
            finalResult = finalResult.substring(0, finalResult.length() - 1);
        }

        return finalResult.trim();
    }

    /**
     * 计算相似度(用于调试)
     *
     * @param expected 期望输出
     * @param actual 实际输出
     * @return 相似度 0-1
     */
    public static double similarity(String expected, String actual) {
        if (expected == null || actual == null) {
            return expected == actual ? 1.0 : 0.0;
        }

        int maxLength = Math.max(expected.length(), actual.length());
        if (maxLength == 0) {
            return 1.0;
        }

        int distance = levenshteinDistance(expected, actual);
        return 1.0 - (double) distance / maxLength;
    }

    /**
     * 计算编辑距离
     */
    private static int levenshteinDistance(String s1, String s2) {
        int len1 = s1.length();
        int len2 = s2.length();

        int[][] dp = new int[len1 + 1][len2 + 1];

        for (int i = 0; i <= len1; i++) {
            dp[i][0] = i;
        }
        for (int j = 0; j <= len2; j++) {
            dp[0][j] = j;
        }

        for (int i = 1; i <= len1; i++) {
            for (int j = 1; j <= len2; j++) {
                int cost = s1.charAt(i - 1) == s2.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(
                    Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                    dp[i - 1][j - 1] + cost
                );
            }
        }

        return dp[len1][len2];
    }
}

