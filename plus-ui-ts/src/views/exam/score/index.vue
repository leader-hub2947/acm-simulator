<template>
  <div class="p-2">
    <el-card shadow="hover">
          <template #header>
            <div class="card-header">
          <span>考试成绩统计 - {{ examTitle }}</span>
          <div class="float-right">
            <el-button v-hasPermi="['edu:exam:score']" icon="Refresh" plain type="primary" @click="handleCalculateScore">重新计算成绩</el-button>
            <el-button v-hasPermi="['edu:exam:export']" icon="Download" plain type="success" @click="handleExportScore">导出成绩</el-button>
            <el-button icon="Back" plain @click="handleBack">返回</el-button>
          </div>
            </div>
          </template>

      <!-- 统计概览 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="总参考人数" :value="statistics.totalStudents">
            <template #suffix>人</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已提交人数" :value="statistics.submittedStudents">
            <template #suffix>人</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均分" :value="statistics.averageScore" :precision="2">
            <template #suffix>分</template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="及格率" :value="statistics.passRate" :precision="2">
            <template #suffix>%</template>
          </el-statistic>
        </el-col>
      </el-row>

      <el-divider />

      <!-- 成绩列表 -->
      <el-table v-loading="loading" :data="scoreList" border>
        <el-table-column align="center" label="排名" prop="ranking" width="80">
          <template #default="scope">
            <el-tag v-if="scope.row.ranking === 1" effect="dark" type="danger">
              <el-icon><Trophy /></el-icon>
              {{ scope.row.ranking }}
            </el-tag>
            <el-tag v-else-if="scope.row.ranking === 2" effect="dark" type="warning">
              <el-icon><Medal /></el-icon>
              {{ scope.row.ranking }}
            </el-tag>
            <el-tag v-else-if="scope.row.ranking === 3" effect="dark" type="success">
              <el-icon><Medal /></el-icon>
              {{ scope.row.ranking }}
            </el-tag>
            <span v-else>{{ scope.row.ranking }}</span>
          </template>
        </el-table-column>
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
        <el-table-column align="center" label="总分" prop="totalScore" width="100">
          <template #default="scope">
            <span :class="{ 'pass-score': scope.row.totalScore >= examPassScore, 'fail-score': scope.row.totalScore < examPassScore }">
              {{ scope.row.totalScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="开始时间" prop="startTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.startTime ? parseTime(scope.row.startTime) : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="提交时间" prop="submitTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.submitTime ? parseTime(scope.row.submitTime) : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="用时" prop="duration" width="100">
          <template #default="scope">
            <span>{{ calculateDuration(scope.row.startTime, scope.row.submitTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="120">
          <template #default="scope">
            <el-button v-hasPermi="['edu:exam:query']" link type="primary" @click="handleViewDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
        </el-card>

    <!-- 成绩分布图表 -->
    <el-row :gutter="20" class="mt-4">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>成绩分布</span>
          </template>
          <div ref="scoreChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>提交状态统计</span>
          </template>
          <div ref="statusChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 学生答题详情对话框 -->
    <el-dialog v-model="detailDialogVisible" :title="`${currentStudent.userName} - 答题详情`" width="1000px">
      <el-table :data="studentSubmissions" border>
        <el-table-column align="center" label="题目" prop="problemTitle" show-overflow-tooltip />
        <el-table-column align="center" label="提交状态" prop="submitStatus" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.submitStatus === '5'" type="success">通过</el-tag>
            <el-tag v-else-if="scope.row.submitStatus === '0'" type="info">等待判题</el-tag>
            <el-tag v-else-if="scope.row.submitStatus === '1'" type="primary">判题中</el-tag>
            <el-tag v-else type="danger">{{ getStatusText(scope.row.submitStatus) }}</el-tag>
              </template>
            </el-table-column>
        <el-table-column align="center" label="得分" prop="score" width="100" />
        <el-table-column align="center" label="语言" prop="language" width="100" />
        <el-table-column align="center" label="运行时间" prop="executeTime" width="120">
          <template #default="scope">{{ scope.row.executeTime }}ms</template>
            </el-table-column>
        <el-table-column align="center" label="内存" prop="executeMemory" width="120">
          <template #default="scope">{{ scope.row.executeMemory }}KB</template>
            </el-table-column>
        <el-table-column align="center" label="提交时间" prop="createTime" width="180">
          <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
            </el-table-column>
          </el-table>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="ExamScore">
import { getExam, getRanking, calculateScore } from '@/api/oj/exam';
import { listSubmission } from '@/api/oj/submission';
import type { ExamVO, ExamStudentVO } from '@/api/oj/exam/types';
import type { SubmissionVO } from '@/api/oj/submission/types';
import * as echarts from 'echarts';
import { Trophy, Medal } from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const loading = ref(true);
const examTitle = ref('');
const examPassScore = ref(60);
const scoreList = ref<ExamStudentVO[]>([]);
const detailDialogVisible = ref(false);
const currentStudent = ref<ExamStudentVO>({} as ExamStudentVO);
const studentSubmissions = ref<SubmissionVO[]>([]);

const scoreChartRef = ref<HTMLDivElement>();
const statusChartRef = ref<HTMLDivElement>();

const statistics = ref({
  totalStudents: 0,
  submittedStudents: 0,
  averageScore: 0,
  passRate: 0
});

/** 获取考试信息 */
const getExamInfo = async () => {
  const examId = route.params.id as string;
  const res = await getExam(examId);
  examTitle.value = res.data.title;
  examPassScore.value = res.data.passScore || 60;
};

/** 获取成绩列表 */
const getScoreList = async () => {
  loading.value = true;
  const examId = route.params.id as string;
  const res = await getRanking(examId);
  scoreList.value = res.data;
  calculateStatistics();
  loading.value = false;

  // 渲染图表
  nextTick(() => {
    renderScoreChart();
    renderStatusChart();
  });
};

/** 计算统计数据 */
const calculateStatistics = () => {
  statistics.value.totalStudents = scoreList.value.length;
  statistics.value.submittedStudents = scoreList.value.filter(s => s.examStatus === '2').length;

  if (statistics.value.submittedStudents > 0) {
    const totalScore = scoreList.value.filter(s => s.examStatus === '2').reduce((sum, s) => sum + (s.totalScore || 0), 0);
    statistics.value.averageScore = totalScore / statistics.value.submittedStudents;

    const passCount = scoreList.value.filter(s => s.examStatus === '2' && (s.totalScore || 0) >= examPassScore.value).length;
    statistics.value.passRate = (passCount / statistics.value.submittedStudents) * 100;
  }
};

/** 渲染成绩分布图表 */
const renderScoreChart = () => {
  if (!scoreChartRef.value) return;

  const chart = echarts.init(scoreChartRef.value);
  
  // 分数段统计
  const scoreRanges = {
    '0-59': 0,
    '60-69': 0,
    '70-79': 0,
    '80-89': 0,
    '90-100': 0
  };

  scoreList.value.filter(s => s.examStatus === '2').forEach(student => {
    const score = student.totalScore || 0;
    if (score < 60) scoreRanges['0-59']++;
    else if (score < 70) scoreRanges['60-69']++;
    else if (score < 80) scoreRanges['70-79']++;
    else if (score < 90) scoreRanges['80-89']++;
    else scoreRanges['90-100']++;
  });

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: Object.keys(scoreRanges)
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [{
      data: Object.values(scoreRanges),
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
      }
    }]
  };

  chart.setOption(option);
};

/** 渲染状态统计图表 */
const renderStatusChart = () => {
  if (!statusChartRef.value) return;

  const chart = echarts.init(statusChartRef.value);

  const statusCount = {
    '未开始': scoreList.value.filter(s => s.examStatus === '0').length,
    '进行中': scoreList.value.filter(s => s.examStatus === '1').length,
    '已提交': scoreList.value.filter(s => s.examStatus === '2').length
  };

  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [{
        name: '提交状态',
        type: 'pie',
        radius: '50%',
      data: [
        { value: statusCount['未开始'], name: '未开始' },
        { value: statusCount['进行中'], name: '进行中' },
        { value: statusCount['已提交'], name: '已提交' }
      ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
    }]
  };

  chart.setOption(option);
};

/** 计算用时 */
const calculateDuration = (startTime: string, submitTime: string) => {
  if (!startTime || !submitTime) return '-';

  const start = new Date(startTime).getTime();
  const end = new Date(submitTime).getTime();
  const duration = end - start;

  const hours = Math.floor(duration / (1000 * 60 * 60));
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}时${minutes}分`;
};

/** 获取状态文本 */
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    '0': '等待判题',
    '1': '判题中',
    '2': '编译错误',
    '3': '运行错误',
    '4': '答案错误',
    '5': '通过',
    '6': '超时',
    '7': '超内存'
  };
  return statusMap[status] || '未知';
};

/** 查看详情 */
const handleViewDetail = async (row: ExamStudentVO) => {
  currentStudent.value = row;
  detailDialogVisible.value = true;

  // 加载学生提交记录
  const examId = route.params.id as string;
  const res = await listSubmission({
    examId: Number(examId),
    userId: row.userId,
    pageNum: 1,
    pageSize: 100
  });
  studentSubmissions.value = res.rows;
};

/** 重新计算成绩 */
const handleCalculateScore = async () => {
  await proxy?.$modal.confirm('确认重新计算所有学生的成绩吗？');
    const examId = route.params.id as string;
    await calculateScore(examId);
  proxy?.$modal.msgSuccess('成绩计算成功');
  await getScoreList();
};

/** 导出成绩 */
const handleExportScore = () => {
  const examId = route.params.id;
  proxy?.$download(
    `edu/exam/${examId}/score/export`,
    {},
    `exam_score_${examId}_${new Date().getTime()}.xlsx`
  );
};

/** 返回按钮 */
const handleBack = () => {
  router.push(`/exam/detail/${route.params.id}`);
};

onMounted(() => {
  getExamInfo();
  getScoreList();
});
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pass-score {
  color: #67c23a;
  font-weight: bold;
}

.fail-score {
  color: #f56c6c;
  font-weight: bold;
}
</style>
