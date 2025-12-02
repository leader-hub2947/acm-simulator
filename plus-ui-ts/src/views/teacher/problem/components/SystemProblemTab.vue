<template>
  <div>
    <!-- 题目列表 -->
    <el-card shadow="hover" class="system-problem-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <div class="header-title">
              <el-icon class="title-icon"><List /></el-icon>
              <span class="title-text">系统题库</span>
              <el-tag type="success" size="small" class="count-tag">
            共 {{ total }} 道题目
          </el-tag>
            </div>
            <p class="header-desc">浏览官方认证的高质量题目，支持在线练习</p>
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
        
        <div class="filter-toolbar">
          <div class="filter-left">
            <el-select 
              v-model="filterDifficulty" 
              placeholder="筛选难度" 
              clearable 
              size="small"
              @change="handleFilterChange"
              class="filter-select"
            >
              <el-option label="全部难度" value="" />
              <el-option
                v-for="dict in oj_problem_difficulty"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
            
            <el-select 
              v-model="filterTag" 
              placeholder="筛选知识点" 
              clearable 
              size="small"
              @change="handleFilterChange"
              class="filter-select"
            >
              <el-option label="全部知识点" value="" />
              <el-option
                v-for="tag in knowledgeTagOptions"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
          </div>
          
          <div class="filter-right">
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
        @row-click="handlePractice"
          :row-class-name="getRowClassName"
      >
        <el-table-column label="题号" align="center" width="100">
          <template #default="scope">
            <el-link type="primary" :underline="false" @click.stop="handlePractice(scope.row)">
              #{{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>

        <el-table-column label="题目标题" :show-overflow-tooltip="true" min-width="250">
          <template #default="scope">
            <el-link type="primary" :underline="false" @click.stop="handlePractice(scope.row)">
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

        <el-table-column label="通过率" align="center" width="120">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.acceptRate || 0"
              :color="getProgressColor(scope.row.acceptRate)"
              :stroke-width="8"
            >
              <span style="font-size: 12px;">{{ scope.row.acceptRate || 0 }}%</span>
            </el-progress>
          </template>
        </el-table-column>

        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            <span style="color: #909399;">{{ scope.row.submitCount || 0 }}</span>
            /
            <span style="color: #67c23a; font-weight: bold;">{{ scope.row.acceptCount || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" align="center" width="120" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              icon="View"
              @click.stop="handleDetail(scope.row)"
            >
              查看详情
            </el-button>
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
            @click="handlePractice(problem)"
          >
            <div class="card-header">
              <div class="problem-id">#{{ problem.id }}</div>
              <div class="difficulty-badge">
                <dict-tag :options="oj_problem_difficulty" :value="problem.difficulty" />
              </div>
            </div>
            
            <div class="card-content">
              <h3 class="problem-title" :title="problem.title">{{ problem.title }}</h3>
              
              <div class="problem-meta">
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
                <div class="stat-row">
                  <div class="stat-item">
                    <span class="stat-label">通过率</span>
                    <div class="progress-wrapper">
                      <el-progress
                        :percentage="problem.acceptRate || 0"
                        :stroke-width="6"
                        :show-text="false"
                        :color="getProgressColor(problem.acceptRate)"
                      />
                      <span class="progress-text">{{ problem.acceptRate || 0 }}%</span>
                    </div>
                  </div>
                </div>
                
                <div class="stat-row">
                  <div class="stat-item">
                    <span class="stat-label">提交数</span>
                    <span class="stat-value">{{ problem.submitCount || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">通过数</span>
                    <span class="stat-value success">{{ problem.acceptCount || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="card-actions">
              <el-button type="primary" size="small" @click.stop="handlePractice(problem)" class="practice-btn">
                <el-icon><CaretRight /></el-icon>
                开始练习
              </el-button>
              <el-button size="small" @click.stop="handleDetail(problem)" class="detail-btn">
                查看详情
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="!loading && problemList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Search /></el-icon>
          <p class="empty-text">没有找到符合条件的题目</p>
          <el-button type="primary" @click="resetFilters">清除筛选条件</el-button>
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
      
      <!-- 测试用例列表（仅显示样例） -->
      <el-divider>样例展示</el-divider>
      <el-table 
        :data="detailData.testCases?.filter((tc: any) => tc.isSample === '1')" 
        border 
        :style="{ width: '100%' }"
      >
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="输入数据" prop="inputData" :show-overflow-tooltip="true">
          <template #default="scope">
            <div style="white-space: pre-wrap">{{ scope.row.inputData }}</div>
          </template>
        </el-table-column>
        <el-table-column label="输出数据" prop="outputData" :show-overflow-tooltip="true">
          <template #default="scope">
            <div style="white-space: pre-wrap">{{ scope.row.outputData }}</div>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handlePractice(detailData)">去练习</el-button>
          <el-button @click="detailDialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, getCurrentInstance, toRefs } from 'vue';
import { useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import { listProblem, getProblemDetail } from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { getAllKnowledgeTags } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { List, Collection, CaretRight, Search, Grid } from '@element-plus/icons-vue';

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
const filterDifficulty = ref('');
const filterTag = ref('');

// 监听 showSearch 变化，通知父组件
watch(showSearch, (val) => {
  emit('update:showSearch', val);
});

// 知识点标签选项
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() =>
  knowledgeTagList.value?.map(tag => tag?.tagName).filter(Boolean) || []
);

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
    problemType: '1', // 只查询系统题库
    status: '1', // 只查询已通过审核的题目
    knowledgeTag: undefined
  },
  rules: {}
});

const { queryParams } = toRefs(data);

const detailData = ref<ProblemVO>({} as ProblemVO);

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  try {
    // 合并父组件传递的搜索参数和筛选条件
    const params = {
      ...queryParams.value,
      title: props.searchParams.title,
      difficulty: props.searchParams.difficulty ? Number(props.searchParams.difficulty) : 
                  filterDifficulty.value ? Number(filterDifficulty.value) : undefined,
      knowledgeTag: filterTag.value || undefined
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

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

/** 获取通过率进度条颜色 */
const getProgressColor = (rate: number) => {
  if (rate >= 70) return '#67c23a';
  if (rate >= 40) return '#e6a23c';
  return '#f56c6c';
};

/** 加载知识点标签列表 */
const loadKnowledgeTags = async () => {
  try {
    const res = await getAllKnowledgeTags();
    knowledgeTagList.value = res.data || [];
  } catch (error) {
    console.error('加载知识点标签失败', error);
  }
};

/** 切换视图模式 */
const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'table' ? 'grid' : 'table';
  proxy?.$modal.msgSuccess(`已切换到${viewMode.value === 'table' ? '表格' : '网格'}视图`);
};

/** 筛选条件变化 */
const handleFilterChange = () => {
  queryParams.value.pageNum = 1; // 重置到第一页
  getList();
};

/** 重置筛选条件 */
const resetFilters = () => {
  filterDifficulty.value = '';
  filterTag.value = '';
  handleFilterChange();
};

/** 获取表格行类名 */
const getRowClassName = ({ row }: { row: ProblemVO }) => {
  const rate = row.acceptRate || 0;
  if (rate >= 70) return 'high-rate-row';
  if (rate >= 40) return 'medium-rate-row';
  return 'low-rate-row';
};

onMounted(() => {
  getList();
  loadKnowledgeTags();
});
</script>

<style scoped lang="scss">
@use '@/assets/styles/teacher-problem.scss';

// ========== 系统题库卡片样式 ==========
.system-problem-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  
  :deep(.el-card__header) {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
            background: rgba(103, 194, 58, 0.8);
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
    
    .filter-toolbar {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      padding: 16px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      
      .filter-left {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        
        .filter-select {
          min-width: 120px;
          
          :deep(.el-input__wrapper) {
            background: rgba(255, 255, 255, 0.9);
            border-radius: 6px;
          }
        }
      }
      
      .filter-right {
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
    
    :deep(.high-rate-row) {
      background-color: rgba(103, 194, 58, 0.05);
      
      &:hover td {
        background-color: rgba(103, 194, 58, 0.1) !important;
      }
    }
    
    :deep(.medium-rate-row) {
      background-color: rgba(230, 162, 60, 0.05);
      
      &:hover td {
        background-color: rgba(230, 162, 60, 0.1) !important;
      }
    }
    
    :deep(.low-rate-row) {
      background-color: rgba(245, 108, 108, 0.05);
      
      &:hover td {
        background-color: rgba(245, 108, 108, 0.1) !important;
      }
    }
    
    :deep(.el-table__row) {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: scale(1.01);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }
    }
  }
}

// ========== 网格视图样式 ==========
.grid-view {
  .problem-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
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
        background: linear-gradient(90deg, var(--el-color-success), var(--el-color-primary));
        transform: scaleX(0);
        transition: transform 0.3s ease;
      }
      
      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        border-color: var(--el-color-success);
        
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
          color: var(--el-color-success);
          background: var(--el-color-success-light-9);
          padding: 4px 12px;
          border-radius: 12px;
        }
        
        .difficulty-badge {
          .el-tag {
            border-radius: 12px;
            font-weight: 500;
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
          
          .stat-row {
            display: flex;
            justify-content: space-between;
            
            .stat-item {
              display: flex;
              align-items: center;
              gap: 8px;
              
              .stat-label {
                font-size: 12px;
                color: var(--el-text-color-secondary);
                font-weight: 500;
                min-width: 50px;
              }
              
              .progress-wrapper {
                display: flex;
                align-items: center;
                gap: 8px;
                flex: 1;
                
                .el-progress {
                  flex: 1;
                }
                
                .progress-text {
                  font-size: 12px;
                  font-weight: 600;
                  color: var(--el-text-color-primary);
                  min-width: 35px;
                  text-align: right;
                }
              }
              
              .stat-value {
                font-size: 14px;
                font-weight: 600;
                color: var(--el-text-color-primary);
                
                &.success {
                  color: var(--el-color-success);
                }
              }
            }
          }
        }
      }
      
      .card-actions {
  display: flex;
        gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
        
        .practice-btn {
          flex: 1;
          background: linear-gradient(135deg, var(--el-color-success) 0%, #67c23a 100%);
          border: none;
          border-radius: 8px;
          font-weight: 500;
          
          &:hover {
            background: linear-gradient(135deg, #85ce61 0%, #67c23a 100%);
            transform: translateY(-2px);
          }
        }
        
        .detail-btn {
          border-radius: 8px;
          border: 1px solid var(--el-border-color);
          
          &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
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
      color: var(--el-text-color-disabled);
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .empty-text {
      font-size: 16px;
      margin-bottom: 20px;
      color: var(--el-text-color-secondary);
    }
    
    .el-button {
      border-radius: 8px;
      padding: 12px 24px;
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
  .system-problem-card {
    :deep(.el-card__header) {
      .filter-toolbar {
        flex-direction: column;
        align-items: stretch;
        
        .filter-left {
          justify-content: center;
        }
        
        .filter-right {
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
          
          .practice-btn,
          .detail-btn {
            width: 100%;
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
  .system-problem-card {
    :deep(.el-card__header) {
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
    }
  }
  
  .problem-card-item {
    background: var(--el-bg-color-overlay);
    border-color: var(--el-border-color-darker);
    
    &:hover {
      border-color: var(--el-color-success);
    }
  }
}
</style>
