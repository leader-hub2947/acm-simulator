<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <span>综测成绩排名</span>
      </template>

      <!-- 查询表单 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
        <el-form-item label="学院" prop="college">
          <el-input v-model="queryParams.college" placeholder="请输入学院" clearable />
        </el-form-item>
        <el-form-item label="专业" prop="major">
          <el-input v-model="queryParams.major" placeholder="请输入专业" clearable />
        </el-form-item>
        <el-form-item label="班级" prop="className">
          <el-input v-model="queryParams.className" placeholder="请输入班级" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          <el-button type="warning" icon="Edit" @click="goToMaterialApply">加分材料申报</el-button>
          <el-button type="success" icon="Download" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>

      <!-- 统计卡片 -->
      <el-row :gutter="20" v-if="personalStat" class="mb-4">
        <el-col :span="6">
          <el-card shadow="hover">
            <el-statistic title="我的排名" :value="personalStat.ranking">
              <template #suffix>名</template>
            </el-statistic>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <el-statistic title="综测总分" :value="personalStat.scoreTotal" :precision="2" />
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <el-statistic title="德育总分" :value="personalStat.scoreMoralTotal" :precision="2" />
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <el-statistic title="智育总分" :value="personalStat.scoreIntellectualTotal" :precision="2" />
          </el-card>
        </el-col>
      </el-row>

      <!-- 排名表格 -->
      <el-table v-loading="loading" :data="rankingList" border highlight-current-row>
        <el-table-column label="排名" align="center" width="80">
          <template #default="scope">
            <el-tag v-if="scope.row.ranking === 1" type="danger" effect="dark">🥇 {{ scope.row.ranking }}</el-tag>
            <el-tag v-else-if="scope.row.ranking === 2" type="warning" effect="dark">🥈 {{ scope.row.ranking }}</el-tag>
            <el-tag v-else-if="scope.row.ranking === 3" type="success" effect="dark">🥉 {{ scope.row.ranking }}</el-tag>
            <span v-else>{{ scope.row.ranking }}</span>
          </template>
        </el-table-column>
        <el-table-column label="学号" align="center" prop="studentNo" width="120" />
        <el-table-column label="姓名" align="center" prop="userName" width="100" />
        <el-table-column label="班级" align="center" prop="className" width="120" show-overflow-tooltip />
        <el-table-column label="德育基础分" align="center" prop="scoreMoralBase" width="100" />
        <el-table-column label="德育附加分" align="center" prop="scoreMoralExtra" width="100" />
        <el-table-column label="德育总分" align="center" prop="scoreMoralTotal" width="100">
          <template #default="scope">
            <el-tag type="primary">{{ scope.row.scoreMoralTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="智育基础分" align="center" prop="scoreIntellectualBase" width="100" />
        <el-table-column label="智育附加分" align="center" prop="scoreIntellectualExtra" width="100" />
        <el-table-column label="智育总分" align="center" prop="scoreIntellectualTotal" width="100">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.scoreIntellectualTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="体育基础分" align="center" prop="scorePhysicalBase" width="100" />
        <el-table-column label="体育附加分" align="center" prop="scorePhysicalExtra" width="100" />
        <el-table-column label="体育总分" align="center" prop="scorePhysicalTotal" width="100">
          <template #default="scope">
            <el-tag type="warning">{{ scope.row.scorePhysicalTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="其他加分" align="center" prop="scoreOther" width="100" />
        <el-table-column label="综测总分" align="center" prop="scoreTotal" width="120" fixed="right">
          <template #default="scope">
            <el-tag type="danger" size="large" effect="dark">
              <strong>{{ scope.row.scoreTotal }}</strong>
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>

    <!-- 分数详情图表 -->
    <el-card shadow="never" class="mt-4" v-if="personalStat">
      <template #header>
        <span>个人综测分数构成</span>
      </template>
      <div ref="chartRef" style="height: 400px;"></div>
    </el-card>
  </div>
</template>

<script setup lang="ts" name="AssessmentRanking">
import { getRanking, getPersonalStat, exportStat, type AssessmentStatVO, type AssessmentStatQuery } from '@/api/edu/assessment/stat';
import { getCurrentInstance, ref, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const rankingList = ref<AssessmentStatVO[]>([]);
const personalStat = ref<AssessmentStatVO | null>(null);
const loading = ref(true);
const total = ref(0);
const chartRef = ref<HTMLElement>();
let chartInstance: echarts.ECharts | null = null;

const queryFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentStatQuery>({
  pageNum: 1,
  pageSize: 10,
  college: undefined,
  major: undefined,
  className: undefined
});

function getList() {
  loading.value = true;
  getRanking(queryParams.value).then(response => {
    rankingList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function getPersonalStatData() {
  getPersonalStat().then(response => {
    personalStat.value = response.data;
    nextTick(() => {
      initChart();
    });
  });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  queryFormRef.value?.resetFields();
  handleQuery();
}

function handleExport() {
  exportStat(queryParams.value);
}

function goToMaterialApply() {
  router.push('/student/assessment');
}

function initChart() {
  if (!chartRef.value || !personalStat.value) return;
  
  chartInstance = echarts.init(chartRef.value);
  
  const option = {
    title: {
      text: '综测分数构成',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '分数构成',
        type: 'pie',
        radius: '50%',
        data: [
          { value: personalStat.value.scoreMoralTotal, name: '德育总分' },
          { value: personalStat.value.scoreIntellectualTotal, name: '智育总分' },
          { value: personalStat.value.scorePhysicalTotal, name: '体育总分' },
          { value: personalStat.value.scoreOther, name: '其他加分' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };
  
  chartInstance.setOption(option);
}

onMounted(() => {
  getList();
  getPersonalStatData();
  
  window.addEventListener('resize', () => {
    chartInstance?.resize();
  });
});
</script>

<style scoped lang="scss">
.mb-4 {
  margin-bottom: 20px;
}

.mt-4 {
  margin-top: 20px;
}
</style>

