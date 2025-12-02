<template>
  <div class="student-exam-container">
    <el-card class="exam-main-card" shadow="hover">
      <template #header>
        <div class="header-content">
          <div class="header-title">
            <el-icon><Document /></el-icon>
            我的考试
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab" class="exam-tabs" @tab-change="handleTabChange">
        <!-- 全部考试 -->
        <el-tab-pane label="全部" name="all">
          <div class="exam-table">
      <el-table
        v-loading="loading"
              :data="filteredExamList"
        border
        stripe
        style="width: 100%"
      >
        <!-- 考试名称 -->
              <el-table-column label="考试名称" min-width="280">
          <template #default="scope">
                  <div class="exam-name-cell">
                    <div class="exam-tags">
                      <el-tag :type="getExamTypeTagType(scope.row.examType)" size="small">
                  {{ getExamTypeLabel(scope.row.examType) }}
                </el-tag>
                <el-tag :type="getStatusTagType(scope.row)" size="small">
                  {{ getStatusLabel(scope.row) }}
                </el-tag>
              </div>
                    <div class="exam-title">
                {{ scope.row.title }}
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 时间 -->
              <el-table-column label="考试时间" align="center" width="200">
          <template #default="scope">
                  <div class="exam-time-cell">
                    <div class="time-item">
                      <el-icon><Clock /></el-icon>
                {{ formatDateTime(scope.row.startTime) }}
              </div>
                    <div class="time-item duration-text">
                      <el-icon><Timer /></el-icon>
                {{ scope.row.duration }} 分钟
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 出题教师 -->
        <el-table-column label="出题教师" align="center" width="120">
          <template #default="scope">
                  <div class="teacher-cell">
                    <el-icon><User /></el-icon>
              {{ scope.row.creatorName || '未知' }}
            </div>
          </template>
        </el-table-column>

        <!-- 题目数 -->
        <el-table-column label="题目数" align="center" width="100">
          <template #default="scope">
            <el-tag type="info" size="small">
              {{ scope.row.problemCount || 0 }} 题
            </el-tag>
          </template>
        </el-table-column>

        <!-- 状态 -->
              <el-table-column label="我的状态" align="center" width="150">
          <template #default="scope">
                  <div class="status-cell">
                <el-tag :type="getStatusTagType(scope.row)" size="small">
                  {{ getStatusLabel(scope.row) }}
                </el-tag>
              <!-- 已完成显示得分 -->
                    <div v-if="scope.row.studentExamStatus === '2'" class="score-text">
                      得分: <span class="score-number">{{ scope.row.studentScore !== undefined ? scope.row.studentScore : '-' }}</span> 分
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" align="center" width="120" fixed="right">
          <template #default="scope">
                  <div class="action-buttons">
            <!-- 未开始：置灰按钮 -->
            <el-button
              v-if="getActionType(scope.row) === 'notStarted'"
              type="info"
              plain
              disabled
              size="small"
            >
              未开始
            </el-button>
            
            <!-- 进行中：开始按钮 -->
            <el-button
              v-else-if="getActionType(scope.row) === 'start'"
              type="primary"
              size="small"
              @click="handleStartExam(scope.row)"
            >
                      <el-icon><VideoPlay /></el-icon>
              开始
            </el-button>
            
            <!-- 已完成：查看按钮 -->
            <el-button
              v-else-if="getActionType(scope.row) === 'view'"
              type="success"
              size="small"
              @click="handleViewExam(scope.row)"
            >
                      <el-icon><View /></el-icon>
                      查看
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-container">
              <pagination
                v-show="total > 0"
                v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize"
                :total="total"
                @pagination="getList"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 即将开始 -->
        <el-tab-pane label="即将开始" name="upcoming">
          <div class="exam-table">
            <el-table
              v-loading="loading"
              :data="filteredExamList"
              border
              stripe
              style="width: 100%"
            >
              <!-- 考试名称 -->
              <el-table-column label="考试名称" min-width="280">
                <template #default="scope">
                  <div class="exam-name-cell">
                    <div class="exam-tags">
                      <el-tag :type="getExamTypeTagType(scope.row.examType)" size="small">
                        {{ getExamTypeLabel(scope.row.examType) }}
                      </el-tag>
                      <el-tag type="info" size="small">
                        未开始
                      </el-tag>
                    </div>
                    <div class="exam-title">
                      {{ scope.row.title }}
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 时间 -->
              <el-table-column label="考试时间" align="center" width="200">
                <template #default="scope">
                  <div class="exam-time-cell">
                    <div class="time-item">
                      <el-icon><Clock /></el-icon>
                      {{ formatDateTime(scope.row.startTime) }}
                    </div>
                    <div class="time-item duration-text">
                      <el-icon><Timer /></el-icon>
                      {{ scope.row.duration }} 分钟
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 出题教师 -->
              <el-table-column label="出题教师" align="center" width="120">
                <template #default="scope">
                  <div class="teacher-cell">
                    <el-icon><User /></el-icon>
                    {{ scope.row.creatorName || '未知' }}
                  </div>
                </template>
              </el-table-column>

              <!-- 题目数 -->
              <el-table-column label="题目数" align="center" width="100">
                <template #default="scope">
                  <el-tag type="info" size="small">
                    {{ scope.row.problemCount || 0 }} 题
                  </el-tag>
                </template>
              </el-table-column>

              <!-- 操作 -->
              <el-table-column label="操作" align="center" width="120" fixed="right">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button type="info" plain disabled size="small">
                      未开始
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-container">
              <pagination
                v-show="total > 0"
                v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize"
                :total="total"
                @pagination="getList"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 进行中 -->
        <el-tab-pane label="进行中" name="ongoing">
          <div class="exam-table">
            <el-table
              v-loading="loading"
              :data="filteredExamList"
              border
              stripe
              style="width: 100%"
            >
              <!-- 考试名称 -->
              <el-table-column label="考试名称" min-width="280">
                <template #default="scope">
                  <div class="exam-name-cell">
                    <div class="exam-tags">
                      <el-tag :type="getExamTypeTagType(scope.row.examType)" size="small">
                        {{ getExamTypeLabel(scope.row.examType) }}
                      </el-tag>
                      <el-tag type="warning" size="small">
                        进行中
                      </el-tag>
                    </div>
                    <div class="exam-title">
                      {{ scope.row.title }}
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 时间 -->
              <el-table-column label="考试时间" align="center" width="200">
                <template #default="scope">
                  <div class="exam-time-cell">
                    <div class="time-item">
                      <el-icon><Clock /></el-icon>
                      {{ formatDateTime(scope.row.startTime) }}
                    </div>
                    <div class="time-item duration-text">
                      <el-icon><Timer /></el-icon>
                      {{ scope.row.duration }} 分钟
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 出题教师 -->
              <el-table-column label="出题教师" align="center" width="120">
                <template #default="scope">
                  <div class="teacher-cell">
                    <el-icon><User /></el-icon>
                    {{ scope.row.creatorName || '未知' }}
                  </div>
                </template>
              </el-table-column>

              <!-- 题目数 -->
              <el-table-column label="题目数" align="center" width="100">
                <template #default="scope">
                  <el-tag type="info" size="small">
                    {{ scope.row.problemCount || 0 }} 题
                  </el-tag>
                </template>
              </el-table-column>

              <!-- 操作 -->
              <el-table-column label="操作" align="center" width="120" fixed="right">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button
                      type="primary"
                      size="small"
                      @click="handleStartExam(scope.row)"
                    >
                      <el-icon><VideoPlay /></el-icon>
                      {{ scope.row.studentExamStatus === '1' ? '继续' : '开始' }}
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-container">
              <pagination
                v-show="total > 0"
                v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize"
                :total="total"
                @pagination="getList"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 已结束 -->
        <el-tab-pane label="已结束" name="finished">
          <div class="exam-table">
            <el-table
              v-loading="loading"
              :data="filteredExamList"
              border
              stripe
              style="width: 100%"
            >
              <!-- 考试名称 -->
              <el-table-column label="考试名称" min-width="280">
                <template #default="scope">
                  <div class="exam-name-cell">
                    <div class="exam-tags">
                      <el-tag :type="getExamTypeTagType(scope.row.examType)" size="small">
                        {{ getExamTypeLabel(scope.row.examType) }}
                      </el-tag>
                      <el-tag :type="scope.row.studentExamStatus === '2' ? 'success' : 'info'" size="small">
                        {{ scope.row.studentExamStatus === '2' ? '已完成' : '已结束' }}
                      </el-tag>
                    </div>
                    <div class="exam-title">
                      {{ scope.row.title }}
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 时间 -->
              <el-table-column label="考试时间" align="center" width="200">
                <template #default="scope">
                  <div class="exam-time-cell">
                    <div class="time-item">
                      <el-icon><Clock /></el-icon>
                      {{ formatDateTime(scope.row.startTime) }}
                    </div>
                    <div class="time-item duration-text">
                      <el-icon><Timer /></el-icon>
                      {{ scope.row.duration }} 分钟
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 出题教师 -->
              <el-table-column label="出题教师" align="center" width="120">
                <template #default="scope">
                  <div class="teacher-cell">
                    <el-icon><User /></el-icon>
                    {{ scope.row.creatorName || '未知' }}
                  </div>
                </template>
              </el-table-column>

              <!-- 题目数 -->
              <el-table-column label="题目数" align="center" width="100">
                <template #default="scope">
                  <el-tag type="info" size="small">
                    {{ scope.row.problemCount || 0 }} 题
                  </el-tag>
                </template>
              </el-table-column>

              <!-- 得分 -->
              <el-table-column label="我的得分" align="center" width="150">
                <template #default="scope">
                  <div class="status-cell">
                    <div v-if="scope.row.studentExamStatus === '2'" class="score-text">
                      <span class="score-number">{{ scope.row.studentScore !== undefined ? scope.row.studentScore : '-' }}</span> 分
                    </div>
                    <div v-else style="color: #909399;">
                      未参加
                    </div>
                  </div>
                </template>
              </el-table-column>

              <!-- 操作 -->
              <el-table-column label="操作" align="center" width="120" fixed="right">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button
                      type="success"
                      size="small"
                      @click="handleViewExam(scope.row)"
                    >
                      <el-icon><View /></el-icon>
              查看
            </el-button>
                  </div>
          </template>
        </el-table-column>
      </el-table>

            <div class="pagination-container">
      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup name="StudentExam" lang="ts">
import { getStudentExamList, startExam } from '@/api/oj/exam';
import type { StudentExamVO } from '@/api/oj/exam/types';
import { useRouter } from 'vue-router';
import { Document, Clock, Timer, User, VideoPlay, View } from '@element-plus/icons-vue';
import { parseTime } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_exam_type } = toRefs<any>(proxy?.useDict('oj_exam_type'));
const router = useRouter();

const examList = ref<StudentExamVO[]>([]);
const loading = ref(true);
const total = ref(0);
const activeTab = ref('all'); // 当前激活的标签页

const data = reactive<PageData<any, any>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10
  },
  rules: {}
});

const { queryParams } = toRefs(data);

/** 根据标签页过滤考试列表 */
const filteredExamList = computed(() => {
  if (activeTab.value === 'all') {
    return examList.value;
  } else if (activeTab.value === 'upcoming') {
    // 未开始：examStatus === '0'
    return examList.value.filter(exam => exam.examStatus === '0');
  } else if (activeTab.value === 'ongoing') {
    // 进行中：examStatus === '1' 且学生未完成
    return examList.value.filter(exam => exam.examStatus === '1' && exam.studentExamStatus !== '2');
  } else if (activeTab.value === 'finished') {
    // 已结束：examStatus === '2' 或学生已完成
    return examList.value.filter(exam => exam.examStatus === '2' || exam.studentExamStatus === '2');
  }
  return examList.value;
});

/** 标签页切换 */
const handleTabChange = (tabName: string) => {
  activeTab.value = tabName;
  // 切换标签页时重置分页
  queryParams.value.pageNum = 1;
};

/** 查询考试列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getStudentExamList(queryParams.value);
    examList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取考试列表失败', error);
    proxy?.$modal.msgError('获取考试列表失败');
  } finally {
    loading.value = false;
  }
};

/** 获取考试类型标签类型 */
const getExamTypeTagType = (examType: string) => {
  const typeMap: Record<string, any> = {
    '1': 'primary',   // 练习
    '2': 'warning',   // 考试
    '3': 'danger'     // 竞赛
  };
  return typeMap[examType] || 'info';
};

/** 获取考试类型标签 */
const getExamTypeLabel = (examType: string) => {
  const typeMap: Record<string, string> = {
    '1': '练习',
    '2': '考试',
    '3': '竞赛'
  };
  return typeMap[examType] || '未知';
};

/** 获取状态标签 */
const getStatusLabel = (row: StudentExamVO) => {
  // 如果学生已提交
  if (row.studentExamStatus === '2') {
    return '已完成';
  }
  // 如果学生正在进行
  if (row.studentExamStatus === '1') {
    return '进行中';
  }
  // 根据考试的整体状态判断
  if (row.examStatus === '0') {
    return '未开始';
  }
  if (row.examStatus === '1') {
    return '进行中';
  }
  if (row.examStatus === '2') {
    return '已结束';
  }
  return '未知';
};

/** 获取状态标签类型 */
const getStatusTagType = (row: StudentExamVO) => {
  if (row.studentExamStatus === '2') {
    return 'success'; // 已完成
  }
  if (row.studentExamStatus === '1') {
    return 'warning'; // 进行中
  }
  if (row.examStatus === '0') {
    return 'info'; // 未开始
  }
  if (row.examStatus === '1') {
    return 'warning'; // 进行中
  }
  if (row.examStatus === '2') {
    return 'info'; // 已结束
  }
  return 'info';
};

/** 获取操作类型 */
const getActionType = (row: StudentExamVO): 'notStarted' | 'start' | 'view' => {
  // 如果学生已完成
  if (row.studentExamStatus === '2') {
    return 'view';
  }
  // 如果学生正在进行中
  if (row.studentExamStatus === '1') {
    return 'start';
  }
  // 如果考试未开始
  if (row.examStatus === '0') {
    return 'notStarted';
  }
  // 如果考试进行中
  if (row.examStatus === '1') {
    return 'start';
  }
  // 如果考试已结束
  if (row.examStatus === '2') {
    // 如果学生没参加，显示查看（但可能没有分数）
    return 'view';
  }
  return 'notStarted';
};

/** 格式化日期时间 */
const formatDateTime = (dateTime: string | undefined) => {
  if (!dateTime) return '-';
  return parseTime(dateTime, '{y}-{m}-{d} {h}:{i}');
};

/** 开始考试 */
const handleStartExam = async (row: StudentExamVO) => {
  try {
    // 如果学生还没开始考试，先调用开始接口
    if (row.studentExamStatus !== '1') {
      await startExam(row.id);
      proxy?.$modal.msgSuccess('开始考试');
    }
    // 跳转到考试答题页面
    router.push({
      path: `/exam/room/${row.id}`
    });
  } catch (error) {
    console.error('开始考试失败', error);
    proxy?.$modal.msgError('开始考试失败');
  }
};

/** 查看考试 */
const handleViewExam = (row: StudentExamVO) => {
  // 跳转到考试详情页面
  router.push({
    path: `/exam/detail/${row.id}`
  });
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/student-exam.scss';
</style>

