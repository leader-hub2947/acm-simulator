<template>
  <div class="p-2">
    <el-card v-loading="loading" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>考试详情</span>
          <div class="float-right">
            <el-button v-hasPermi="['edu:exam:edit']" icon="Edit" plain type="primary" @click="handleEdit">编辑</el-button>
            <el-button icon="Back" plain @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="考试ID">{{ examData.id }}</el-descriptions-item>
        <el-descriptions-item label="考试标题">{{ examData.title }}</el-descriptions-item>
        <el-descriptions-item label="考试类型">
          <dict-tag :options="exam_type" :value="examData.examType" />
        </el-descriptions-item>
        <el-descriptions-item label="考试状态">
          <el-tag v-if="examData.examStatus === '0'" type="info">未开始</el-tag>
          <el-tag v-else-if="examData.examStatus === '1'" type="success">进行中</el-tag>
          <el-tag v-else-if="examData.examStatus === '2'" type="warning">已结束</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ parseTime(examData.startTime) }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ parseTime(examData.endTime) }}</el-descriptions-item>
        <el-descriptions-item label="考试时长">{{ examData.duration }} 分钟</el-descriptions-item>
        <el-descriptions-item label="总分">{{ examData.totalScore }}</el-descriptions-item>
        <el-descriptions-item label="及格分数">{{ examData.passScore }}</el-descriptions-item>
        <el-descriptions-item label="是否公开">
          <dict-tag :options="sys_yes_no" :value="examData.isPublic" />
        </el-descriptions-item>
        <el-descriptions-item label="允许查看答案">
          <dict-tag :options="sys_yes_no" :value="examData.allowViewAnswer" />
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ parseTime(examData.createTime) }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="考试说明">{{ examData.description || '暂无说明' }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="备注">{{ examData.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 题目列表 -->
    <el-card v-loading="problemLoading" class="mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>考试题目 ({{ problemList.length }} 题)</span>
          <div class="float-right">
            <el-button v-hasPermi="['edu:exam:problem']" icon="Edit" plain size="small" type="primary" @click="handleManageProblems">管理题目</el-button>
          </div>
        </div>
      </template>

      <el-table :data="problemList" border>
        <el-table-column align="center" label="序号" type="index" width="60" />
        <el-table-column align="center" label="题目ID" prop="problemId" width="100" />
        <el-table-column align="center" label="题目标题" prop="problemTitle" show-overflow-tooltip />
        <el-table-column align="center" label="难度" prop="problemDifficulty" width="100">
          <template #default="scope">
            <dict-tag :options="problem_difficulty" :value="scope.row.problemDifficulty?.toString()" />
          </template>
        </el-table-column>
        <el-table-column align="center" label="分值" prop="score" width="100" />
        <el-table-column align="center" label="排序" prop="sortOrder" width="100" />
      </el-table>
    </el-card>

    <!-- 学生列表 -->
    <el-card v-loading="studentLoading" class="mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>参考学生 ({{ studentList.length }} 人)</span>
          <div class="float-right">
            <el-button v-hasPermi="['edu:exam:student']" icon="User" plain size="small" type="primary" @click="handleManageStudents">管理学生</el-button>
            <el-button v-hasPermi="['edu:exam:score']" icon="DataAnalysis" plain size="small" type="success" @click="handleViewScore">成绩统计</el-button>
          </div>
        </div>
      </template>

      <el-table :data="studentList" border>
        <el-table-column align="center" label="排名" prop="ranking" width="80" />
        <el-table-column align="center" label="学号" prop="studentNo" width="150" />
        <el-table-column align="center" label="姓名" prop="userName" width="120" />
        <el-table-column align="center" label="班级" prop="className" show-overflow-tooltip />
        <el-table-column align="center" label="考试状态" prop="examStatus" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.examStatus === '0'" type="info">未开始</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '1'" type="warning">进行中</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '2'" type="success">已提交</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="总分" prop="totalScore" width="100" />
        <el-table-column align="center" label="提交时间" prop="submitTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.submitTime ? parseTime(scope.row.submitTime) : '-' }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script lang="ts" setup name="ExamDetail">
import { getExam, getExamProblems, getExamStudents } from '@/api/oj/exam';
import type { ExamVO, ExamProblemVO, ExamStudentVO } from '@/api/oj/exam/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const { exam_type, sys_yes_no, problem_difficulty } = toRefs<any>(proxy?.useDict('oj_exam_type', 'sys_yes_no', 'oj_problem_difficulty'));

const loading = ref(true);
const problemLoading = ref(true);
const studentLoading = ref(true);

const examData = ref<ExamVO>({
  id: '',
  title: '',
  examType: '2'
});

const problemList = ref<ExamProblemVO[]>([]);
const studentList = ref<ExamStudentVO[]>([]);

/** 获取考试详情 */
const getExamDetail = async () => {
  loading.value = true;
  const examId = route.params.id as string;
  const res = await getExam(examId);
  examData.value = res.data;
  loading.value = false;
};

/** 获取考试题目列表 */
const getProblemList = async () => {
  problemLoading.value = true;
  const examId = route.params.id as string;
  const res = await getExamProblems(examId);
  problemList.value = res.data;
  problemLoading.value = false;
};

/** 获取考试学生列表 */
const getStudentList = async () => {
  studentLoading.value = true;
  const examId = route.params.id as string;
  const res = await getExamStudents(examId);
  studentList.value = res.data;
  studentLoading.value = false;
};

/** 编辑按钮 */
const handleEdit = () => {
  router.push(`/exam/edit/${examData.value.id}`);
};

/** 返回按钮 */
const handleBack = () => {
  router.push('/exam');
};

/** 管理题目 */
const handleManageProblems = () => {
  router.push(`/exam/${examData.value.id}/problems`);
};

/** 管理学生 */
const handleManageStudents = () => {
  router.push(`/exam/${examData.value.id}/students`);
};

/** 查看成绩 */
const handleViewScore = () => {
  router.push(`/exam/${examData.value.id}/score`);
};

onMounted(() => {
  getExamDetail();
  getProblemList();
  getStudentList();
});
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

