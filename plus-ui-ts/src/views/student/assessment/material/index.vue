<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>我的综测材料</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            申报材料
          </el-button>
        </div>
      </template>

      <!-- 查询表单 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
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
            <el-option label="学生已提交" value="0" />
            <el-option label="教师初审通过" value="1" />
            <el-option label="教师初审拒绝" value="2" />
            <el-option label="管理员终审通过" value="3" />
            <el-option label="管理员终审拒绝" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table v-loading="loading" :data="materialList" border>
        <el-table-column label="材料类型" align="center" prop="materialType" width="100">
          <template #default="scope">
            <dict-tag :options="material_type_options" :value="scope.row.materialType" />
          </template>
        </el-table-column>
        <el-table-column label="材料名称" align="center" prop="title" show-overflow-tooltip />
        <el-table-column label="材料说明" align="center" prop="description" show-overflow-tooltip />
        <el-table-column label="自评加分" align="center" prop="selfScore" width="100" />
        <el-table-column label="教师评分" align="center" prop="teacherScore" width="100" />
        <el-table-column label="终审分数" align="center" prop="finalScore" width="100" />
        <el-table-column label="材料状态" align="center" prop="materialStatus" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.materialStatus === '0'" type="info">学生已提交</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '1'" type="success">教师初审通过</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '2'" type="danger">教师初审拒绝</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '3'" type="success">管理员终审通过</el-tag>
            <el-tag v-else-if="scope.row.materialStatus === '4'" type="danger">管理员终审拒绝</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" align="center" prop="createTime" width="180" />
        <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button link type="primary" @click="handleDetail(scope.row)">查看</el-button>
            <el-button 
              link 
              type="primary" 
              @click="handleUpdate(scope.row)"
              v-if="scope.row.materialStatus === '0' || scope.row.materialStatus === '2' || scope.row.materialStatus === '4'">
              修改
            </el-button>
            <el-button 
              link 
              type="danger" 
              @click="handleDelete(scope.row)"
              v-if="scope.row.materialStatus === '0'">
              删除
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

    <!-- 添加或修改对话框 -->
    <el-dialog :title="title" v-model="open" width="800px" append-to-body>
      <el-form ref="materialFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="材料类型" prop="materialType">
          <el-select v-model="form.materialType" placeholder="请选择材料类型">
            <el-option label="德育" value="1" />
            <el-option label="智育" value="2" />
            <el-option label="体育" value="3" />
            <el-option label="其他" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="材料名称" prop="title">
          <el-input v-model="form.title" placeholder="请输入材料名称" />
        </el-form-item>
        <el-form-item label="材料说明" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入材料说明" />
        </el-form-item>
        <el-form-item label="自评加分" prop="selfScore">
          <el-input-number v-model="form.selfScore" :min="0" :precision="2" placeholder="请输入自评加分" />
        </el-form-item>
        <el-form-item label="证明材料" prop="fileUrls">
          <file-upload v-model="form.fileUrls" :limit="5" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="材料详情" v-model="detailOpen" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="材料类型">
          <dict-tag :options="material_type_options" :value="detailData.materialType" />
        </el-descriptions-item>
        <el-descriptions-item label="材料名称">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="材料说明" :span="2">{{ detailData.description }}</el-descriptions-item>
        <el-descriptions-item label="自评加分">{{ detailData.selfScore }}</el-descriptions-item>
        <el-descriptions-item label="教师评分">{{ detailData.teacherScore || '-' }}</el-descriptions-item>
        <el-descriptions-item label="终审分数">{{ detailData.finalScore || '-' }}</el-descriptions-item>
        <el-descriptions-item label="材料状态">
          <el-tag v-if="detailData.materialStatus === '0'" type="info">学生已提交</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '1'" type="success">教师初审通过</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '2'" type="danger">教师初审拒绝</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '3'" type="success">管理员终审通过</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '4'" type="danger">管理员终审拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="教师审核意见" :span="2" v-if="detailData.teacherRemark">
          {{ detailData.teacherRemark }}
        </el-descriptions-item>
        <el-descriptions-item label="管理员审核意见" :span="2" v-if="detailData.adminRemark">
          {{ detailData.adminRemark }}
        </el-descriptions-item>
        <el-descriptions-item label="提交时间" :span="2">{{ detailData.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="StudentAssessmentMaterial">
import { listMyMaterial, getMaterial, addMaterial, updateMaterial, delMaterial, type AssessmentMaterialVO, type AssessmentMaterialQuery, type AssessmentMaterialForm } from '@/api/edu/assessment/material';
import { getCurrentInstance, ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const materialList = ref<AssessmentMaterialVO[]>([]);
const loading = ref(true);
const total = ref(0);
const open = ref(false);
const detailOpen = ref(false);
const title = ref('');
const detailData = ref<AssessmentMaterialVO>({} as AssessmentMaterialVO);

const queryFormRef = ref<ElFormInstance>();
const materialFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentMaterialQuery>({
  pageNum: 1,
  pageSize: 10,
  materialType: undefined,
  materialStatus: undefined
});

const form = ref<AssessmentMaterialForm>({
  materialType: '',
  title: '',
  description: '',
  fileUrls: '',
  selfScore: 0
});

const rules = ref({
  materialType: [{ required: true, message: '材料类型不能为空', trigger: 'change' }],
  title: [{ required: true, message: '材料名称不能为空', trigger: 'blur' }],
  selfScore: [{ required: true, message: '自评加分不能为空', trigger: 'blur' }]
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
  // 使用学生专用接口，自动获取当前用户的材料
  listMyMaterial(queryParams.value).then(response => {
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

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = '申报综测材料';
}

/** 修改按钮操作 */
function handleUpdate(row: AssessmentMaterialVO) {
  reset();
  const id = row.id;
  getMaterial(id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = '修改综测材料';
  });
}

/** 查看详情 */
function handleDetail(row: AssessmentMaterialVO) {
  detailData.value = row;
  detailOpen.value = true;
}

/** 提交按钮 */
function submitForm() {
  materialFormRef.value?.validate(valid => {
    if (valid) {
      if (form.value.id) {
        updateMaterial(form.value).then(() => {
          proxy?.$modal.msgSuccess('修改成功');
          open.value = false;
          getList();
        });
      } else {
        addMaterial(form.value).then(() => {
          proxy?.$modal.msgSuccess('新增成功');
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row: AssessmentMaterialVO) {
  proxy?.$modal.confirm('是否确认删除该综测材料？').then(() => {
    return delMaterial(row.id);
  }).then(() => {
    getList();
    proxy?.$modal.msgSuccess('删除成功');
  }).catch(() => {});
}

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}

/** 表单重置 */
function reset() {
  form.value = {
    materialType: '',
    title: '',
    description: '',
    fileUrls: '',
    selfScore: 0
  };
  materialFormRef.value?.resetFields();
}

getList();
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

