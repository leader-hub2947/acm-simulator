<template>
  <div>
    <el-card shadow="hover" class="pending-problem-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <div class="header-title">
              <el-icon class="title-icon"><Clock /></el-icon>
              <span class="title-text">待审核题目</span>
              <el-tag type="warning" size="small" class="count-tag">
                共 {{ total }} 道题目
              </el-tag>
            </div>
            <p class="header-desc">这里展示您申请加入系统题库且正在等待管理员审核的题目</p>
          </div>
          <div class="header-actions">
            <el-tooltip content="刷新数据" placement="top">
              <el-button type="text" icon="Refresh" @click="getList" class="action-btn" />
            </el-tooltip>
            <el-tooltip content="切换视图" placement="top">
              <el-button 
                type="text" 
                :icon="viewMode === 'table' ? 'Grid' : 'List'" 
                @click="toggleViewMode" 
                class="action-btn" 
              />
            </el-tooltip>
          </div>
        </div>
        
        <div class="info-section">
          <div class="info-cards">
            <div class="info-card">
              <el-icon class="info-icon"><InfoFilled /></el-icon>
              <div class="info-content">
                <div class="info-title">审核流程</div>
                <div class="info-desc">管理员将在1-3个工作日内完成审核</div>
              </div>
            </div>
            
            <div class="info-card">
              <el-icon class="info-icon"><Warning /></el-icon>
              <div class="info-content">
                <div class="info-title">注意事项</div>
                <div class="info-desc">审核期间请勿修改题目内容</div>
              </div>
            </div>
            
            <div class="info-card">
              <el-icon class="info-icon"><CircleCheck /></el-icon>
              <div class="info-content">
                <div class="info-title">审核标准</div>
                <div class="info-desc">题目描述清晰，测试用例完整</div>
              </div>
            </div>
          </div>
          
          <div class="view-controls">
            <el-button-group class="view-toggle">
              <el-button 
                :type="viewMode === 'table' ? 'primary' : ''" 
                icon="List" 
                @click="viewMode = 'table'"
                size="small"
              />
              <el-button 
                :type="viewMode === 'grid' ? 'primary' : ''" 
                icon="Grid" 
                @click="viewMode = 'grid'"
                size="small"
              />
            </el-button-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'" class="table-view">
      <el-table
        v-loading="loading"
        :data="problemList"
          class="enhanced-table"
          @row-click="handleRowClick"
          :row-class-name="getRowClassName"
      >
        <el-table-column label="题号" align="center" width="100">
          <template #default="scope">
            <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false">
              #{{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="题目标题" :show-overflow-tooltip="true" min-width="250">
          <template #default="scope">
            <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="难度" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
          </template>
        </el-table-column>
        <el-table-column label="知识点" align="center" width="200">
          <template #default="scope">
            <el-space wrap>
              <el-tag
                v-for="(tag, index) in scope.row.knowledgeTags"
                :key="index"
                size="small"
                type="info"
              >
                {{ tag }}
            </el-tag>
              <span v-if="!scope.row.knowledgeTags || scope.row.knowledgeTags.length === 0" style="color: #909399;">
                暂无
            </span>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="通过率" align="center" width="100">
          <template #default="scope">
            {{ scope.row.acceptRate ? scope.row.acceptRate + '%' : '0%' }}
          </template>
        </el-table-column>
        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            {{ scope.row.submitCount || 0 }} / {{ scope.row.acceptCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="审核状态" align="center" prop="status" width="100">
          <template #default="scope">
            <el-tag type="warning">待审核</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" align="center" prop="updateTime" width="160" />

        <el-table-column
          label="操作"
          fixed="right"
          width="150"
          class-name="small-padding fixed-width operation-column"
        >
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button
                link
                type="primary"
                icon="View"
                @click.stop="handleDetail(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="撤回申请" placement="top">
              <el-button
                link
                type="danger"
                icon="RefreshLeft"
                @click.stop="handleWithdraw(scope.row)"
              ></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      </div>

      <!-- 网格视图 -->
      <div v-else class="grid-view">
        <div v-loading="loading" class="problem-grid">
          <div 
            v-for="problem in problemList" 
            :key="problem.id" 
            class="problem-card-item"
            @click="handleCardClick(problem)"
          >
            <div class="card-header">
              <div class="problem-id">#{{ problem.id }}</div>
              <div class="status-badge">
                <el-tag type="warning" size="small">
                  <el-icon><Clock /></el-icon>
                  <span>待审核</span>
                </el-tag>
              </div>
            </div>
            
            <div class="card-content">
              <h3 class="problem-title" :title="problem.title">{{ problem.title }}</h3>
              
              <div class="problem-meta">
                <div class="meta-item">
                  <el-icon><Trophy /></el-icon>
                  <dict-tag :options="oj_problem_difficulty" :value="problem.difficulty" />
                </div>
                
                <div class="meta-item" v-if="problem.knowledgeTags && problem.knowledgeTags.length > 0">
                  <el-icon><Collection /></el-icon>
                  <div class="tags-wrapper">
                    <el-tag
                      v-for="(tag, index) in problem.knowledgeTags.slice(0, 2)"
                      :key="index"
                      size="small"
                      class="knowledge-tag"
                    >
                      {{ tag }}
                    </el-tag>
                    <span v-if="problem.knowledgeTags.length > 2" class="more-tags">
                      +{{ problem.knowledgeTags.length - 2 }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div class="problem-stats">
                <div class="stat-item">
                  <span class="stat-label">申请时间</span>
                  <span class="stat-value">{{ formatDate(problem.updateTime) }}</span>
                </div>
                
                <div class="stat-item">
                  <span class="stat-label">通过率</span>
                  <span class="stat-value">{{ problem.acceptRate || 0 }}%</span>
                </div>
                
                <div class="stat-item">
                  <span class="stat-label">提交/通过</span>
                  <span class="stat-value">
                    {{ problem.submitCount || 0 }} / {{ problem.acceptCount || 0 }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="card-actions">
              <el-button size="small" @click.stop="handleDetail(problem)" class="detail-btn">
                <el-icon><View /></el-icon>
                查看详情
              </el-button>
              <el-button 
                size="small" 
                type="danger" 
                @click.stop="handleWithdraw(problem)"
                class="withdraw-btn"
              >
                <el-icon><RefreshLeft /></el-icon>
                撤回申请
              </el-button>
            </div>
            
            <!-- 进度指示器 -->
            <div class="progress-indicator">
              <div class="progress-step active">
                <el-icon><Upload /></el-icon>
                <span>已提交</span>
              </div>
              <div class="progress-line"></div>
              <div class="progress-step">
                <el-icon><View /></el-icon>
                <span>审核中</span>
              </div>
              <div class="progress-line"></div>
              <div class="progress-step">
                <el-icon><Select /></el-icon>
                <span>完成</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="!loading && problemList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Clock /></el-icon>
          <p class="empty-text">暂无待审核的题目</p>
          <p class="empty-desc">您可以在个人题库中申请题目入库</p>
        </div>
      </div>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
        class="pagination-wrapper"
      />
    </el-card>

    <!-- 题目详情对话框 -->
    <el-dialog v-model="detailDialog.visible" title="题目详情" width="900px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="题目ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="题目标题">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="难度">
          <dict-tag :options="oj_problem_difficulty" :value="detailData.difficulty" />
        </el-descriptions-item>
        <el-descriptions-item label="知识点标签">
          <el-tag
            v-for="(tag, index) in detailData.knowledgeTags"
            :key="index"
            size="small"
            style="margin-right: 5px"
          >
            {{ tag }}
          </el-tag>
          <span v-if="!detailData.knowledgeTags || detailData.knowledgeTags.length === 0">暂无</span>
        </el-descriptions-item>
        <el-descriptions-item label="时间限制">
          {{ detailData.timeLimit }}ms
        </el-descriptions-item>
        <el-descriptions-item label="内存限制">
          {{ detailData.memoryLimit }}MB
        </el-descriptions-item>
        <el-descriptions-item label="提交次数">
          {{ detailData.submitCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="通过次数">
          {{ detailData.acceptCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="通过率" :span="2">
          {{ detailData.acceptRate ? detailData.acceptRate + '%' : '0%' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核状态" :span="2">
          <el-tag v-if="detailData.status === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="detailData.status === '1'" type="success">已通过</el-tag>
          <el-tag v-else-if="detailData.status === '2'" type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="detailData.auditReason" label="审核意见" :span="2">
          {{ detailData.auditReason }}
        </el-descriptions-item>
        <el-descriptions-item label="题目描述" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="输入格式" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.inputFormat }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="输出格式" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.outputFormat }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="样例输入">
          <div style="white-space: pre-wrap">{{ detailData.sampleInput }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="样例输出">
          <div style="white-space: pre-wrap">{{ detailData.sampleOutput }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="提示信息" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.hint }}</div>
        </el-descriptions-item>
      </el-descriptions>
      
      <!-- 测试用例列表 -->
      <el-divider>测试用例</el-divider>
      <el-table :data="detailData.testCases" border :style="{ width: '100%' }">
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="输入数据" prop="inputData" :show-overflow-tooltip="true" />
        <el-table-column label="输出数据" prop="outputData" :show-overflow-tooltip="true" />
        <el-table-column label="是否样例" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.isSample === '1'" type="success">是</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分值" prop="score" align="center" width="80" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, getCurrentInstance, toRefs } from 'vue';
import { useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import { listProblem, getProblemDetail, updateProblem } from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { Clock, Trophy, Collection, View, RefreshLeft, Upload, Select, InfoFilled, Warning, CircleCheck, Grid, List } from '@element-plus/icons-vue';

// 类型定义
interface DialogOption {
  visible: boolean;
  title?: string;
}

interface PageData<T, Q> {
  form: T;
  queryParams: Q;
  rules: any;
}

// 接收父组件传递的搜索参数
const props = defineProps<{
  searchParams: {
    title?: string;
    difficulty?: string;
  };
}>();

const emit = defineEmits<{
  (e: 'update:showSearch', value: boolean): void;
  (e: 'update:count', value: number): void;
}>();

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

// 安全地获取字典数据
const oj_problem_difficulty = computed(() => {
  return proxy?.useDict('oj_problem_difficulty')?.oj_problem_difficulty || [];
});

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

// 新增状态
const viewMode = ref<'table' | 'grid'>('table');

// 监听 showSearch 变化，通知父组件
watch(showSearch, (val) => {
  emit('update:showSearch', val);
});

const detailDialog = reactive<DialogOption>({
  visible: false
});

const data = reactive<PageData<any, ProblemQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: undefined,
    difficulty: undefined,
    problemType: '2', // 个人题库
    status: '0', // 待审核
    label: true //标识为教师
  },
  rules: {}
});

const { queryParams } = toRefs(data);

const detailData = ref<ProblemVO>({} as ProblemVO);

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  try {
  // 合并父组件传递的搜索参数
  const params = {
    ...queryParams.value,
    title: props.searchParams.title,
    difficulty: props.searchParams.difficulty ? parseInt(props.searchParams.difficulty) : undefined
  };
  const res = await listProblem(params);
  problemList.value = res.rows;
  total.value = res.total;
    
    // 通知父组件更新计数
    emit('update:count', total.value);
  } catch (error) {
    console.error('获取题目列表失败', error);
    proxy?.$modal.msgError('获取题目列表失败');
  } finally {
  loading.value = false;
  }
};

/** 查看详情 */
const handleDetail = async (row: ProblemVO) => {
  const res = await getProblemDetail(row.id);
  detailData.value = res.data;
  detailDialog.visible = true;
};

/** 撤回申请（将题目恢复为个人题库） */
const handleWithdraw = async (row: ProblemVO) => {
  await proxy?.$modal.confirm(`是否确认撤回题目"${row.title}"的入库申请？撤回后题目将恢复为个人题库。`);
  
  try {
    const res = await getProblemDetail(row.id);
    const problemData = res.data;
    
    // 修改题目类型为个人题库
    await updateProblem({
      ...problemData,
      problemType: '2', // 个人题库
      status: '2' // 已拒绝/未发起审核
    });
    
    proxy?.$modal.msgSuccess('撤回成功');
    await getList();
  } catch (error) {
    console.error('撤回失败', error);
    proxy?.$modal.msgError('撤回失败，请重试');
  }
};

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

/** 切换视图模式 */
const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'table' ? 'grid' : 'table';
  proxy?.$modal.msgSuccess(`已切换到${viewMode.value === 'table' ? '表格' : '网格'}视图`);
};

/** 表格行点击 */
const handleRowClick = (row: ProblemVO, column: any, event: Event) => {
  // 检查点击的是否是操作列，如果是则不执行跳转
  const target = event.target as HTMLElement;
  if (target.closest('.operation-column') || target.closest('.el-button') || target.closest('.el-tooltip')) {
    return;
  }
  handlePractice(row);
};

/** 卡片点击 */
const handleCardClick = (problem: ProblemVO) => {
  handlePractice(problem);
};

/** 获取表格行类名 */
const getRowClassName = () => {
  return 'pending-row';
};

/** 格式化日期 */
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
@use '@/assets/styles/teacher-problem.scss';

// ========== 待审核题库卡片样式 ==========
.pending-problem-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  
  :deep(.el-card__header) {
    background: linear-gradient(135deg, #e6a23c 0%, #cf9236 100%);
    color: white;
    border: none;
    padding: 0;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px 24px 16px;
      
      .header-left {
        flex: 1;
        
        .header-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          
          .title-icon {
            font-size: 24px;
            color: rgba(255, 255, 255, 0.9);
          }
          
          .title-text {
    font-size: 20px;
            font-weight: 700;
            color: white;
          }
          
          .count-tag {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
          }
        }
        
        .header-desc {
          margin: 0;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.8);
        }
      }
      
      .header-actions {
        display: flex;
        gap: 8px;
        
        .action-btn {
          color: rgba(255, 255, 255, 0.8);
          transition: all 0.3s ease;
          
          &:hover {
            color: white;
            transform: scale(1.1);
          }
        }
      }
    }
    
    .info-section {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      padding: 16px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      
      .info-cards {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        
        .info-card {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.1);
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          
          .info-icon {
            font-size: 16px;
            color: rgba(255, 255, 255, 0.9);
          }
          
          .info-content {
            .info-title {
              font-size: 12px;
              font-weight: 600;
              color: white;
              margin-bottom: 2px;
            }
            
            .info-desc {
              font-size: 11px;
              color: rgba(255, 255, 255, 0.8);
            }
          }
        }
      }
      
      .view-controls {
        .view-toggle {
          .el-button {
            border: 1px solid rgba(255, 255, 255, 0.3);
            background: rgba(255, 255, 255, 0.1);
            color: white;
            
            &.el-button--primary {
              background: rgba(64, 158, 255, 0.8);
            }
          }
        }
      }
    }
  }
}

// ========== 表格视图样式 ==========
.table-view {
  .enhanced-table {
    border-radius: 8px;
    overflow: hidden;
    
    :deep(.pending-row) {
      background-color: rgba(230, 162, 60, 0.05);
      
      &:hover td {
        background-color: rgba(230, 162, 60, 0.1) !important;
        
        &.operation-column {
          background-color: rgba(230, 162, 60, 0.05) !important;
        }
      }
      
      .operation-column {
        background-color: rgba(230, 162, 60, 0.05) !important;
      }
    }
    
    :deep(.el-table__row) {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: scale(1.01);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        
        td {
          &.operation-column {
            background-color: var(--el-table-bg-color) !important;
          }
        }
      }
    }
    
    // 操作列样式 - 防止误触行点击
    :deep(.operation-column) {
      position: relative;
      background-color: var(--el-table-bg-color) !important;
      
      &:hover {
        cursor: default !important;
        background-color: var(--el-table-bg-color) !important;
      }
    }
  }
}

// ========== 网格视图样式 ==========
.grid-view {
  .problem-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 20px;
    padding: 20px 0;
    
    .problem-card-item {
      background: white;
      border-radius: 12px;
      border: 2px solid var(--el-border-color-lighter);
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, var(--el-color-warning), var(--el-color-primary));
        transform: scaleX(0);
        transition: transform 0.3s ease;
      }
  
  &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        border-color: var(--el-color-warning);
        
        &::before {
          transform: scaleX(1);
        }
      }
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        
        .problem-id {
          font-size: 14px;
          font-weight: 600;
          color: var(--el-color-warning);
          background: var(--el-color-warning-light-9);
          padding: 4px 12px;
          border-radius: 12px;
        }
        
        .status-badge {
          .el-tag {
            border-radius: 12px;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
      
      .card-content {
        margin-bottom: 16px;
        
        .problem-title {
          margin: 0 0 12px 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .problem-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
          
          .meta-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            
            .el-icon {
              color: var(--el-text-color-secondary);
            }
            
            .tags-wrapper {
              display: flex;
              align-items: center;
              gap: 6px;
              flex-wrap: wrap;
              
              .knowledge-tag {
                background: var(--el-fill-color-light);
                color: var(--el-text-color-regular);
                border: none;
                font-size: 12px;
              }
              
              .more-tags {
                color: var(--el-text-color-secondary);
                font-size: 12px;
              }
            }
          }
        }
        
        .problem-stats {
          display: flex;
          flex-direction: column;
          gap: 8px;
          
          .stat-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            
            .stat-label {
              font-size: 12px;
              color: var(--el-text-color-secondary);
              font-weight: 500;
            }
            
            .stat-value {
              font-size: 14px;
  font-weight: 600;
              color: var(--el-text-color-primary);
            }
          }
        }
      }
      
      .card-actions {
        display: flex;
        gap: 8px;
        padding-top: 16px;
        border-top: 1px solid var(--el-border-color-lighter);
        margin-bottom: 16px;
        
        .detail-btn {
          flex: 1;
    border-radius: 8px;
          border: 1px solid var(--el-border-color);
    
    &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
        }
        
        .withdraw-btn {
          flex: 1;
    border-radius: 8px;
          background: linear-gradient(135deg, var(--el-color-danger) 0%, #f56c6c 100%);
          border: none;
          color: white;
    
    &:hover {
            background: linear-gradient(135deg, #f78989 0%, #f56c6c 100%);
      transform: translateY(-2px);
          }
        }
      }
      
      .progress-indicator {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 0;
        border-top: 1px solid var(--el-border-color-lighter);
        
        .progress-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          flex: 1;
          
          .el-icon {
            font-size: 16px;
            color: var(--el-text-color-disabled);
            padding: 6px;
            border-radius: 50%;
            background: var(--el-fill-color-light);
          }
          
          span {
            font-size: 10px;
            color: var(--el-text-color-secondary);
          }
          
          &.active {
            .el-icon {
              color: var(--el-color-warning);
              background: var(--el-color-warning-light-9);
            }
            
            span {
              color: var(--el-color-warning);
              font-weight: 600;
            }
          }
        }
        
        .progress-line {
          flex: 1;
          height: 2px;
          background: var(--el-border-color-lighter);
          margin: 0 8px;
        }
      }
    }
  }
  
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    color: var(--el-text-color-secondary);
    
    .empty-icon {
      font-size: 64px;
      color: var(--el-color-warning);
      margin-bottom: 16px;
      opacity: 0.6;
    }
    
    .empty-text {
      font-size: 16px;
      margin-bottom: 8px;
      color: var(--el-text-color-primary);
      font-weight: 600;
    }
    
    .empty-desc {
      font-size: 14px;
      color: var(--el-text-color-secondary);
      margin-bottom: 20px;
    }
  }
}

// ========== 分页样式 ==========
.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: var(--el-fill-color-light);
  border-radius: 0 0 16px 16px;
  margin-top: 20px;
}

// ========== 响应式设计 ==========
@media (max-width: 768px) {
  .pending-problem-card {
    :deep(.el-card__header) {
      .info-section {
        flex-direction: column;
        align-items: stretch;
        
        .info-cards {
          justify-content: center;
        }
        
        .view-controls {
          align-self: center;
        }
      }
    }
  }
  
  .grid-view {
    .problem-grid {
      grid-template-columns: 1fr;
      gap: 16px;
      
      .problem-card-item {
        .card-actions {
          flex-direction: column;
          
          .detail-btn,
          .withdraw-btn {
            width: 100%;
          }
        }
        
        .progress-indicator {
          .progress-step {
            span {
              display: none;
            }
          }
        }
      }
    }
  }
}

// ========== 动画效果 ==========
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.problem-card-item {
  animation: slideInUp 0.3s ease-out;
}

// ========== 深色主题支持 ==========
html.dark {
  .pending-problem-card {
    :deep(.el-card__header) {
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
    }
  }
  
  .problem-card-item {
    background: var(--el-bg-color-overlay);
    border-color: var(--el-border-color-darker);
    
    &:hover {
      border-color: var(--el-color-warning);
    }
  }
}
</style>

