<template>
  <div class="teacher-problem-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="page-title">
            <el-icon class="title-icon"><Management /></el-icon>
            <h1>题库管理中心</h1>
          </div>
          <p class="page-description">管理您的个人题库，查看审核状态，浏览系统题库</p>
        </div>
        <div class="header-right">
          <div class="stats-cards">
            <div class="stat-card personal">
              <div class="stat-icon">
                <el-icon><Folder /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ personalCount }}</div>
                <div class="stat-label">个人题库</div>
              </div>
            </div>
            <div class="stat-card pending">
              <div class="stat-icon">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ pendingCount }}</div>
                <div class="stat-label">待审核</div>
              </div>
            </div>
            <div class="stat-card system">
              <div class="stat-icon">
                <el-icon><List /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ systemCount }}</div>
                <div class="stat-label">系统题库</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索功能区 -->
    <transition
      enter-active-class="animate__animated animate__fadeInDown"
      leave-active-class="animate__animated animate__fadeOutUp"
    >
      <div v-show="showSearch" class="search-card">
        <el-card shadow="hover" class="search-container">
          <template #header>
            <div class="search-header">
              <el-icon class="search-icon"><Search /></el-icon>
              <span class="search-title">高级搜索</span>
              <el-button 
                type="text" 
                icon="Close" 
                @click="showSearch = false"
                class="close-btn"
              />
            </div>
          </template>
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="advanced-search-form">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="题目标题" prop="title">
                  <el-input
                    v-model="queryParams.title"
                    placeholder="请输入题目标题关键词"
                    clearable
                    prefix-icon="Search"
                    @keyup.enter="handleQuery"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="难度等级" prop="difficulty">
                  <el-select v-model="queryParams.difficulty" placeholder="请选择难度" clearable>
                    <el-option
                      v-for="dict in oj_problem_difficulty"
                      :key="dict?.value || ''"
                      :label="dict?.label || ''"
                      :value="dict?.value || ''"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="知识点" prop="knowledgeTag">
                  <el-select 
                    v-model="queryParams.knowledgeTag" 
                    placeholder="请选择知识点" 
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="tag in knowledgeTagOptions"
                      :key="tag"
                      :label="tag"
                      :value="tag"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24" class="search-actions">
                <el-button type="primary" icon="Search" @click="handleQuery" class="search-btn">
                  搜索题目
                </el-button>
                <el-button icon="Refresh" @click="resetQuery" class="reset-btn">
                  重置条件
                </el-button>
                <el-button type="info" icon="Download" @click="handleExport" class="export-btn">
                  导出数据
                </el-button>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 标签导航栏 -->
    <div class="tab-navigation">
      <el-card shadow="hover" class="nav-container">
        <div class="nav-header">
          <div class="nav-title">
            <el-icon><Grid /></el-icon>
            <span>题库分类</span>
          </div>
          <div class="nav-actions">
            <el-tooltip content="搜索 (Ctrl+K)" placement="top">
              <el-button 
                type="text" 
                :icon="showSearch ? 'View' : 'Search'" 
                @click="showSearch = !showSearch"
                class="action-btn"
              />
            </el-tooltip>
            <el-tooltip content="刷新数据" placement="top">
              <el-button type="text" icon="Refresh" @click="handleRefresh" class="action-btn" />
            </el-tooltip>
            <el-tooltip content="切换主题" placement="top">
              <el-button type="text" icon="Sunny" @click="toggleTheme" class="action-btn" />
            </el-tooltip>
            <el-tooltip content="全屏模式" placement="top">
              <el-button type="text" icon="FullScreen" @click="toggleFullscreen" class="action-btn" />
            </el-tooltip>
          </div>
        </div>
        <el-radio-group v-model="activeTab" size="large" @change="handleTabChange" class="enhanced-tabs">
          <el-radio-button label="personal" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><Folder /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">个人题库</span>
                <span class="tab-desc">我创建的题目</span>
              </div>
              <div class="tab-badge" v-if="personalCount > 0">{{ personalCount }}</div>
            </div>
          </el-radio-button>
          <el-radio-button label="pending" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">待审核</span>
                <span class="tab-desc">等待审核的题目</span>
              </div>
              <div class="tab-badge pending" v-if="pendingCount > 0">{{ pendingCount }}</div>
            </div>
          </el-radio-button>
          <el-radio-button label="system" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><List /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">系统题库</span>
                <span class="tab-desc">官方认证题目</span>
              </div>
              <div class="tab-badge system" v-if="systemCount > 0">{{ systemCount }}</div>
            </div>
          </el-radio-button>
        </el-radio-group>
      </el-card>
    </div>

    <!-- 题目列表区域 -->
    <div class="problem-content">
      <transition name="fade-slide" mode="out-in">
        <PersonalProblemTab 
          v-if="activeTab === 'personal'" 
          :key="`personal-${refreshKey}`" 
          :search-params="queryParams || {}"
          @update:showSearch="showSearch = $event"
          @update:count="personalCount = $event"
        />
        <PendingProblemTab 
          v-else-if="activeTab === 'pending'" 
          :key="`pending-${refreshKey}`" 
          :search-params="queryParams || {}"
          @update:showSearch="showSearch = $event"
          @update:count="pendingCount = $event"
        />
        <SystemProblemTab 
          v-else-if="activeTab === 'system'" 
          :key="`system-${refreshKey}`" 
          :search-params="queryParams || {}"
          @update:showSearch="showSearch = $event"
          @update:count="systemCount = $event"
        />
      </transition>
    </div>

    <!-- 返回顶部按钮 -->
    <el-backtop :right="40" :bottom="40" />
  </div>
</template>

<script setup name="TeacherProblem" lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted, getCurrentInstance, toRefs } from 'vue';
import { useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import type { ElFormInstance } from 'element-plus';
import { Folder, Clock, List, Management, Search, Grid, Close, Refresh, Download, Sunny, FullScreen } from '@element-plus/icons-vue';
import PersonalProblemTab from './components/PersonalProblemTab.vue';
import PendingProblemTab from './components/PendingProblemTab.vue';
import SystemProblemTab from './components/SystemProblemTab.vue';
import { getAllKnowledgeTags } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { listProblem } from '@/api/oj/problem';
import type { ProblemQuery } from '@/api/oj/problem/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

// 安全地获取字典数据
const oj_problem_difficulty = computed(() => {
  return proxy?.useDict('oj_problem_difficulty')?.oj_problem_difficulty || [];
});

const activeTab = ref('personal');
const refreshKey = ref(0);
const showSearch = ref(false);

// 统计数据
const personalCount = ref(0);
const pendingCount = ref(0);
const systemCount = ref(0);

// UI状态 - 移除了快捷键相关状态

const queryFormRef = ref<ElFormInstance>();

// 知识点标签选项
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() =>
  knowledgeTagList.value?.map(tag => tag?.tagName).filter(Boolean) || []
);

// 统一的搜索参数
const queryParams = ref({
  title: undefined as string | undefined,
  difficulty: undefined as string | undefined,
  knowledgeTag: undefined as string | undefined
});

/** 加载知识点标签列表 */
const loadKnowledgeTags = async () => {
  try {
    const res = await getAllKnowledgeTags();
    knowledgeTagList.value = res.data || [];
  } catch (error) {
    console.error('加载知识点标签失败', error);
  }
};

/** 标签页切换 */
const handleTabChange = (tabName: string) => {
  activeTab.value = tabName;
  refreshKey.value++; // 强制刷新组件
  
  // 添加切换动画效果
  nextTick(() => {
    const container = document.querySelector('.problem-content');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
};

/** 搜索按钮操作 */
const handleQuery = () => {
  refreshKey.value++; // 触发子组件刷新
  proxy?.$modal.msgSuccess('搜索完成');
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
  proxy?.$modal.msgInfo('搜索条件已重置');
};

/** 刷新操作 */
const handleRefresh = () => {
  refreshKey.value++;
  proxy?.$modal.msgSuccess('数据已刷新');
};

/** 导出数据 */
const handleExport = () => {
  proxy?.$modal.msgInfo('导出功能开发中...');
};

// 移除了快速新增题目功能

/** 页面进入动画 */
const pageEnterAnimation = () => {
  const container = document.querySelector('.teacher-problem-container');
  if (container) {
    container.classList.add('page-enter');
  }
  
  const elements = document.querySelectorAll('.animate-item');
  elements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('animate-slide-up');
    }, index * 100);
  });
};

/** 添加键盘快捷键支持 */
const handleKeyboardShortcuts = (event: KeyboardEvent) => {
  // Ctrl/Cmd + K 打开搜索
  if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
    event.preventDefault();
    showSearch.value = !showSearch.value;
  }
  
  // Ctrl/Cmd + 1/2/3 切换标签页
  if ((event.ctrlKey || event.metaKey) && ['1', '2', '3'].includes(event.key)) {
    event.preventDefault();
    const tabs = ['personal', 'pending', 'system'];
    const index = parseInt(event.key) - 1;
    if (tabs[index]) {
      handleTabChange(tabs[index]);
    }
  }
  
  // ESC 关闭搜索
  if (event.key === 'Escape' && showSearch.value) {
    showSearch.value = false;
  }
};

/** 添加主题切换功能 */
const toggleTheme = () => {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark');
  
  if (isDark) {
    html.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  } else {
    html.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }
  
  proxy?.$modal.msgSuccess(`已切换到${isDark ? '浅色' : '深色'}主题`);
};

/** 添加全屏功能 */
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
    proxy?.$modal.msgSuccess('已进入全屏模式');
  } else {
    document.exitFullscreen();
    proxy?.$modal.msgSuccess('已退出全屏模式');
  }
};

/** 获取个人题库数量 */
const getPersonalCount = async () => {
  try {
    const query: ProblemQuery = {
      pageNum: 1,
      pageSize: 1,
      label: true // 标识为教师查询，获取个人创建的题目
    };
    const response = await listProblem(query);
    return response.total || 0;
  } catch (error) {
    console.error('获取个人题库数量失败:', error);
    return 0;
  }
};

/** 获取待审核数量 */
const getPendingCount = async () => {
  try {
    const query: ProblemQuery = {
      pageNum: 1,
      pageSize: 1,
      status: '0', // 待审核状态
      label: true // 标识为教师查询，获取个人的待审核题目
    };
    const response = await listProblem(query);
    return response.total || 0;
  } catch (error) {
    console.error('获取待审核数量失败:', error);
    return 0;
  }
};

/** 获取系统题库数量 */
const getSystemCount = async () => {
  try {
    const query: ProblemQuery = {
      pageNum: 1,
      pageSize: 1,
      status: '1' // 已审核通过的题目，系统题库
    };
    const response = await listProblem(query);
    return response.total || 0;
  } catch (error) {
    console.error('获取系统题库数量失败:', error);
    return 0;
  }
};

/** 数据统计刷新 */
const refreshStats = async () => {
  try {
    // 并行调用三个接口获取数量
    const [personal, pending, system] = await Promise.all([
      getPersonalCount(),
      getPendingCount(),
      getSystemCount()
    ]);
    
    personalCount.value = personal;
    pendingCount.value = pending;
    systemCount.value = system;
  } catch (error) {
    console.error('刷新统计数据失败:', error);
    proxy?.$modal.msgError('获取统计数据失败');
  }
};

onMounted(() => {
  loadKnowledgeTags();
  refreshStats();
  
  // 添加键盘事件监听
  document.addEventListener('keydown', handleKeyboardShortcuts);
  
  // 页面加载动画
  nextTick(() => {
    pageEnterAnimation();
  });
});

onUnmounted(() => {
  // 清理事件监听
  document.removeEventListener('keydown', handleKeyboardShortcuts);
});
</script>

<style scoped lang="scss">
@use '@/assets/styles/teacher-problem.scss';

// ========== 页面头部样式 ==========
.page-header {
  margin-bottom: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    animation: float 6s ease-in-out infinite;
  }
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
    
    .header-left {
      flex: 1;
      
      .page-title {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
        
        .title-icon {
          font-size: 28px;
          color: rgba(255, 255, 255, 0.9);
        }
        
        h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(45deg, #ffffff, #f0f8ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
      
      .page-description {
        margin: 0;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
        font-weight: 400;
      }
    }
    
    .header-right {
      .stats-cards {
        display: flex;
        gap: 16px;
        
        .stat-card {
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          border-radius: 12px;
          padding: 16px;
          min-width: 100px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
          
          &:hover {
            background: rgba(255, 255, 255, 0.25);
            transform: translateY(-4px);
          }
          
          .stat-icon {
            font-size: 24px;
            margin-bottom: 8px;
            opacity: 0.9;
          }
          
          .stat-number {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 4px;
          }
          
          .stat-label {
            font-size: 12px;
            opacity: 0.8;
          }
          
          &.personal .stat-icon { color: #67c23a; }
          &.pending .stat-icon { color: #e6a23c; }
          &.system .stat-icon { color: #409eff; }
        }
      }
    }
  }
}

// ========== 搜索区域样式 ==========
.search-card {
  margin-bottom: 20px;
  
  .search-container {
    border-radius: 16px;
    border: none;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    
    :deep(.el-card__header) {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-bottom: 2px solid #e2e8f0;
      
      .search-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        
        .search-icon {
          color: var(--el-color-primary);
          font-size: 18px;
          margin-right: 8px;
        }
        
        .search-title {
          font-weight: 600;
          color: var(--el-text-color-primary);
        }
        
        .close-btn {
          color: var(--el-text-color-secondary);
          
          &:hover {
            color: var(--el-color-danger);
          }
        }
      }
    }
    
    .advanced-search-form {
      .el-form-item {
        margin-bottom: 16px;
        
        :deep(.el-form-item__label) {
          font-weight: 500;
          color: var(--el-text-color-primary);
        }
      }
      
      .search-actions {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 8px;
        
        .el-button {
          border-radius: 8px;
          font-weight: 500;
          padding: 10px 24px;
          
          &.search-btn {
            background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
            border: none;
            color: white;
          }
          
          &.reset-btn {
            background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
            border: none;
            color: white;
          }
          
          &.export-btn {
            background: linear-gradient(135deg, var(--el-color-success) 0%, #67c23a 100%);
            border: none;
            color: white;
          }
        }
      }
    }
  }
}

// ========== 导航标签样式 ==========
.tab-navigation {
  margin-bottom: 24px;
  
  .nav-container {
    border-radius: 16px;
    border: none;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    
    .nav-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-bottom: 2px solid #e2e8f0;
      
      .nav-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        
        .el-icon {
          font-size: 18px;
          color: var(--el-color-primary);
        }
      }
      
      .nav-actions {
        display: flex;
        gap: 8px;
        
        .action-btn {
          color: var(--el-text-color-secondary);
          transition: all 0.3s ease;
          
          &:hover {
            color: var(--el-color-primary);
            transform: scale(1.1);
          }
        }
      }
    }
    
    .enhanced-tabs {
      display: flex;
      padding: 20px;
      gap: 16px;
      
      .tab-item {
        flex: 1;
        
        :deep(.el-radio-button__inner) {
          width: 100%;
          height: auto;
          padding: 0;
          border: 2px solid var(--el-border-color-light);
          border-radius: 12px;
          background: white;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          
          .tab-content {
            display: flex;
            align-items: center;
            padding: 16px;
            gap: 12px;
            position: relative;
            
            .tab-icon {
              font-size: 24px;
              color: var(--el-text-color-secondary);
              transition: all 0.3s ease;
            }
            
            .tab-info {
              flex: 1;
              text-align: left;
              
              .tab-title {
                display: block;
                font-weight: 600;
                font-size: 14px;
                color: var(--el-text-color-primary);
                margin-bottom: 2px;
              }
              
              .tab-desc {
                display: block;
                font-size: 12px;
                color: var(--el-text-color-secondary);
              }
            }
            
            .tab-badge {
              background: var(--el-color-primary);
              color: white;
              border-radius: 12px;
              padding: 4px 8px;
              font-size: 12px;
              font-weight: 600;
              min-width: 20px;
              text-align: center;
              
              &.pending {
                background: var(--el-color-warning);
              }
              
              &.system {
                background: var(--el-color-success);
              }
            }
          }
          
          &:hover {
            border-color: var(--el-color-primary);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
            transform: translateY(-2px);
            
            .tab-icon {
              color: var(--el-color-primary);
              transform: scale(1.1);
            }
          }
        }
        
        &.is-active {
          :deep(.el-radio-button__inner) {
            background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
            border-color: var(--el-color-primary);
            box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
            
            .tab-content {
              .tab-icon {
                color: white;
              }
              
              .tab-info {
                .tab-title,
                .tab-desc {
                  color: white;
                }
              }
              
              .tab-badge {
                background: rgba(255, 255, 255, 0.2);
                color: white;
              }
            }
          }
        }
      }
    }
  }
}

// ========== 内容区域样式 ==========
.problem-content {
  position: relative;
  min-height: 400px;
}

// 移除了快速操作面板和键盘快捷键相关样式

// ========== 动画效果 ==========
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(180deg); }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

// ========== 响应式设计 ==========
@media (max-width: 768px) {
  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
      
      .header-right {
        width: 100%;
        
        .stats-cards {
          justify-content: center;
          flex-wrap: wrap;
        }
      }
    }
  }
  
  .tab-navigation {
    .enhanced-tabs {
      flex-direction: column;
      
      .tab-item {
        :deep(.el-radio-button__inner) {
          .tab-content {
            justify-content: center;
            text-align: center;
          }
        }
      }
    }
  }
  
  .quick-actions {
    right: 16px;
    bottom: 80px;
    
    .quick-btn {
      width: 48px;
      height: 48px;
      
      .el-icon {
        font-size: 20px;
      }
    }
  }
}

// ========== 通用样式优化 ==========
:deep(.el-input),
:deep(.el-select) {
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    border-color: var(--el-color-primary);
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
  }
  
  &:focus-within {
    border-color: var(--el-color-primary);
    box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
  }
}

:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

:deep(.el-card) {
  border-radius: 12px;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
}
</style>

