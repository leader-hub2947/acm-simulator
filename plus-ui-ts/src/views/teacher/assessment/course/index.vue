<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <span>学生总览</span>
      </template>

      <!-- 班级选择表单 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
        <el-form-item label="班级" prop="className">
          <el-select 
            v-model="queryParams.className" 
            placeholder="请选择班级" 
            clearable 
            filterable
            @change="handleClassChange"
            style="width: 200px">
            <el-option
              v-for="item in classList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 班级统计卡片 -->
      <el-row :gutter="20" v-if="classStatData" class="mb-4">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <el-statistic 
              title="平均综测总分" 
              :value="classStatData.avgScoreTotal" 
              :precision="2">
              <template #suffix>
                <span class="stat-suffix">分</span>
              </template>
            </el-statistic>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <el-statistic 
              title="平均德育分" 
              :value="classStatData.avgScoreMoral" 
              :precision="2"
              class="moral">
              <template #suffix>
                <span class="stat-suffix">分</span>
              </template>
            </el-statistic>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <el-statistic 
              title="平均智育分" 
              :value="classStatData.avgScoreIntellectual" 
              :precision="2"
              class="intellectual">
              <template #suffix>
                <span class="stat-suffix">分</span>
              </template>
            </el-statistic>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <el-statistic 
              title="平均体育分" 
              :value="classStatData.avgScorePhysical" 
              :precision="2"
              class="physical">
              <template #suffix>
                <span class="stat-suffix">分</span>
              </template>
            </el-statistic>
          </el-card>
        </el-col>
      </el-row>

      <!-- 学生列表 -->
      <el-table 
        v-loading="loading" 
        :data="studentList" 
        border 
        highlight-current-row
        :default-sort="{ prop: 'ranking', order: 'ascending' }">
        <el-table-column label="学号" align="center" prop="studentNo" width="120" />
        <el-table-column label="姓名" align="center" prop="userName" width="100" />
        <el-table-column label="班级" align="center" prop="className" width="120" show-overflow-tooltip />
        <el-table-column label="德育" align="center" prop="scoreMoralTotal" width="100" sortable>
          <template #default="scope">
            <el-tag type="primary">{{ scope.row.scoreMoralTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="智育" align="center" prop="scoreIntellectualTotal" width="100" sortable>
          <template #default="scope">
            <el-tag type="success">{{ scope.row.scoreIntellectualTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="体育" align="center" prop="scorePhysicalTotal" width="100" sortable>
          <template #default="scope">
            <el-tag type="warning">{{ scope.row.scorePhysicalTotal }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="其他" align="center" prop="scoreOther" width="80" sortable>
          <template #default="scope">
            <span>{{ scope.row.scoreOther }}</span>
          </template>
        </el-table-column>
        <el-table-column label="综测总分" align="center" prop="scoreTotal" width="120" sortable>
          <template #default="scope">
            <el-tag type="danger" size="large" effect="dark">
              <strong>{{ scope.row.scoreTotal }}</strong>
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="班级排名" align="center" prop="ranking" width="100" sortable>
          <template #default="scope">
            <el-tag v-if="scope.row.ranking === 1" type="danger" effect="dark">🥇 {{ scope.row.ranking }}</el-tag>
            <el-tag v-else-if="scope.row.ranking === 2" type="warning" effect="dark">🥈 {{ scope.row.ranking }}</el-tag>
            <el-tag v-else-if="scope.row.ranking === 3" type="success" effect="dark">🥉 {{ scope.row.ranking }}</el-tag>
            <span v-else>{{ scope.row.ranking }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleViewDetail(scope.row)">
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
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

    <!-- 学生详情对话框 -->
    <el-dialog title="学生综测详情" v-model="detailOpen" width="800px" append-to-body>
      <el-descriptions :column="2" border v-if="currentStudent">
        <el-descriptions-item label="学号">{{ currentStudent.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ currentStudent.userName }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ currentStudent.className }}</el-descriptions-item>
        <el-descriptions-item label="班级排名">
          <el-tag type="danger">第 {{ currentStudent.ranking }} 名</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="德育基础分">{{ currentStudent.scoreMoralBase }}</el-descriptions-item>
        <el-descriptions-item label="德育附加分">{{ currentStudent.scoreMoralExtra }}</el-descriptions-item>
        <el-descriptions-item label="德育总分">
          <el-tag type="primary" size="large">{{ currentStudent.scoreMoralTotal }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label=""></el-descriptions-item>
        <el-descriptions-item label="智育基础分">{{ currentStudent.scoreIntellectualBase }}</el-descriptions-item>
        <el-descriptions-item label="智育附加分">{{ currentStudent.scoreIntellectualExtra }}</el-descriptions-item>
        <el-descriptions-item label="智育总分">
          <el-tag type="success" size="large">{{ currentStudent.scoreIntellectualTotal }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label=""></el-descriptions-item>
        <el-descriptions-item label="体育基础分">{{ currentStudent.scorePhysicalBase }}</el-descriptions-item>
        <el-descriptions-item label="体育附加分">{{ currentStudent.scorePhysicalExtra }}</el-descriptions-item>
        <el-descriptions-item label="体育总分">
          <el-tag type="warning" size="large">{{ currentStudent.scorePhysicalTotal }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label=""></el-descriptions-item>
        <el-descriptions-item label="其他加分">{{ currentStudent.scoreOther }}</el-descriptions-item>
        <el-descriptions-item label=""></el-descriptions-item>
        <el-descriptions-item label="综测总分" :span="2">
          <el-tag type="danger" size="large" effect="dark">
            <strong style="font-size: 20px;">{{ currentStudent.scoreTotal }}</strong>
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailOpen = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="TeacherStudentOverview">
import { getRanking, getClassStat, type AssessmentStatVO, type AssessmentStatQuery, type ClassStatVO } from '@/api/edu/assessment/stat';
import { getCurrentInstance, ref, onMounted } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const studentList = ref<AssessmentStatVO[]>([]);
const classStatData = ref<ClassStatVO | null>(null);
const currentStudent = ref<AssessmentStatVO | null>(null);
const loading = ref(false);
const total = ref(0);
const detailOpen = ref(false);
const classList = ref<string[]>([]);

const queryFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentStatQuery>({
  pageNum: 1,
  pageSize: 10,
  className: undefined
});

// 获取班级列表（从已有学生数据中提取）
function extractClassList() {
  const classes = new Set<string>();
  studentList.value.forEach(student => {
    if (student.className) {
      classes.add(student.className);
    }
  });
  classList.value = Array.from(classes).sort();
}

// 获取学生列表
function getList() {
  if (!queryParams.value.className) {
    proxy?.$modal.msgWarning('请先选择班级');
    return;
  }
  
  loading.value = true;
  getRanking(queryParams.value).then(response => {
    studentList.value = response.rows;
    total.value = response.total;
    loading.value = false;
    extractClassList();
  }).catch(() => {
    loading.value = false;
  });
}

// 获取班级统计数据
function getClassStatistics() {
  if (!queryParams.value.className) {
    classStatData.value = null;
    return;
  }
  
  getClassStat(queryParams.value.className).then(response => {
    classStatData.value = response.data;
  }).catch(() => {
    classStatData.value = null;
  });
}

// 班级选择改变事件
function handleClassChange() {
  if (queryParams.value.className) {
    queryParams.value.pageNum = 1;
    getList();
    getClassStatistics();
  } else {
    studentList.value = [];
    classStatData.value = null;
    total.value = 0;
  }
}

// 查询按钮
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
  getClassStatistics();
}

// 重置按钮
function resetQuery() {
  queryFormRef.value?.resetFields();
  studentList.value = [];
  classStatData.value = null;
  total.value = 0;
}

// 查看学生详情
function handleViewDetail(row: AssessmentStatVO) {
  currentStudent.value = row;
  detailOpen.value = true;
}

// 初始化时加载所有班级（用于班级选择下拉框）
function initClassList() {
  // 获取所有学生数据用于提取班级列表
  getRanking({ pageNum: 1, pageSize: 1000 }).then(response => {
    const classes = new Set<string>();
    response.rows.forEach((student: AssessmentStatVO) => {
      if (student.className) {
        classes.add(student.className);
      }
    });
    classList.value = Array.from(classes).sort();
  });
}

onMounted(() => {
  initClassList();
});
</script>

<style scoped lang="scss">
.mb-4 {
  margin-bottom: 20px;
}

.stat-card {
  :deep(.el-statistic__head) {
    font-size: 14px;
    color: #909399;
  }
  
  :deep(.el-statistic__content) {
    font-size: 24px;
    font-weight: bold;
  }
  
  .stat-suffix {
    font-size: 14px;
    color: #909399;
    margin-left: 4px;
  }
}

:deep(.el-statistic) {
  &.moral .el-statistic__content {
    color: #409eff;
  }
  
  &.intellectual .el-statistic__content {
    color: #67c23a;
  }
  
  &.physical .el-statistic__content {
    color: #e6a23c;
  }
}
</style>
