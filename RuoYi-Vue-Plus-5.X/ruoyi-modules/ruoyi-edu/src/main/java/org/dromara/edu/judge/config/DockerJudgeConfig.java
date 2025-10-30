package org.dromara.edu.judge.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Docker判题引擎配置
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Data
@Configuration
@ConfigurationProperties(prefix = "judge.docker")
public class DockerJudgeConfig {

    /**
     * Docker服务器地址 (unix:///var/run/docker.sock 或 tcp://localhost:2375)
     */
    private String host = "unix:///var/run/docker.sock";

    /**
     * TLS验证 (默认关闭)
     */
    private Boolean tlsVerify = false;

    /**
     * 证书路径 (TLS开启时)
     */
    private String certPath;

    /**
     * 默认超时时间 (秒)
     */
    private Integer defaultTimeout = 10;

    /**
     * 默认内存限制 (MB)
     */
    private Long defaultMemoryLimit = 256L;

    /**
     * 默认CPU限制 (核心数)
     */
    private Long defaultCpuLimit = 1L;

    /**
     * 工作目录根路径
     */
    private String workDir = System.getProperty("java.io.tmpdir") + "/judge";

    /**
     * 是否启用网络隔离
     */
    private Boolean networkIsolation = true;

    /**
     * 容器自动清理
     */
    private Boolean autoRemove = true;

    /**
     * Java镜像
     */
    private String javaImage = "openjdk:17-slim";

    /**
     * Python镜像
     */
    private String pythonImage = "python:3.11-slim";

    /**
     * C++镜像
     */
    private String cppImage = "gcc:13";

    /**
     * C镜像
     */
    private String cImage = "gcc:13";

    /**
     * 并发判题数量限制
     */
    private Integer maxConcurrentJudge = 10;
}

