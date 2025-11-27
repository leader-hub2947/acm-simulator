<template>
  <div>
    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-alert
              title="待审核列表"
              type="info"
              description="这里展示您申请加入系统题库且正在等待管理员审核的题目"
              :closable="false"
              show-icon
            />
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
        :data="problemList"
      >
        <el-table-column label="题目ID" align="center" width="80">
          <template #default="scope">
            <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
              {{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column
          label="题目标题"
          align="center"
          :show-overflow-tooltip="true"
          width="200"
        >
          <template #default="scope">
            <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="难度" align="center" prop="difficulty" width="100">
          <template #default="scope">
            <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
          </template>
        </el-table-column>
        <el-table-column label="知识点" align="center" width="150">
          <template #default="scope">
            <el-tag v-if="scope.row.knowledgeTags && scope.row.knowledgeTags.length > 0" size="small">
              {{ scope.row.knowledgeTags[0] }}
            </el-tag>
            <span v-if="scope.row.knowledgeTags && scope.row.knowledgeTags.length > 1" style="color: #909399; margin-left: 5px;">
              +{{ scope.row.knowledgeTags.length - 1 }}
            </span>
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
          class-name="small-padding fixed-width"
        >
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button
                link
                type="primary"
                icon="View"
                @click="handleDetail(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="撤回申请" placement="top">
              <el-button
                link
                type="danger"
                icon="RefreshLeft"
                @click="handleWithdraw(scope.row)"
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
      <el-table :data="detailData.testCases" border style="width: 100%">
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
import { listProblem, getProblemDetail, updateProblem } from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { useRouter } from 'vue-router';

// 接收父组件传递的搜索参数
const props = defineProps<{
  searchParams: {
    title?: string;
    difficulty?: string;
  };
}>();

const emit = defineEmits<{
  (e: 'update:showSearch', value: boolean): void;
}>();

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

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
  // 合并父组件传递的搜索参数
  const params = {
    ...queryParams.value,
    title: props.searchParams.title,
    difficulty: props.searchParams.difficulty
  };
  const res = await listProblem(params);
  problemList.value = res.rows;
  total.value = res.total;
  loading.value = false;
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

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.mb-\[10px\] {
  margin-bottom: 10px;
}

:deep(.el-alert) {
  width: 100%;
}
</style>

