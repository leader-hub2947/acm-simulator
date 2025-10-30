# 判题引擎快速开始

## 5分钟快速部署

### 步骤1: 安装Docker (Linux)

```bash
# 一键安装Docker
curl -fsSL https://get.docker.com | bash -s docker --mirror Aliyun

# 启动Docker服务
sudo systemctl start docker
sudo systemctl enable docker

# 添加当前用户到docker组(可选)
sudo usermod -aG docker $USER
newgrp docker
```

### 步骤2: 拉取Docker镜像

```bash
# 拉取所有必需镜像(约5-10分钟)
docker pull openjdk:17-slim &
docker pull python:3.11-slim &
docker pull gcc:13 &
wait

# 验证镜像
docker images | grep -E "openjdk|python|gcc"
```

### 步骤3: 配置应用

编辑 `ruoyi-admin/src/main/resources/application.yml`:

```yaml
spring:
  profiles:
    active: dev
    include:
      - judge  # 添加这一行

# 其他配置...
```

创建 `application-judge.yml` (已包含在项目中):

```yaml
judge:
  docker:
    host: unix:///var/run/docker.sock
    default-timeout: 10
    default-memory-limit: 256
    max-concurrent-judge: 10
```

### 步骤4: 启动项目

```bash
# 进入项目根目录
cd RuoYi-Vue-Plus-5.X

# 编译打包
mvn clean package -DskipTests

# 启动服务
cd ruoyi-admin/target
java -jar ruoyi-admin.jar
```

### 步骤5: 测试判题

1. 登录系统: `http://localhost:8080`
2. 进入 **OJ系统 > 练习中心**
3. 选择一道题目
4. 提交代码:

```java
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
    }
}
```

5. 查看判题结果

## Windows用户快速开始

### 1. 安装Docker Desktop
- 下载: [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop)
- 安装并启动

### 2. 启用TCP端口(重要!)
Docker Desktop > Settings > General > 
勾选 `Expose daemon on tcp://localhost:2375 without TLS`

### 3. 修改配置
```yaml
judge:
  docker:
    host: tcp://localhost:2375  # Windows使用TCP连接
```

### 4. 其他步骤同Linux

## Mac用户快速开始

### 1. 安装Docker Desktop
```bash
brew install --cask docker
```

### 2. 配置同Windows
```yaml
judge:
  docker:
    host: tcp://localhost:2375
```

## 验证安装

### 测试Docker连接
```bash
docker ps
# 应该能看到容器列表(可能为空)

docker version
# 应该显示Docker版本信息
```

### 测试判题功能
```bash
# 1. 查看日志
tail -f logs/sys-info.log | grep "判题"

# 2. 提交测试代码
curl -X POST http://localhost:8080/edu/practice/submit \
  -H "Content-Type: application/json" \
  -d '{
    "problemId": 1,
    "language": "java",
    "code": "public class Main { public static void main(String[] args) { System.out.println(1+1); } }"
  }'

# 3. 查看结果
# 返回提交ID后,访问:
# http://localhost:8080/edu/practice/submission/{提交ID}
```

## 常见错误处理

### 错误1: Cannot connect to Docker daemon
```bash
# 解决方案1: 启动Docker
sudo systemctl start docker

# 解决方案2: 检查权限
sudo chmod 666 /var/run/docker.sock

# 解决方案3: 加入docker组
sudo usermod -aG docker $USER
```

### 错误2: Image not found
```bash
# 重新拉取镜像
docker pull openjdk:17-slim
docker pull python:3.11-slim
docker pull gcc:13
```

### 错误3: 判题超时
```bash
# 检查Docker状态
docker stats

# 检查系统资源
free -h
top

# 调整配置
# 增加超时时间或降低并发数
```

## 性能测试

### 单次判题测试
```bash
time curl -X POST http://localhost:8080/edu/practice/submit \
  -H "Content-Type: application/json" \
  -d @test_submission.json
```

### 并发测试
```bash
# 安装ab工具
sudo apt-get install apache2-utils

# 并发10个请求
ab -n 10 -c 10 -p test_submission.json \
  -T "application/json" \
  http://localhost:8080/edu/practice/submit
```

## 下一步

- 阅读 [完整文档](JUDGE_ENGINE_README.md)
- 查看 [API文档](JUDGE_API.md)
- 了解 [技术实现](JUDGE_ENGINE_SUMMARY.md)

## 需要帮助?

如遇到问题,请查看:
1. 系统日志: `logs/sys-info.log`
2. Docker日志: `docker logs [container_id]`
3. 项目Issue: [提交问题]

---

🎉 **恭喜!判题引擎已就绪!**

