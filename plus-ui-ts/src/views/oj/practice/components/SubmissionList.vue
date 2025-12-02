<template>
  <div class="submission-list">
    <el-table
      v-loading="loading"
      :data="submissionList"
      border
      style="width: 100%"
    >
      <el-table-column label="提交ID" align="center" prop="id" width="80" />
      <el-table-column label="语言" align="center" prop="language" width="100">
        <template #default="scope">
          {{ getLanguageLabel(scope.row.language) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="120">
        <template #default="scope">
          <el-tag 
            :type="getStatusType(scope.row.status)" 
            size="default"
            effect="dark"
            class="status-tag"
          >
            {{ getStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="运行时间" align="center" width="100">
        <template #default="scope">
          {{ scope.row.runTime ? scope.row.runTime + 'ms' : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="内存" align="center" width="100">
        <template #default="scope">
          {{ scope.row.runMemory ? scope.row.runMemory + 'KB' : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="通过用例" align="center" width="100">
        <template #default="scope">
          {{ scope.row.passedCases || 0 }}/{{ scope.row.totalCases || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="得分" align="center" prop="score" width="80" />
      <el-table-column label="提交时间" align="center" prop="createTime" width="160" />
      <el-table-column label="操作" align="center" width="120" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="View"
            @click="handleViewCode(scope.row)"
          >
            查看代码
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

    <!-- 代码查看对话框 -->
    <el-dialog
      v-model="codeDialog.visible"
      title="提交代码"
      width="800px"
      append-to-body
    >
      <div class="code-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="提交ID">{{ currentSubmission.id }}</el-descriptions-item>
          <el-descriptions-item label="语言">
            {{ getLanguageLabel(currentSubmission.language) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag 
              :type="getStatusType(currentSubmission.status)" 
              size="default"
              effect="dark"
              class="status-tag"
            >
              {{ getStatusLabel(currentSubmission.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="得分">
            {{ currentSubmission.score || 0 }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <el-divider>代码</el-divider>
      <div class="code-view">
        <pre><code>{{ currentSubmission.code }}</code></pre>
      </div>

      <div v-if="currentSubmission.errorMessage" class="error-message">
        <el-divider>错误信息</el-divider>
        <el-alert
          :title="currentSubmission.errorMessage"
          type="error"
          :closable="false"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="SubmissionList">
import { ref, onMounted } from 'vue';
import { getMySubmissions } from '@/api/oj/practice';
import { SubmissionVO, LANGUAGE_OPTIONS, JUDGE_STATUS_MAP } from '@/api/oj/practice/types';

interface Props {
  problemId?: number;
}

const props = defineProps<Props>();

const loading = ref(true);
const submissionList = ref<SubmissionVO[]>([]);
const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10
});

const codeDialog = ref({
  visible: false
});

const currentSubmission = ref<SubmissionVO>({} as SubmissionVO);

// 获取提交记录列表
const getList = async () => {
  // 如果传入了problemId但值为0或undefined，跳过查询
  if (props.problemId !== undefined && (!props.problemId || props.problemId === 0)) {
    loading.value = false;
    return;
  }
  
  loading.value = true;
  try {
    const res = await getMySubmissions(props.problemId, queryParams.value);
    submissionList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取提交记录失败', error);
  } finally {
    loading.value = false;
  }
};

// 查看代码
const handleViewCode = (row: SubmissionVO) => {
  currentSubmission.value = row;
  codeDialog.value.visible = true;
};

// 获取语言标签
const getLanguageLabel = (language: string) => {
  const option = LANGUAGE_OPTIONS.find(item => item.value === language);
  return option?.label || language;
};

// 获取状态标签
const getStatusLabel = (status: string) => {
  return JUDGE_STATUS_MAP[status]?.label || '未知';
};

// 获取状态类型
const getStatusType = (status: string) => {
  return JUDGE_STATUS_MAP[status]?.type || 'info';
};

onMounted(() => {
  getList();
});

// 暴露刷新方法给父组件
defineExpose({
  refresh: getList
});
</script>

<style scoped lang="scss">
.submission-list {
  // 状态标签优化
  :deep(.status-tag) {
    font-weight: 600;
    font-size: 13px;
    padding: 0 12px;
    height: 26px;
    line-height: 24px;
    border: none;
    letter-spacing: 0.3px;
    
    // 成功状态
    &.el-tag--success {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      color: #ffffff;
      box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
    }
    
    // 危险状态（错误）
    &.el-tag--danger {
      background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      color: #ffffff;
      box-shadow: 0 2px 4px rgba(245, 108, 108, 0.3);
    }
    
    // 信息状态（待判题、判题中）
    &.el-tag--info {
      background: linear-gradient(135deg, #909399 0%, #b1b3b8 100%);
      color: #ffffff;
      box-shadow: 0 2px 4px rgba(144, 147, 153, 0.3);
    }
    
    // 警告状态
    &.el-tag--warning {
      background: linear-gradient(135deg, #e6a23c 0%, #f0b95c 100%);
      color: #ffffff;
      box-shadow: 0 2px 4px rgba(230, 162, 60, 0.3);
    }
  }

  // 表格样式优化
  :deep(.el-table) {
    .el-table__cell {
      padding: 12px 0;
    }
    
    // 表头样式
    thead {
      .el-table__cell {
        background: #fafafa;
        color: #606266;
        font-weight: 600;
        font-size: 13px;
      }
    }
    
    // 表格行样式
    tbody {
      .el-table__row {
        transition: all 0.2s;
        
        &:hover {
          background: #f5f7fa;
        }
      }
    }
  }

  .code-info {
    margin-bottom: 20px;
  }

  .code-view {
    max-height: 500px;
    overflow-y: auto;
    background: #f5f7fa;
    border-radius: 6px;
    padding: 16px;
    border: 1px solid #e4e7ed;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: #dcdfe6;
      border-radius: 3px;

      &:hover {
        background: #c0c4cc;
      }
    }

    pre {
      margin: 0;

      code {
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.6;
        color: #303133;
      }
    }
  }

  .error-message {
    margin-top: 20px;
    
    :deep(.el-alert) {
      border-radius: 6px;
    }
  }
}
</style>

