<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>课程成绩管理</span>
          <div>
            <el-button type="primary" plain @click="handleImport">
              <el-icon><Upload /></el-icon>
              导入成绩
            </el-button>
            <el-button type="success" plain @click="handleExport">
              <el-icon><Download /></el-icon>
              导出成绩
            </el-button>
          </div>
        </div>
      </template>

      <!-- 查询表单 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
        <el-form-item label="学生姓名" prop="userName">
          <el-input v-model="queryParams.userName" placeholder="请输入学生姓名" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="课程名称" prop="courseName">
          <el-input v-model="queryParams.courseName" placeholder="请输入课程名称" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="学期" prop="semester">
          <el-input v-model="queryParams.semester" placeholder="如2024-2025-1" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table v-loading="loading" :data="courseList" border>
        <el-table-column label="学生姓名" align="center" prop="userName" width="100" />
        <el-table-column label="学号" align="center" prop="studentNo" width="120" />
        <el-table-column label="班级" align="center" prop="className" width="120" />
        <el-table-column label="课程名称" align="center" prop="courseName" show-overflow-tooltip />
        <el-table-column label="课程代码" align="center" prop="courseCode" width="120" />
        <el-table-column label="学分" align="center" prop="credits" width="80" />
        <el-table-column label="成绩" align="center" prop="score" width="80" />
        <el-table-column label="学期" align="center" prop="semester" width="120" />
        <el-table-column label="学年" align="center" prop="academicYear" width="120" />
        <el-table-column label="课程类型" align="center" prop="courseType" width="100" />
        <el-table-column label="录入时间" align="center" prop="createTime" width="180" />
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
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

    <!-- 导入对话框 -->
    <el-dialog title="导入课程成绩" v-model="importOpen" width="500px" append-to-body>
      <el-form :model="uploadForm" label-width="120px">
        <el-form-item label="模板下载">
          <el-link type="primary" @click="downloadTemplate">
            <el-icon><Download /></el-icon>
            下载导入模板
          </el-link>
        </el-form-item>
        <el-form-item label="选择文件">
          <el-upload
            ref="uploadRef"
            :limit="1"
            accept=".xlsx, .xls"
            :http-request="handleUpload"
            :auto-upload="false"
            :on-exceed="handleExceed"
            :on-change="handleFileChange">
            <template #trigger>
              <el-button type="primary">选择文件</el-button>
            </template>
            <template #tip>
              <div class="el-upload__tip">只能上传xlsx/xls文件</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="是否更新">
          <el-radio-group v-model="uploadForm.updateSupport">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="importOpen = false">取 消</el-button>
          <el-button type="primary" @click="submitUpload">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 修改对话框 -->
    <el-dialog title="修改成绩" v-model="editOpen" width="600px" append-to-body>
      <el-form ref="courseFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="课程名称" prop="courseName">
          <el-input v-model="form.courseName" disabled />
        </el-form-item>
        <el-form-item label="课程学分" prop="credits">
          <el-input-number v-model="form.credits" :min="0" :precision="1" />
        </el-form-item>
        <el-form-item label="课程成绩" prop="score">
          <el-input-number v-model="form.score" :min="0" :max="100" :precision="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editOpen = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="TeacherAssessmentCourse">
import { listCourse, updateCourse, delCourse, importCourse, importTemplate, exportCourse, type AssessmentCourseVO, type AssessmentCourseQuery } from '@/api/edu/assessment/course';
import { getCurrentInstance, ref } from 'vue';
import type { UploadInstance, UploadProps, UploadRawFile } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const courseList = ref<AssessmentCourseVO[]>([]);
const loading = ref(true);
const total = ref(0);
const importOpen = ref(false);
const editOpen = ref(false);
const uploadRef = ref<UploadInstance>();

const queryFormRef = ref<ElFormInstance>();
const courseFormRef = ref<ElFormInstance>();

const queryParams = ref<AssessmentCourseQuery>({
  pageNum: 1,
  pageSize: 10,
  userName: undefined,
  courseName: undefined,
  semester: undefined
});

const uploadForm = ref({
  file: null as File | null,
  updateSupport: false
});

const form = ref({
  id: undefined,
  courseName: '',
  credits: 0,
  score: 0
});

const rules = ref({
  credits: [{ required: true, message: '学分不能为空', trigger: 'blur' }],
  score: [{ required: true, message: '成绩不能为空', trigger: 'blur' }]
});

function getList() {
  loading.value = true;
  listCourse(queryParams.value).then(response => {
    courseList.value = response.rows;
    total.value = response.total;
    loading.value = false;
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

function handleImport() {
  importOpen.value = true;
}

function handleFileChange(file: any) {
  uploadForm.value.file = file.raw;
}

function handleExceed(files: File[]) {
  uploadRef.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  uploadRef.value!.handleStart(file);
}

function handleUpload() {
  // 自定义上传逻辑
}

function submitUpload() {
  if (!uploadForm.value.file) {
    proxy?.$modal.msgError('请选择要上传的文件');
    return;
  }
  
  importCourse(uploadForm.value.file, uploadForm.value.updateSupport).then((response: any) => {
    proxy?.$modal.msgSuccess(response.msg);
    importOpen.value = false;
    getList();
  });
}

function downloadTemplate() {
  importTemplate();
}

function handleExport() {
  exportCourse(queryParams.value);
}

function handleUpdate(row: AssessmentCourseVO) {
  form.value = { ...row };
  editOpen.value = true;
}

function submitForm() {
  courseFormRef.value?.validate(valid => {
    if (valid) {
      updateCourse(form.value).then(() => {
        proxy?.$modal.msgSuccess('修改成功');
        editOpen.value = false;
        getList();
      });
    }
  });
}

function handleDelete(row: AssessmentCourseVO) {
  proxy?.$modal.confirm('是否确认删除该成绩记录？').then(() => {
    return delCourse(row.id);
  }).then(() => {
    getList();
    proxy?.$modal.msgSuccess('删除成功');
  }).catch(() => {});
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

