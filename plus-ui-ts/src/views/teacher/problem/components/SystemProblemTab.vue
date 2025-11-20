<template>
  <div>
    <!-- 题目列表 -->
    <el-card shadow="hover">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold; font-size: 16px;">系统题库</span>
          <el-tag type="info" size="small">
            共 {{ total }} 道题目
          </el-tag>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="problemList"
        border
        stripe
        highlight-current-row
        @row-click="handlePractice"
        style="cursor: pointer;"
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
        style="width: 100%"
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
import { listProblem, getProblemDetail } from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { getAllKnowledgeTags } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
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

// 知识点标签选项
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() =>
  knowledgeTagList.value.map(tag => tag.tagName)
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
    // 合并父组件传递的搜索参数
    const params = {
      ...queryParams.value,
      title: props.searchParams.title,
      difficulty: props.searchParams.difficulty
    };
    const res = await listProblem(params);
    problemList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取题目列表失败', error);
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

onMounted(() => {
  getList();
  loadKnowledgeTags();
});
</script>

