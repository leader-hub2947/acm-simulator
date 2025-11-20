<template>
  <div class="p-2">
    <el-card shadow="hover">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold; font-size: 16px;">
            <el-icon style="vertical-align: middle; margin-right: 5px;"><Document /></el-icon>
            我的考试
          </span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="examList"
        border
        stripe
        highlight-current-row
        style="width: 100%"
      >
        <!-- 考试名称 -->
        <el-table-column label="考试名称" min-width="250">
          <template #default="scope">
            <div>
              <div style="margin-bottom: 5px;">
                <el-tag :type="getExamTypeTagType(scope.row.examType)" size="small" style="margin-right: 8px;">
                  {{ getExamTypeLabel(scope.row.examType) }}
                </el-tag>
                <el-tag :type="getStatusTagType(scope.row)" size="small">
                  {{ getStatusLabel(scope.row) }}
                </el-tag>
              </div>
              <div style="font-weight: bold; font-size: 14px;">
                {{ scope.row.title }}
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 时间 -->
        <el-table-column label="时间" align="center" width="200">
          <template #default="scope">
            <div>
              <div style="margin-bottom: 3px;">
                <el-icon style="vertical-align: middle;"><Clock /></el-icon>
                {{ formatDateTime(scope.row.startTime) }}
              </div>
              <div style="color: #909399; font-size: 12px;">
                <el-icon style="vertical-align: middle;"><Timer /></el-icon>
                {{ scope.row.duration }} 分钟
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 出题教师 -->
        <el-table-column label="出题教师" align="center" width="120">
          <template #default="scope">
            <div style="display: flex; align-items: center; justify-content: center;">
              <el-icon style="margin-right: 5px;"><User /></el-icon>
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
        <el-table-column label="状态" align="center" width="150">
          <template #default="scope">
            <div>
              <div style="margin-bottom: 3px;">
                <el-tag :type="getStatusTagType(scope.row)" size="small">
                  {{ getStatusLabel(scope.row) }}
                </el-tag>
              </div>
              <!-- 已完成显示得分 -->
              <div v-if="scope.row.studentExamStatus === '2'" style="font-size: 14px; font-weight: bold; color: #409eff;">
                得分: {{ scope.row.studentScore !== undefined ? scope.row.studentScore : '-' }} 分
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" align="center" width="120" fixed="right">
          <template #default="scope">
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
              <el-icon style="vertical-align: middle;"><VideoPlay /></el-icon>
              开始
            </el-button>
            
            <!-- 已完成：查看按钮 -->
            <el-button
              v-else-if="getActionType(scope.row) === 'view'"
              type="success"
              size="small"
              @click="handleViewExam(scope.row)"
            >
              <el-icon style="vertical-align: middle;"><View /></el-icon>
              查看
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

const data = reactive<PageData<any, any>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10
  },
  rules: {}
});

const { queryParams } = toRefs(data);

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
.p-2 {
  padding: 10px;
}

:deep(.el-table__row) {
  &:hover {
    background-color: #f5f7fa;
  }
}
</style>

