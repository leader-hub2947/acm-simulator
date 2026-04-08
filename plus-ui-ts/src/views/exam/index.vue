<template>
  <div class="teacher-exam-container">
    <!-- 统计图表区域 -->
    <el-row :gutter="16" class="charts-section">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card" v-loading="chartLoading">
          <template #header>
            <div class="card-header">
              <span class="card-title">考试类型分布</span>
            </div>
          </template>
          <div ref="examTypeChartRef" class="chart-wrapper" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card" v-loading="chartLoading">
          <template #header>
            <div class="card-header">
              <span class="card-title">考试状态分布</span>
            </div>
          </template>
          <div ref="examStatusChartRef" class="chart-wrapper" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 考试列表区域 -->
    <el-card shadow="hover" class="exam-list-card">
      <template #header>
        <div class="list-header">
          <div class="header-title">
            <el-icon><List /></el-icon>
            <span>考试列表</span>
          </div>
          <div class="header-actions">
            <el-select
              v-model="queryParams.examStatus"
              clearable
              placeholder="筛选状态"
              style="width: 150px; margin-right: 12px"
              @change="handleQuery"
            >
              <el-option label="未开始" value="0" />
              <el-option label="进行中" value="1" />
              <el-option label="已结束" value="2" />
            </el-select>
            <el-input
              v-model="queryParams.title"
              placeholder="搜索考试标题"
              style="width: 240px; margin-right: 12px"
              clearable
              @keyup.enter="handleQuery"
              @clear="handleQuery"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button v-hasPermi="['exam:add']" icon="Plus" type="primary" @click="handleAdd">新增考试</el-button>
          </div>
        </div>
      </template>

      <!-- 考试卡片列表 -->
      <div v-loading="loading" class="exam-cards-container">
        <div v-if="examList.length > 0" class="exam-cards-grid">
          <div v-for="exam in examList" :key="exam.id" class="exam-card-item">
            <div class="exam-card-header">
              <div class="exam-title">
                <el-icon class="title-icon"><Document /></el-icon>
                <span class="title-text" @click="handleDetail(exam)">{{ exam.title }}</span>
              </div>
              <div class="exam-status">
                <el-tag v-if="exam.examStatus === '0'" type="info" effect="plain">未开始</el-tag>
                <el-tag v-else-if="exam.examStatus === '1'" type="success" effect="plain">进行中</el-tag>
                <el-tag v-else-if="exam.examStatus === '2'" type="warning" effect="plain">已结束</el-tag>
              </div>
            </div>
            
            <div class="exam-card-body">
              <div class="exam-info-row">
                <div class="info-item">
                  <el-icon><Clock /></el-icon>
                  <span>{{ parseTime(exam.startTime, '{y}-{m}-{d} {h}:{i}') }}</span>
                </div>
                <div class="info-item">
                  <el-icon><Timer /></el-icon>
                  <span>{{ exam.duration }}分钟</span>
                </div>
              </div>
              
              <div class="exam-info-row">
                <div class="info-item">
                  <el-icon><Medal /></el-icon>
                  <span>总分: {{ exam.totalScore }}</span>
                </div>
                <div class="info-item">
                  <dict-tag :options="exam_type" :value="exam.examType" />
                </div>
              </div>
              
              <div v-if="exam.description" class="exam-description">
                {{ exam.description }}
              </div>
            </div>
            
            <div class="exam-card-footer">
              <el-button-group class="action-buttons">
                <el-tooltip content="查看详情" placement="top">
                  <el-button v-hasPermi="['exam:query']" size="small" icon="View" @click="handleDetail(exam)" />
                </el-tooltip>
                <el-tooltip content="编辑" placement="top">
                  <el-button v-hasPermi="['exam:edit']" size="small" icon="Edit" @click="handleUpdate(exam)" />
                </el-tooltip>
                <el-tooltip content="管理题目" placement="top">
                  <el-button v-hasPermi="['exam:edit']" size="small" icon="Document" @click="handleManageProblems(exam)" />
                </el-tooltip>
                <el-tooltip content="管理学生" placement="top">
                  <el-button v-hasPermi="['exam:student']" size="small" icon="User" @click="handleManageStudents(exam)" />
                </el-tooltip>
              </el-button-group>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无考试数据" />
      </div>

      <pagination v-show="total > 0" v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNum" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script lang="ts" setup name="Exam">
import { delExam, listExam } from '@/api/oj/exam';
import type { ExamQuery, ExamVO } from '@/api/oj/exam/types';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { useRouter } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { exam_type, sys_yes_no } = toRefs<any>(proxy?.useDict('oj_exam_type', 'sys_yes_no'));
const router = useRouter();

// 图表引用
const examTypeChartRef = ref<HTMLElement>();
const examStatusChartRef = ref<HTMLElement>();
let examTypeChart: echarts.ECharts | null = null;
let examStatusChart: echarts.ECharts | null = null;

const examList = ref<ExamVO[]>([]);
const allExamList = ref<ExamVO[]>([]); // 用于图表统计的全部考试数据
const loading = ref(true);
const chartLoading = ref(true); // 图表数据加载状态
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const queryParams = ref<ExamQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  examType: undefined,
  examStatus: undefined
});

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    if (examTypeChartRef.value && !examTypeChart) {
      examTypeChart = echarts.init(examTypeChartRef.value);
      updateExamTypeChart();
    }
    if (examStatusChartRef.value && !examStatusChart) {
      examStatusChart = echarts.init(examStatusChartRef.value);
      updateExamStatusChart();
    }
  });
};

// 更新考试类型图表
const updateExamTypeChart = () => {
  if (!examTypeChart) return;
  
  const typeMap = { '1': '练习', '2': '考试', '3': '竞赛' };
  const typeCount = { '1': 0, '2': 0, '3': 0 };
  
  // 使用全部考试数据进行统计
  allExamList.value.forEach((exam) => {
    if (exam.examType && typeCount.hasOwnProperty(exam.examType)) {
      typeCount[exam.examType as keyof typeof typeCount]++;
    }
  });
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center'
    },
    series: [
      {
        name: '考试类型',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: typeCount['1'], name: typeMap['1'], itemStyle: { color: '#67c23a' } },
          { value: typeCount['2'], name: typeMap['2'], itemStyle: { color: '#409eff' } },
          { value: typeCount['3'], name: typeMap['3'], itemStyle: { color: '#e6a23c' } }
        ]
      }
    ]
  };
  
  examTypeChart.setOption(option);
};

// 更新考试状态图表
const updateExamStatusChart = () => {
  if (!examStatusChart) return;
  
  const statusMap = { '0': '未开始', '1': '进行中', '2': '已结束' };
  const statusCount = { '0': 0, '1': 0, '2': 0 };
  
  // 使用全部考试数据进行统计
  allExamList.value.forEach((exam) => {
    if (exam.examStatus && statusCount.hasOwnProperty(exam.examStatus)) {
      statusCount[exam.examStatus as keyof typeof statusCount]++;
    }
  });
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: [statusMap['0'], statusMap['1'], statusMap['2']],
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      minInterval: 1
    },
    series: [
      {
        name: '考试数量',
        type: 'bar',
        barWidth: '60%',
        data: [
          { value: statusCount['0'], itemStyle: { color: '#909399' } },
          { value: statusCount['1'], itemStyle: { color: '#67c23a' } },
          { value: statusCount['2'], itemStyle: { color: '#e6a23c' } }
        ]
      }
    ]
  };
  
  examStatusChart.setOption(option);
};

/** 获取全部考试数据用于图表统计 */
const getAllExamData = async () => {
  try {
    chartLoading.value = true;
    // 不传递任何筛选参数，获取全部考试数据
    const res = await listExam({
      pageNum: 1,
      pageSize: 9999 // 设置一个足够大的数字获取全部数据
    });
    allExamList.value = res.rows;
    
    // 更新图表
    updateExamTypeChart();
    updateExamStatusChart();
  } catch (error) {
    console.error('获取图表数据失败:', error);
    proxy?.$modal.msgError('获取图表数据失败');
  } finally {
    chartLoading.value = false;
  }
};

/** 查询考试列表 */
const getList = async () => {
  loading.value = true;
  const res = await listExam(queryParams.value);
  examList.value = res.rows;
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
const handleSelectionChange = (selection: ExamVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  router.push('/exam/create');
};

/** 详情按钮操作 */
const handleDetail = (row: ExamVO) => {
  router.push(`/exam/detail/${row.id}`);
};

/** 修改按钮操作 */
const handleUpdate = (row: ExamVO) => {
  router.push(`/exam/edit/${row.id}`);
};

/** 管理题目 */
const handleManageProblems = (row: ExamVO) => {
  router.push(`/exam/${row.id}/problems`);
};

/** 管理学生 */
const handleManageStudents = (row: ExamVO) => {
  router.push(`/exam/${row.id}/students`);
};

/** 删除按钮操作 */
const handleDelete = async (row?: ExamVO) => {
  const examIds = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除考试编号为"' + examIds + '"的数据项？');
  await delExam(examIds);
  await getList();
  // 删除后刷新图表数据
  await getAllExamData();
  proxy?.$modal.msgSuccess('删除成功');
};



onMounted(() => {
  // 初始化图表
  initCharts();
  // 获取图表数据（全部考试数据）
  getAllExamData();
  // 获取列表数据（分页数据）
  getList();
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    examTypeChart?.resize();
    examStatusChart?.resize();
  });
});

onUnmounted(() => {
  // 清理图表实例
  examTypeChart?.dispose();
  examStatusChart?.dispose();
  window.removeEventListener('resize', () => {
    examTypeChart?.resize();
    examStatusChart?.resize();
  });
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/teacher-exam.scss';
</style>

