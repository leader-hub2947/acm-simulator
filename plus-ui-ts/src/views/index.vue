<template>
  <div class="dashboard-container">
    <!-- 欢迎区域 -->
    <el-row :gutter="20" class="welcome-section">
      <el-col :span="24">
        <el-card shadow="hover" class="welcome-card">
          <div class="welcome-content">
            <div class="welcome-text">
              <h2>欢迎回来，{{ userInfo.nickName || userInfo.userName }}！</h2>
              <p class="welcome-desc">{{ getGreeting() }}，开始今天的学习之旅吧</p>
            </div>
            <div class="welcome-time">
              <el-icon :size="20"><Clock /></el-icon>
              <span>{{ currentTime }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-section">
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover" class="stat-card stat-card-primary">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon :size="40"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalProblems || 0 }}</div>
              <div class="stat-label">题库总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover" class="stat-card stat-card-success">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon :size="40"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.solvedProblems || 0 }}</div>
              <div class="stat-label">已解决题目</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover" class="stat-card stat-card-warning">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon :size="40"><Edit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalSubmissions || 0 }}</div>
              <div class="stat-label">总提交次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover" class="stat-card stat-card-info">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon :size="40"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.acceptRate || 0 }}%</div>
              <div class="stat-label">通过率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-row :gutter="20" class="quick-access-section">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷入口</span>
            </div>
          </template>
          <el-row :gutter="16">
            <el-col :xs="12" :sm="8" :md="6" :lg="4" :xl="4" v-for="item in quickAccessList" :key="item.path">
              <div class="quick-item" @click="handleQuickAccess(item.path)">
                <div class="quick-icon" :style="{ background: item.color }">
                  <el-icon :size="28"><component :is="item.icon" /></el-icon>
                </div>
                <div class="quick-label">{{ item.label }}</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近活动 -->
    <el-row :gutter="20" class="activity-section">
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <el-card shadow="hover" class="activity-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">学习进度</span>
            </div>
          </template>
          <div class="progress-item">
            <div class="progress-label">
              <span>题目完成度</span>
              <span class="progress-value">{{ statistics.solvedProblems }}/{{ statistics.totalProblems }}</span>
            </div>
            <el-progress 
              :percentage="calculatePercentage(statistics.solvedProblems, statistics.totalProblems)" 
              :color="progressColors"
            />
          </div>
          <div class="progress-item">
            <div class="progress-label">
              <span>提交通过率</span>
              <span class="progress-value">{{ statistics.acceptRate }}%</span>
            </div>
            <el-progress 
              :percentage="statistics.acceptRate || 0" 
              :color="progressColors"
            />
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <el-card shadow="hover" class="activity-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">系统公告</span>
            </div>
          </template>
          <el-empty v-if="!notices.length" description="暂无公告" :image-size="100" />
          <div v-else class="notice-list">
            <div class="notice-item" v-for="notice in notices" :key="notice.noticeId">
              <el-icon class="notice-icon"><Bell /></el-icon>
              <span class="notice-title">{{ notice.noticeTitle }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts" name="Index">
import { getUserStatistics } from '@/api/oj/statistics';
import { UserStatisticsVO } from '@/api/oj/statistics/types';
import { useUserStore } from '@/store/modules/user';
import { Clock, Document, CircleCheck, Edit, TrendCharts, Bell } from '@element-plus/icons-vue';

const userStore = useUserStore();
const router = useRouter();

const userInfo = computed(() => userStore.userInfo);
const currentTime = ref('');
const statistics = ref<UserStatisticsVO>({
  totalProblems: 0,
  solvedProblems: 0,
  attemptedProblems: 0,
  totalSubmissions: 0,
  acceptedSubmissions: 0,
  acceptRate: 0
});
const notices = ref<any[]>([]);

// 快捷入口配置
const quickAccessList = [
  { label: '在线练习', path: '/student/problem', icon: 'Edit', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { label: '综合测评', path: '/student/assessment', icon: 'TrendCharts', color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }
];

// 进度条颜色
const progressColors = [
  { color: '#f56c6c', percentage: 30 },
  { color: '#e6a23c', percentage: 60 },
  { color: '#5cb87a', percentage: 80 },
  { color: '#1989fa', percentage: 100 }
];

// 获取问候语
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了';
  if (hour < 9) return '早上好';
  if (hour < 12) return '上午好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  if (hour < 22) return '晚上好';
  return '夜深了';
};

// 更新时间
const updateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

// 计算百分比
const calculatePercentage = (current: number, total: number) => {
  if (!total) return 0;
  return Math.round((current / total) * 100);
};

// 快捷入口点击
const handleQuickAccess = (path: string) => {
  router.push(path);
};

// 加载统计数据
const loadStatistics = async () => {
  try {
    // 确保用户已登录且有权限
    if (!userInfo.value || !userInfo.value.userId) {
      console.log('用户信息未加载，跳过统计数据加载');
      return;
    }
    const { data } = await getUserStatistics();
    if (data) {
      statistics.value = data;
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
    // 静默失败，不影响页面显示
  }
};

// 监听用户信息变化，加载统计数据
watch(
  () => userInfo.value?.userId,
  (newUserId) => {
    if (newUserId) {
      loadStatistics();
      console.log('用户信息已加载，userId:', newUserId);
    }
  },
  { immediate: true }
);

onMounted(() => {
  updateTime();
  setInterval(updateTime, 1000);
});
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
  background: #f0f2f5;
  min-height: calc(100vh - 84px);
}

.welcome-section {
  margin-bottom: 20px;
}

.welcome-card {
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  
  :deep(.el-card__body) {
    padding: 30px;
  }
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h2 {
    margin: 0 0 10px 0;
    font-size: 28px;
    font-weight: 500;
  }
  
  .welcome-desc {
    margin: 0;
    font-size: 16px;
    opacity: 0.9;
  }
  
  .welcome-time {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    opacity: 0.9;
  }
}

.stats-section {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.3s;
  
  &:hover {
    transform: translateY(-5px);
  }
  
  :deep(.el-card__body) {
    padding: 20px;
  }
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 70px;
  border-radius: 12px;
  color: #fff;
}

.stat-card-primary .stat-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card-success .stat-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-card-warning .stat-icon {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-card-info .stat-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.quick-access-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 8px;
  
  &:hover {
    background: #f5f7fa;
    transform: translateY(-3px);
  }
}

.quick-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  margin-bottom: 10px;
}

.quick-label {
  font-size: 14px;
  color: #606266;
}

.activity-section {
  margin-bottom: 20px;
}

.activity-card {
  border-radius: 8px;
  height: 100%;
}

.progress-item {
  margin-bottom: 25px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.progress-value {
  font-weight: 500;
  color: #303133;
}

.notice-list {
  max-height: 200px;
  overflow-y: auto;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.3s;
  
  &:hover {
    background: #f5f7fa;
  }
  
  &:last-child {
    margin-bottom: 0;
  }
}

.notice-icon {
  color: #409eff;
  font-size: 18px;
}

.notice-title {
  flex: 1;
  font-size: 14px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .welcome-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .dashboard-container {
    padding: 10px;
  }
}
</style>
