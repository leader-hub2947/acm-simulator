<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <span>综测材料初审</span>
      </template>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" type="card">
        <!-- 综测材料初审标签页 -->
        <el-tab-pane label="综测材料初审" name="material">

      <!-- 查询表单 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
        <el-form-item label="学生姓名" prop="userName">
          <el-input v-model="queryParams.userName" placeholder="请输入学生姓名" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="材料类型" prop="materialType">
          <el-select v-model="queryParams.materialType" placeholder="请选择材料类型" clearable>
            <el-option label="德育" value="1" />
            <el-option label="智育" value="2" />
            <el-option label="体育" value="3" />
            <el-option label="其他" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="材料状态" prop="materialStatus">
          <el-select v-model="queryParams.materialStatus" placeholder="请选择材料状态" clearable>
            <el-option label="待初审" value="0" />
            <el-option label="初审通过" value="1" />
            <el-option label="初审拒绝" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table v-loading="loading" :data="materialList" border>
        <el-table-column label="学生姓名" align="center" prop="userName" width="100" />
        <el-table-column label="学号" align="center" prop="studentNo" width="120" />
        <el-table-column label="班级" align="center" prop="className" width="120" />
        <el-table-column label="材料类型" align="center" prop="materialType" width="100">
          <template #default="scope">
            <dict-tag :options="material_type_options" :value="scope.row.materialType" />
          </template>
        </el-table-column>
        <el-table-column label="材料名称" align="center" prop="title" show-overflow-tooltip />
        <el-table-column label="材料说明" align="center" prop="description" show-overflow-tooltip />
        <el-table-column label="自评加分" align="center" prop="selfScore" width="100" />
        <el-table-column label="教师评分" align="center" prop="teacherScore" width="100" />
        <el-table-column label="材料状态" align="center" prop="materialStatus" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.materialStatus === '0'" type="warning">待初审</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '1'" type="success">初审通过</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '2'" type="danger">初审拒绝</el-tag>
            <el-tag v-else type="info">其他</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" align="center" prop="createTime" width="180" />
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleDetail(scope.row)">查看</el-button>
            <el-button 
              link 
              type="primary" 
              @click="handleAudit(scope.row)"
              v-if="scope.row.materialStatus === '0'">
              审核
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
        </el-tab-pane>

        <!-- 学生总览标签页 -->
        <el-tab-pane label="学生总览" name="overview">
          <!-- 班级选择表单 -->
          <el-form :model="overviewQueryParams" ref="overviewQueryFormRef" :inline="true" label-width="68px">
            <el-form-item label="班级" prop="className">
              <el-select 
                v-model="overviewQueryParams.className" 
                placeholder="请选择班级" 
                clearable 
                filterable
                @change="handleOverviewClassChange"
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
              <el-button type="primary" icon="Search" @click="handleOverviewQuery">查询</el-button>
              <el-button icon="Refresh" @click="resetOverviewQuery">重置</el-button>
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
            v-loading="overviewLoading" 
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
            v-show="overviewTotal > 0"
            :total="overviewTotal"
            v-model:page="overviewQueryParams.pageNum"
            v-model:limit="overviewQueryParams.pageSize"
            @pagination="getOverviewList"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 审核对话框 -->
    <el-dialog title="教师初审" v-model="auditOpen" width="600px" append-to-body>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="学生姓名">{{ currentRow.userName }}</el-descriptions-item>
        <el-descriptions-item label="学号">{{ currentRow.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="材料类型">
          <dict-tag :options="material_type_options" :value="currentRow.materialType" />
        </el-descriptions-item>
        <el-descriptions-item label="材料名称">{{ currentRow.title }}</el-descriptions-item>
        <el-descriptions-item label="材料说明">{{ currentRow.description }}</el-descriptions-item>
        <el-descriptions-item label="自评加分">{{ currentRow.selfScore }}</el-descriptions-item>
      </el-descriptions>

      <el-form ref="auditFormRef" :model="auditForm" :rules="auditRules" label-width="100px" style="margin-top: 20px">
        <el-form-item label="审核结果" prop="status">
          <el-radio-group v-model="auditForm.status">
            <el-radio label="1">通过</el-radio>
            <el-radio label="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="教师评分" prop="teacherScore">
          <el-input-number v-model="auditForm.teacherScore" :min="0" :precision="2" placeholder="请输入教师评分" />
        </el-form-item>
        <el-form-item label="审核意见" prop="teacherRemark">
          <el-input v-model="auditForm.teacherRemark" type="textarea" :rows="4" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditOpen = false">取 消</el-button>
          <el-button type="primary" @click="submitAudit">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="材料详情" v-model="detailOpen" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学生姓名">{{ detailData.userName }}</el-descriptions-item>
        <el-descriptions-item label="学号">{{ detailData.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="班级" :span="2">{{ detailData.className }}</el-descriptions-item>
        <el-descriptions-item label="材料类型">
          <dict-tag :options="material_type_options" :value="detailData.materialType" />
        </el-descriptions-item>
        <el-descriptions-item label="材料名称">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="材料说明" :span="2">{{ detailData.description }}</el-descriptions-item>
        <el-descriptions-item label="自评加分">{{ detailData.selfScore }}</el-descriptions-item>
        <el-descriptions-item label="教师评分">{{ detailData.teacherScore || '-' }}</el-descriptions-item>
        <el-descriptions-item label="材料状态" :span="2">
          <el-tag v-if="detailData.materialStatus === '0'" type="warning">待初审</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '1'" type="success">初审通过</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '2'" type="danger">初审拒绝</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="教师审核意见" :span="2" v-if="detailData.teacherRemark">
          {{ detailData.teacherRemark }}
        </el-descriptions-item>
        <el-descriptions-item label="提交时间" :span="2">{{ detailData.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 学生详情对话框 -->
    <el-dialog title="学生综测详情" v-model="studentDetailOpen" width="800px" append-to-body>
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
          <el-button @click="studentDetailOpen = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="TeacherAssessmentMaterial">
import { listMaterial, teacherAudit, type AssessmentMaterialVO, type AssessmentMaterialQuery } from '@/api/edu/assessment/material';
import { getRanking, getClassStat, type AssessmentStatVO, type AssessmentStatQuery, type ClassStatVO } from '@/api/edu/assessment/stat';
import { getCurrentInstance, ref, onMounted } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const materialList = ref<AssessmentMaterialVO[]>([]);
const loading = ref(true);
const total = ref(0);
const auditOpen = ref(false);
const detailOpen = ref(false);
const currentRow = ref<AssessmentMaterialVO>({} as AssessmentMaterialVO);
const detailData = ref<AssessmentMaterialVO>({} as AssessmentMaterialVO);

// 学生总览相关数据
const studentList = ref<AssessmentStatVO[]>([]);
const classStatData = ref<ClassStatVO | null>(null);
const currentStudent = ref<AssessmentStatVO | null>(null);
const overviewLoading = ref(false);
const overviewTotal = ref(0);
const studentDetailOpen = ref(false);
const classList = ref<string[]>([]);
const activeTab = ref('material');

const queryFormRef = ref<ElFormInstance>();
const auditFormRef = ref<ElFormInstance>();
const overviewQueryFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentMaterialQuery>({
  pageNum: 1,
  pageSize: 10,
  userName: undefined,
  materialType: undefined,
  materialStatus: undefined
});

// 学生总览查询参数
const overviewQueryParams = ref<AssessmentStatQuery>({
  pageNum: 1,
  pageSize: 10,
  className: undefined
});

const auditForm = ref({
  status: '1',
  teacherScore: 0,
  teacherRemark: ''
});

const auditRules = ref({
  status: [{ required: true, message: '审核结果不能为空', trigger: 'change' }],
  teacherScore: [{ required: true, message: '教师评分不能为空', trigger: 'blur' }]
});

const material_type_options = ref([
  { label: '德育', value: '1' },
  { label: '智育', value: '2' },
  { label: '体育', value: '3' },
  { label: '其他', value: '4' }
]);

/** 查询综测材料列表 */
function getList() {
  loading.value = true;
  listMaterial(queryParams.value).then(response => {
    materialList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 查看详情 */
function handleDetail(row: AssessmentMaterialVO) {
  detailData.value = row;
  detailOpen.value = true;
}

/** 审核按钮操作 */
function handleAudit(row: AssessmentMaterialVO) {
  currentRow.value = row;
  auditForm.value = {
    status: '1',
    teacherScore: row.selfScore, // 默认使用学生自评分数
    teacherRemark: ''
  };
  auditOpen.value = true;
}

/** 提交审核 */
function submitAudit() {
  auditFormRef.value?.validate(valid => {
    if (valid) {
      teacherAudit(
        currentRow.value.id,
        auditForm.value.status,
        auditForm.value.teacherScore.toString(),
        auditForm.value.teacherRemark
      ).then(() => {
        proxy?.$modal.msgSuccess('审核成功');
        auditOpen.value = false;
        getList();
      });
    }
  });
}

// ========== 学生总览相关方法 ==========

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
function getOverviewList() {
  if (!overviewQueryParams.value.className) {
    proxy?.$modal.msgWarning('请先选择班级');
    return;
  }
  
  overviewLoading.value = true;
  getRanking(overviewQueryParams.value).then(response => {
    studentList.value = response.rows;
    overviewTotal.value = response.total;
    overviewLoading.value = false;
    extractClassList();
  }).catch(() => {
    overviewLoading.value = false;
  });
}

// 获取班级统计数据
function getClassStatistics() {
  if (!overviewQueryParams.value.className) {
    classStatData.value = null;
    return;
  }
  
  getClassStat(overviewQueryParams.value.className).then(response => {
    classStatData.value = response.data;
  }).catch(() => {
    classStatData.value = null;
  });
}

// 班级选择改变事件
function handleOverviewClassChange() {
  if (overviewQueryParams.value.className) {
    overviewQueryParams.value.pageNum = 1;
    getOverviewList();
    getClassStatistics();
  } else {
    studentList.value = [];
    classStatData.value = null;
    overviewTotal.value = 0;
  }
}

// 查询按钮
function handleOverviewQuery() {
  overviewQueryParams.value.pageNum = 1;
  getOverviewList();
  getClassStatistics();
}

// 重置按钮
function resetOverviewQuery() {
  overviewQueryFormRef.value?.resetFields();
  studentList.value = [];
  classStatData.value = null;
  overviewTotal.value = 0;
}

// 查看学生详情
function handleViewDetail(row: AssessmentStatVO) {
  currentStudent.value = row;
  studentDetailOpen.value = true;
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

getList();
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

