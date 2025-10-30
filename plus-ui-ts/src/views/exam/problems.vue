<template>
  <div class="p-2">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>管理考试题目 - {{ examTitle }}</span>
          <div class="float-right">
            <el-button icon="Plus" plain type="primary" @click="handleSelectProblems">从题库选择题目</el-button>
            <el-button icon="Back" plain @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="problemList" border>
        <el-table-column align="center" label="序号" type="index" width="60" />
        <el-table-column align="center" label="题目ID" prop="problemId" width="100" />
        <el-table-column align="center" label="题目标题" prop="problemTitle" show-overflow-tooltip />
        <el-table-column align="center" label="难度" prop="problemDifficulty" width="100">
          <template #default="scope">
            <dict-tag :options="problem_difficulty" :value="scope.row.problemDifficulty?.toString()" />
          </template>
        </el-table-column>
        <el-table-column align="center" label="分值" prop="score" width="150">
          <template #default="scope">
            <el-input-number 
              v-model="scope.row.score" 
              :min="0" 
              :max="999" 
              :precision="2" 
              :step="1"
              size="small"
              @change="handleScoreChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column align="center" label="排序" prop="sortOrder" width="120">
          <template #default="scope">
            <el-input-number 
              v-model="scope.row.sortOrder" 
              :min="1" 
              :max="9999" 
              :step="1"
              size="small"
              @change="handleSortChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="100">
          <template #default="scope">
            <el-button icon="Delete" link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="problemList.length > 0" class="mt-4">
        <el-alert :closable="false" title="提示：可直接修改题目分值和排序，修改后自动保存" type="info" />
      </div>
    </el-card>

    <!-- 选择题目对话框 -->
    <el-dialog v-model="selectDialogVisible" :close-on-click-modal="false" title="从题库选择题目" width="1000px" @close="handleDialogClose">
      <el-form :inline="true" :model="queryParams" label-width="68px">
        <el-form-item label="题目标题" prop="title">
          <el-input v-model="queryParams.title" clearable placeholder="请输入题目标题" style="width: 200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="难度" prop="difficulty">
          <el-select v-model="queryParams.difficulty" clearable placeholder="请选择难度" style="width: 150px">
            <el-option label="简单" value="1" />
            <el-option label="中等" value="2" />
            <el-option label="困难" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="章节" prop="chapter">
          <el-input v-model="queryParams.chapter" clearable placeholder="请输入章节" style="width: 200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        ref="problemTableRef"
        v-loading="selectLoading"
        :data="availableProblemList"
        :row-key="(row: any) => row.id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column :reserve-selection="true" align="center" type="selection" width="55" />
        <el-table-column align="center" label="题目ID" prop="id" width="100" />
        <el-table-column align="center" label="题目标题" prop="title" show-overflow-tooltip />
        <el-table-column align="center" label="难度" prop="difficulty" width="100">
          <template #default="scope">
            <dict-tag :options="problem_difficulty" :value="scope.row.difficulty?.toString()" />
          </template>
        </el-table-column>
        <el-table-column align="center" label="章节" prop="chapter" width="120" />
        <el-table-column align="center" label="通过率" prop="acceptRate" width="100">
          <template #default="scope">
            <span>{{ scope.row.acceptRate }}%</span>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNum" :total="total" @pagination="getProblemList" />

      <template #footer>
        <el-button @click="selectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmSelect">确定 (已选 {{ selectedProblems.length }} 题)</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="ExamProblems">
import { getExam, getExamProblems, addExamProblems, delExamProblem, updateExamProblem } from '@/api/oj/exam';
import { listProblem } from '@/api/oj/problem';
import type { ExamProblemVO } from '@/api/oj/exam/types';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const { problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));

const loading = ref(true);
const selectLoading = ref(false);
const selectDialogVisible = ref(false);

const examTitle = ref('');
const problemList = ref<ExamProblemVO[]>([]);
const availableProblemList = ref<ProblemVO[]>([]);
const selectedProblems = ref<ProblemVO[]>([]);
const total = ref(0);

const problemTableRef = ref<any>();

const queryParams = ref<ProblemQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  difficulty: undefined,
  chapter: undefined,
  problemType: '1', // 只查询系统题库
  status: '1' // 只查询已通过审核的题目
});

/** 获取考试信息 */
const getExamInfo = async () => {
  const examId = route.params.id as string;
  const res = await getExam(examId);
  examTitle.value = res.data.title;
};

/** 获取考试题目列表 */
const getExamProblemList = async () => {
  loading.value = true;
  const examId = route.params.id as string;
  const res = await getExamProblems(examId);
  problemList.value = res.data;
  loading.value = false;
};

/** 获取题库列表 */
const getProblemList = async () => {
  selectLoading.value = true;
  const res = await listProblem(queryParams.value);
  availableProblemList.value = res.rows;
  total.value = res.total;
  selectLoading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getProblemList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    title: undefined,
    difficulty: undefined,
    chapter: undefined,
    problemType: '1',
    status: '1'
  };
  handleQuery();
};

/** 选择题目 */
const handleSelectProblems = () => {
  selectDialogVisible.value = true;
  getProblemList();
};

/** 选择改变 */
const handleSelectionChange = (selection: ProblemVO[]) => {
  selectedProblems.value = selection;
};

/** 确认选择 */
const handleConfirmSelect = async () => {
  if (selectedProblems.value.length === 0) {
    proxy?.$modal.msgWarning('请至少选择一道题目');
    return;
  }

  const examId = route.params.id as string;
  const problemIds = selectedProblems.value.map(item => item.id as number);

  await addExamProblems(examId, problemIds);
  proxy?.$modal.msgSuccess('添加成功（已存在的题目已自动跳过），默认分值为10分');
  selectDialogVisible.value = false;
  await getExamProblemList();
};

/** 对话框关闭 */
const handleDialogClose = () => {
  selectedProblems.value = [];
  problemTableRef.value?.clearSelection();
};

/** 更新分值 */
const handleScoreChange = async (row: ExamProblemVO) => {
  try {
    await updateExamProblem(row.id, { score: row.score });
    proxy?.$modal.msgSuccess('分值更新成功');
  } catch (error) {
    proxy?.$modal.msgError('分值更新失败');
    await getExamProblemList(); // 刷新数据
  }
};

/** 更新排序 */
const handleSortChange = async (row: ExamProblemVO) => {
  try {
    await updateExamProblem(row.id, { sortOrder: row.sortOrder });
    proxy?.$modal.msgSuccess('排序更新成功');
  } catch (error) {
    proxy?.$modal.msgError('排序更新失败');
    await getExamProblemList(); // 刷新数据
  }
};

/** 删除题目 */
const handleDelete = async (row: ExamProblemVO) => {
  await proxy?.$modal.confirm('是否确认删除该题目？');
  const examId = route.params.id as string;
  await delExamProblem(examId, row.problemId);
  proxy?.$modal.msgSuccess('删除成功');
  await getExamProblemList();
};

/** 返回按钮 */
const handleBack = () => {
  router.push(`/exam/detail/${route.params.id}`);
};

onMounted(() => {
  getExamInfo();
  getExamProblemList();
});
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

