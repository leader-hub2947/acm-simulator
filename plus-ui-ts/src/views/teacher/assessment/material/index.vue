<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <span>综测材料初审</span>
      </template>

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
  </div>
</template>

<script setup lang="ts" name="TeacherAssessmentMaterial">
import { listMaterial, teacherAudit, type AssessmentMaterialVO, type AssessmentMaterialQuery } from '@/api/edu/assessment/material';
import { getCurrentInstance, ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const materialList = ref<AssessmentMaterialVO[]>([]);
const loading = ref(true);
const total = ref(0);
const auditOpen = ref(false);
const detailOpen = ref(false);
const currentRow = ref<AssessmentMaterialVO>({} as AssessmentMaterialVO);
const detailData = ref<AssessmentMaterialVO>({} as AssessmentMaterialVO);

const queryFormRef = ref<ElFormInstance>();
const auditFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentMaterialQuery>({
  pageNum: 1,
  pageSize: 10,
  userName: undefined,
  materialType: undefined,
  materialStatus: undefined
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

getList();
</script>

