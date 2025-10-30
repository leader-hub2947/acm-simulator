package org.dromara.edu.judge.executor;

import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.async.ResultCallback;
import com.github.dockerjava.api.command.CreateContainerResponse;
import com.github.dockerjava.api.command.InspectContainerResponse;
import com.github.dockerjava.api.command.PullImageResultCallback;
import com.github.dockerjava.api.command.WaitContainerResultCallback;
import com.github.dockerjava.api.model.*;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import lombok.extern.slf4j.Slf4j;
import org.dromara.edu.judge.config.DockerJudgeConfig;
import org.dromara.edu.judge.dto.ExecuteResult;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Docker执行引擎
 *
 * @author Lion Li
 * @date 2025-10-29
 */
@Slf4j
@Component
public class DockerExecutor {

    private final DockerJudgeConfig config;
    private DockerClient dockerClient;
    private ExecutorService executorService;
    private Semaphore judgeSemaphore;

    public DockerExecutor(DockerJudgeConfig config) {
        this.config = config;
    }

    @PostConstruct
    public void init() {
        try {
            // 配置Docker客户端
            DockerClientConfig dockerConfig = DefaultDockerClientConfig.createDefaultConfigBuilder()
                .withDockerHost(config.getHost())
                .withDockerTlsVerify(config.getTlsVerify())
                .withDockerCertPath(config.getCertPath())
                .build();

            // 创建HTTP客户端
            DockerHttpClient httpClient = new ApacheDockerHttpClient.Builder()
                .dockerHost(dockerConfig.getDockerHost())
                .sslConfig(dockerConfig.getSSLConfig())
                .maxConnections(100)
                .connectionTimeout(Duration.ofSeconds(30))
                .responseTimeout(Duration.ofSeconds(120))
                .build();

            // 创建Docker客户端
            dockerClient = DockerClientImpl.getInstance(dockerConfig, httpClient);

            // 创建线程池
            executorService = new ThreadPoolExecutor(
                config.getMaxConcurrentJudge(),
                config.getMaxConcurrentJudge() * 2,
                60L,
                TimeUnit.SECONDS,
                new LinkedBlockingQueue<>(100),
                new ThreadFactory() {
                    private final AtomicLong counter = new AtomicLong(0);
                    @Override
                    public Thread newThread(Runnable r) {
                        return new Thread(r, "judge-executor-" + counter.incrementAndGet());
                    }
                }
            );

            // 创建信号量限制并发判题数
            judgeSemaphore = new Semaphore(config.getMaxConcurrentJudge());

            // 测试连接
            dockerClient.pingCmd().exec();
            log.info("Docker客户端初始化成功: {}", config.getHost());
        } catch (Exception e) {
            log.error("Docker客户端初始化失败", e);
            throw new RuntimeException("Docker客户端初始化失败: " + e.getMessage());
        }
    }

    @PreDestroy
    public void destroy() {
        if (executorService != null) {
            executorService.shutdown();
            try {
                if (!executorService.awaitTermination(60, TimeUnit.SECONDS)) {
                    executorService.shutdownNow();
                }
            } catch (InterruptedException e) {
                executorService.shutdownNow();
            }
        }
        
        if (dockerClient != null) {
            try {
                dockerClient.close();
            } catch (Exception e) {
                log.error("关闭Docker客户端失败", e);
            }
        }
    }

    /**
     * 执行代码
     *
     * @param image Docker镜像
     * @param workDir 工作目录
     * @param command 执行命令
     * @param timeLimit 时间限制(秒)
     * @param memoryLimit 内存限制(MB)
     * @return 执行结果
     */
    public ExecuteResult execute(String image, String workDir, String command, long timeLimit, long memoryLimit) {
        if (!judgeSemaphore.tryAcquire()) {
            return ExecuteResult.failure("判题队列已满,请稍后重试");
        }

        String containerId = null;
        long startTime = System.currentTimeMillis();

        try {
            // 创建容器
            // 注意：为了能够获取容器日志和统计信息，必须禁用autoRemove，改为手动清理
            HostConfig hostConfig = HostConfig.newHostConfig()
                .withBinds(new Bind(workDir, new Volume("/app")))
                .withMemory(memoryLimit * 1024 * 1024) // MB转字节
                .withMemorySwap(memoryLimit * 1024 * 1024) // 禁用swap
                .withCpuCount(config.getDefaultCpuLimit())
                .withAutoRemove(false) // 禁用自动删除，改为手动清理以确保能获取日志
                .withNetworkMode(config.getNetworkIsolation() ? "none" : "bridge");

            CreateContainerResponse container = dockerClient.createContainerCmd(image)
                .withHostConfig(hostConfig)
                .withWorkingDir("/app")
                .withCmd("/bin/sh", "-c", command)
                .withAttachStdout(true)
                .withAttachStderr(true)
                .exec();

            containerId = container.getId();

            // 启动容器
            dockerClient.startContainerCmd(containerId).exec();

            // 等待容器执行完成或超时
            Integer exitCode;
            exitCode = dockerClient.waitContainerCmd(containerId)
                .exec(new WaitContainerResultCallback())
                .awaitStatusCode(timeLimit + 1, TimeUnit.SECONDS);
            
            // 如果返回null表示超时
            if (exitCode == null) {
                long endTime = System.currentTimeMillis();
                long runTime = endTime - startTime;
                
                // 强制停止容器
                try {
                    dockerClient.stopContainerCmd(containerId).withTimeout(1).exec();
                } catch (Exception stopEx) {
                    log.warn("停止超时容器失败: {}", containerId, stopEx);
                }
                return ExecuteResult.timeout(runTime);
            }

            long endTime = System.currentTimeMillis();
            long runTime = endTime - startTime;

            // 获取输出
            ByteArrayOutputStream stdout = new ByteArrayOutputStream();
            ByteArrayOutputStream stderr = new ByteArrayOutputStream();

            dockerClient.logContainerCmd(containerId)
                .withStdOut(true)
                .withStdErr(true)
                .withFollowStream(false)
                .exec(new LogContainerResultCallback() {
                    @Override
                    public void onNext(Frame frame) {
                        try {
                            if (frame.getStreamType() == StreamType.STDOUT) {
                                stdout.write(frame.getPayload());
                            } else if (frame.getStreamType() == StreamType.STDERR) {
                                stderr.write(frame.getPayload());
                            }
                        } catch (Exception e) {
                            log.error("读取容器日志失败", e);
                        }
                    }
                })
                .awaitCompletion(5, TimeUnit.SECONDS);

            String output = stdout.toString(StandardCharsets.UTF_8);
            String errorOutput = stderr.toString(StandardCharsets.UTF_8);

            // 获取内存使用情况
            Long memoryUsage = getMemoryUsage(containerId);

            // 检查内存是否超限
            if (memoryUsage != null && memoryUsage > memoryLimit * 1024) {
                return ExecuteResult.memoryExceeded(memoryUsage);
            }

            // 检查退出码
            if (exitCode != null && exitCode != 0) {
                // 检查是否是超时导致的非0退出码
                if (exitCode == 124 || exitCode == 137) {
                    return ExecuteResult.timeout(runTime);
                }
                
                ExecuteResult errorResult = ExecuteResult.runtimeError(errorOutput, exitCode);
                errorResult.setRunTime(runTime);
                errorResult.setMemoryUsage(memoryUsage);
                return errorResult;
            }

            return ExecuteResult.success(output, runTime, memoryUsage != null ? memoryUsage : 0L);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ExecuteResult.failure("判题被中断");
        } catch (Exception e) {
            log.error("Docker执行失败", e);
            return ExecuteResult.failure("执行失败: " + e.getMessage());
        } finally {
            // 清理容器（手动删除）
            if (containerId != null) {
                try {
                    dockerClient.removeContainerCmd(containerId).withForce(true).exec();
                } catch (Exception e) {
                    log.warn("删除容器失败: {}", containerId, e);
                }
            }
            judgeSemaphore.release();
        }
    }

    /**
     * 获取容器内存使用情况
     */
    private Long getMemoryUsage(String containerId) {
        try {
            StatisticsCallback callback = new StatisticsCallback();
            dockerClient.statsCmd(containerId)
                .withNoStream(true)
                .exec(callback);
            
            // 等待回调完成
            callback.awaitCompletion(2, TimeUnit.SECONDS);
            
            Statistics stats = callback.getStatistics();
            if (stats != null && stats.getMemoryStats() != null) {
                Long usage = stats.getMemoryStats().getUsage();
                return usage != null ? usage / 1024 : null; // 转换为KB
            }
        } catch (Exception e) {
            log.warn("获取内存使用情况失败: {}", containerId, e);
        }
        return null;
    }

    /**
     * 拉取Docker镜像(如果本地不存在)
     */
    public void pullImageIfNotExists(String image) {
        try {
            // 检查镜像是否存在
            dockerClient.inspectImageCmd(image).exec();
            log.debug("Docker镜像已存在: {}", image);
        } catch (Exception e) {
            // 镜像不存在,拉取镜像
            log.info("开始拉取Docker镜像: {}", image);
            try {
                dockerClient.pullImageCmd(image)
                    .exec(new PullImageResultCallback())
                    .awaitCompletion(10, TimeUnit.MINUTES);
                log.info("Docker镜像拉取成功: {}", image);
            } catch (Exception ex) {
                log.error("拉取Docker镜像失败: {}", image, ex);
                throw new RuntimeException("拉取Docker镜像失败: " + image);
            }
        }
    }

    /**
     * 统计信息回调
     */
    private static class StatisticsCallback extends ResultCallback.Adapter<Statistics> {
        private Statistics statistics;

        @Override
        public void onNext(Statistics stats) {
            this.statistics = stats;
        }

        public Statistics getStatistics() {
            return statistics;
        }
    }

    /**
     * 日志容器结果回调
     */
    private static abstract class LogContainerResultCallback extends ResultCallback.Adapter<Frame> {
    }
}

