<template>
  <div class="exam-room">
    <!-- 考试信息栏 -->
    <el-card shadow="hover" class="mb-4">
      <div class="exam-info">
        <div class="exam-title">{{ examInfo.title }}</div>
        <el-divider />
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="info-item">
              <span class="label">考试类型：</span>
              <el-tag v-if="examInfo.examType === '1'" type="primary">练习</el-tag>
              <el-tag v-else-if="examInfo.examType === '2'" type="success">考试</el-tag>
              <el-tag v-else-if="examInfo.examType === '3'" type="danger">竞赛</el-tag>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="info-item">
              <span class="label">考试时长：</span>
              <span class="value">{{ examInfo.duration }} 分钟</span>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="info-item">
              <span class="label">剩余时间：</span>
              <span class="value countdown">{{ remainingTime }}</span>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="info-item">
              <el-button type="danger" @click="handleSubmitExam">提交考试</el-button>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <el-row :gutter="20">
      <!-- 题目列表 -->
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <span>题目列表</span>
          </template>
          <div class="problem-list">
            <div
              v-for="(problem, index) in problemList"
              :key="problem.id"
              :class="['problem-item', { active: currentProblemIndex === index }]"
              @click="selectProblem(index)"
            >
              <span class="problem-number">{{ index + 1 }}.</span>
              <span class="problem-title">{{ problem.problemTitle }}</span>
              <el-tag v-if="problem.status === 'accepted'" size="small" type="success">AC</el-tag>
              <el-tag v-else-if="problem.status === 'attempted'" size="small" type="warning">尝试</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 答题区域 -->
      <el-col :span="18">
        <el-card v-if="currentProblem" shadow="hover">
          <template #header>
            <div class="problem-header">
              <span>{{ currentProblemIndex + 1 }}. {{ currentProblem.problemTitle }}</span>
              <el-tag v-if="currentProblem.problemDifficulty === 1" type="success">简单</el-tag>
              <el-tag v-else-if="currentProblem.problemDifficulty === 2" type="warning">中等</el-tag>
              <el-tag v-else-if="currentProblem.problemDifficulty === 3" type="danger">困难</el-tag>
            </div>
          </template>

          <!-- 这里可以复用练习模块的代码编辑器组件 -->
          <div class="problem-content">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="题目描述" name="description">
                <div v-html="currentProblem.description" class="problem-desc"></div>
              </el-tab-pane>
              <el-tab-pane label="代码编辑" name="code">
                <div class="code-editor-container">
                  <el-select v-model="currentLanguage" class="mb-2" placeholder="选择编程语言" style="width: 200px">
                    <el-option label="C" value="C" />
                    <el-option label="C++" value="C++" />
                    <el-option label="Java" value="Java" />
                    <el-option label="Python" value="Python" />
                  </el-select>
                  <el-input
                    v-model="currentCode"
                    :rows="20"
                    placeholder="在此输入代码..."
                    type="textarea"
                    class="code-input"
                  />
                  <div class="mt-2">
                    <el-button type="primary" @click="submitCode">提交代码</el-button>
                    <el-button @click="testCode">运行测试</el-button>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="提交记录" name="submissions">
                <el-empty v-if="submissions.length === 0" description="暂无提交记录" />
                <el-table v-else :data="submissions">
                  <el-table-column label="提交时间" prop="createTime" width="180" />
                  <el-table-column label="语言" prop="language" width="100" />
                  <el-table-column label="状态" prop="status" width="120">
                    <template #default="scope">
                      <el-tag v-if="scope.row.status === '5'" type="success">通过</el-tag>
                      <el-tag v-else type="danger">{{ scope.row.status }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="得分" prop="score" width="80" />
                  <el-table-column label="运行时间" prop="runTime" width="100">
                    <template #default="scope">{{ scope.row.runTime }}ms</template>
                  </el-table-column>
                  <el-table-column label="内存" prop="runMemory" width="100">
                    <template #default="scope">{{ scope.row.runMemory }}KB</template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup name="ExamRoom">
import { getExam, getExamProblems, getExamStatus, startExam, submitExam } from '@/api/oj/exam';
import { submitPracticeCode as submitProblemCode } from '@/api/oj/practice';
import type { ExamVO, ExamProblemVO } from '@/api/oj/exam/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const examInfo = ref<ExamVO>({} as ExamVO);
const problemList = ref<ExamProblemVO[]>([]);
const currentProblemIndex = ref<number>(0);
const currentProblem = ref<ExamProblemVO | null>(null);
const remainingTime = ref<string>('00:00:00');
const activeTab = ref<string>('description');
const currentLanguage = ref<string>('C++');
const currentCode = ref<string>('');
const submissions = ref<any[]>([]);
let timer: any = null;

/** 选择题目 */
const selectProblem = (index: number) => {
  currentProblemIndex.value = index;
  currentProblem.value = problemList.value[index];
  // 加载该题目的提交记录
  loadSubmissions();
};

/** 加载提交记录 */
const loadSubmissions = () => {
  // TODO: 调用API加载提交记录
  submissions.value = [];
};

/** 提交代码 */
const submitCode = async () => {
  if (!currentCode.value.trim()) {
    proxy?.$modal.msgWarning('请输入代码');
    return;
  }

  try {
    const examId = route.params.id as string;
    await submitProblemCode({
      problemId: currentProblem.value?.problemId,
      language: currentLanguage.value,
      code: currentCode.value,
      submitType: '2', // 考试
      examId: Number(examId)
    });
    proxy?.$modal.msgSuccess('提交成功');
    // 刷新提交记录
    loadSubmissions();
  } catch (error) {
    console.error(error);
  }
};

/** 运行测试 */
const testCode = () => {
  proxy?.$modal.msgInfo('测试功能开发中...');
};

/** 提交考试 */
const handleSubmitExam = async () => {
  await proxy?.$modal.confirm('确认提交考试吗？提交后将无法再修改答案。');
  try {
    const examId = route.params.id as string;
    await submitExam(examId);
    proxy?.$modal.msgSuccess('考试提交成功');
    router.push('/exam');
  } catch (error) {
    console.error(error);
  }
};

/** 计算剩余时间 */
const calculateRemainingTime = () => {
  if (!examInfo.value.startTime || !examInfo.value.duration) {
    return;
  }

  const startTime = new Date(examInfo.value.startTime).getTime();
  const duration = examInfo.value.duration * 60 * 1000; // 转换为毫秒
  const endTime = startTime + duration;
  const now = Date.now();
  const remaining = endTime - now;

  if (remaining <= 0) {
    remainingTime.value = '00:00:00';
    clearInterval(timer);
    handleSubmitExam();
    return;
  }

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

  remainingTime.value = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

/** 初始化 */
onMounted(async () => {
  const examId = route.params.id as string;

  // 加载考试信息
  const examRes = await getExam(examId);
  examInfo.value = examRes.data;

  // 加载题目列表
  const problemRes = await getExamProblems(examId);
  problemList.value = problemRes.data;

  if (problemList.value.length > 0) {
    selectProblem(0);
  }

  // 开始考试
  await startExam(examId);

  // 启动倒计时
  timer = setInterval(calculateRemainingTime, 1000);
  calculateRemainingTime();
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});
</script>

<style lang="scss" scoped>
.exam-room {
  padding: 20px;

  .exam-info {
    .exam-title {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 10px;
    }

    .info-item {
      .label {
        font-weight: bold;
        margin-right: 8px;
      }

      .countdown {
        font-size: 18px;
        font-weight: bold;
        color: #f56c6c;
      }
    }
  }

  .problem-list {
    .problem-item {
      padding: 12px;
      margin-bottom: 8px;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background-color: #f5f7fa;
      }

      &.active {
        border-color: #409eff;
        background-color: #ecf5ff;
      }

      .problem-number {
        font-weight: bold;
        margin-right: 8px;
      }

      .problem-title {
        flex: 1;
      }
    }
  }

  .problem-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .code-editor-container {
    .code-input {
      font-family: 'Courier New', Courier, monospace;

      :deep(textarea) {
        font-family: 'Courier New', Courier, monospace;
      }
    }
  }

  .problem-desc {
    line-height: 1.8;
    font-size: 14px;

    :deep(pre) {
      background-color: #f5f7fa;
      padding: 12px;
      border-radius: 4px;
      overflow-x: auto;
    }
  }
}
</style>

