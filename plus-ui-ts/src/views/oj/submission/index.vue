<template>
  <div class="p-2">
    <transition
      :enter-active-class="proxy?.animate.searchAnimate.enter"
      :leave-active-class="proxy?.animate.searchAnimate.leave"
    >
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="题目ID" prop="problemId">
              <el-input
                v-model="queryParams.problemId"
                placeholder="请输入题目ID"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="用户ID" prop="userId">
              <el-input
                v-model="queryParams.userId"
                placeholder="请输入用户ID"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="编程语言" prop="language">
              <el-select v-model="queryParams.language" placeholder="请选择编程语言" clearable>
                <el-option
                  v-for="item in languageOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option label="待判题" value="0" />
                <el-option label="判题中" value="1" />
                <el-option label="通过" value="2" />
                <el-option label="错误" value="3" />
                <el-option label="超时" value="4" />
                <el-option label="内存超限" value="5" />
                <el-option label="编译错误" value="6" />
                <el-option label="运行错误" value="7" />
                <el-option label="系统错误" value="8" />
              </el-select>
            </el-form-item>
            <el-form-item label="提交类型" prop="submitType">
              <el-select v-model="queryParams.submitType" placeholder="请选择提交类型" clearable>
                <el-option label="练习" value="1" />
                <el-option label="考试" value="2" />
                <el-option label="竞赛" value="3" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['edu:submission:remove']"
              type="danger"
              plain
              :disabled="multiple"
              icon="Delete"
              @click="handleDelete"
            >
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['edu:submission:export']"
              type="warning"
              plain
              icon="Download"
              @click="handleExport"
            >
              导出
            </el-button>
          </el-col>
          <right-toolbar
            v-model:showSearch="showSearch"
            @queryTable="getList"
          ></right-toolbar>
        </el-row>
      </template>

      <el-table
        v-loading="loading"
        border
        :data="submissionList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="提交ID" align="center" prop="id" width="80" />
        <el-table-column label="题目ID" align="center" prop="problemId" width="80" />
        <el-table-column label="题目标题" align="center" prop="problemTitle" :show-overflow-tooltip="true" width="200" />
        <el-table-column label="用户" align="center" prop="userName" width="120" />
        <el-table-column label="语言" align="center" width="100">
          <template #default="scope">
            {{ getLanguageLabel(scope.row.language) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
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
        <el-table-column label="提交类型" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.submitType === '1'" type="success">练习</el-tag>
            <el-tag v-else-if="scope.row.submitType === '2'" type="warning">考试</el-tag>
            <el-tag v-else-if="scope.row.submitType === '3'" type="danger">竞赛</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" align="center" prop="createTime" width="160" />

        <el-table-column
          label="操作"
          fixed="right"
          width="150"
          class-name="small-padding fixed-width"
        >
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button
                v-hasPermi="['edu:submission:query']"
                link
                type="primary"
                icon="View"
                @click="handleDetail(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['edu:submission:remove']"
                link
                type="danger"
                icon="Delete"
                @click="handleDelete(scope.row)"
              ></el-button>
            </el-tooltip>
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
    </el-card>

    <!-- 提交详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      title="提交详情"
      width="900px"
      append-to-body
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="提交ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="题目">
          {{ detailData.problemTitle }}(ID: {{ detailData.problemId }})
        </el-descriptions-item>
        <el-descriptions-item label="用户">{{ detailData.userName }}</el-descriptions-item>
        <el-descriptions-item label="语言">
          {{ getLanguageLabel(detailData.language) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(detailData.status)" size="small">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="得分">{{ detailData.score || 0 }}</el-descriptions-item>
        <el-descriptions-item label="运行时间">
          {{ detailData.runTime ? detailData.runTime + 'ms' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="内存消耗">
          {{ detailData.runMemory ? detailData.runMemory + 'KB' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="通过用例" :span="2">
          {{ detailData.passedCases || 0 }}/{{ detailData.totalCases || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="提交时间" :span="2">
          {{ detailData.createTime }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider>提交代码</el-divider>
      <div class="code-view">
        <pre><code>{{ detailData.code }}</code></pre>
      </div>

      <div v-if="detailData.errorMessage">
        <el-divider>错误信息</el-divider>
        <el-alert
          :title="detailData.errorMessage"
          type="error"
          :closable="false"
        />
      </div>

      <div v-if="detailData.judgeDetail">
        <el-divider>测试用例详情</el-divider>
        <el-table :data="parseJudgeDetail(detailData.judgeDetail)" border>
          <el-table-column label="用例" align="center" width="60">
            <template #default="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="状态" align="center" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === '2' ? 'success' : 'danger'" size="small">
                {{ getStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="运行时间" align="center" width="100">
            <template #default="scope">
              {{ scope.row.runTime ? scope.row.runTime + 'ms' : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="得分" align="center" prop="score" width="80" />
          <el-table-column label="错误信息" prop="errorMessage" :show-overflow-tooltip="true" />
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="Submission" lang="ts">
import { listSubmission, getSubmission, delSubmission } from '@/api/oj/submission';
import { SubmissionVO, SubmissionQuery, LANGUAGE_OPTIONS, JUDGE_STATUS_MAP } from '@/api/oj/practice/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const submissionList = ref<SubmissionVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const detailDialog = reactive<DialogOption>({
  visible: false
});

const detailData = ref<SubmissionVO>({} as SubmissionVO);

const queryParams = ref<SubmissionQuery>({
  pageNum: 1,
  pageSize: 10,
  problemId: undefined,
  userId: undefined,
  language: undefined,
  status: undefined,
  submitType: undefined
});

const languageOptions = LANGUAGE_OPTIONS;

/** 查询提交记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSubmission(queryParams.value);
  submissionList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: SubmissionVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 查看详情 */
const handleDetail = async (row: SubmissionVO) => {
  const res = await getSubmission(row.id);
  detailData.value = res.data;
  detailDialog.visible = true;
};

/** 删除按钮操作 */
const handleDelete = async (row?: SubmissionVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除提交记录编号为"' + _ids + '"的数据项？');
  await delSubmission(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.$modal.confirm('是否确认导出所有提交记录数据项？').then(() => {
    proxy?.$download(
      'edu/submission/export',
      {
        ...queryParams.value
      },
      `submission_${new Date().getTime()}.xlsx`
    );
  });
};

// 解析判题详情
const parseJudgeDetail = (judgeDetail: string) => {
  try {
    return JSON.parse(judgeDetail);
  } catch {
    return [];
  }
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
</script>

<style scoped lang="scss">
.code-view {
  max-height: 500px;
  overflow-y: auto;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 10px;

  pre {
    margin: 0;

    code {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 14px;
      line-height: 1.5;
    }
  }
}
</style>

