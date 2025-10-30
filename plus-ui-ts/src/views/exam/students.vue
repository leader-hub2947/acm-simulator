<template>
  <div class="p-2">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>管理考试学生 - {{ examTitle }}</span>
          <div class="float-right">
            <el-button icon="Plus" plain type="primary" @click="handleSelectStudents">添加学生</el-button>
            <el-button icon="Back" plain @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="studentList" border>
        <el-table-column align="center" label="序号" type="index" width="60" />
        <el-table-column align="center" label="学号" prop="studentNo" width="150" />
        <el-table-column align="center" label="姓名" prop="userName" width="120" />
        <el-table-column align="center" label="班级" prop="className" show-overflow-tooltip />
        <el-table-column align="center" label="考试状态" prop="examStatus" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.examStatus === '0'" type="info">未开始</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '1'" type="warning">进行中</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '2'" type="success">已提交</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="总分" prop="totalScore" width="100" />
        <el-table-column align="center" label="排名" prop="ranking" width="80" />
        <el-table-column align="center" label="开始时间" prop="startTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.startTime ? parseTime(scope.row.startTime) : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="提交时间" prop="submitTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.submitTime ? parseTime(scope.row.submitTime) : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="100">
          <template #default="scope">
            <el-button icon="Delete" link type="danger" @click="handleDelete(scope.row)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 选择学生对话框 -->
    <el-dialog v-model="selectDialogVisible" :close-on-click-modal="false" title="选择学生" width="1000px" @close="handleDialogClose">
      <el-form :inline="true" :model="queryParams" label-width="68px">
        <el-form-item label="学号" prop="studentNo">
          <el-input v-model="queryParams.studentNo" clearable placeholder="请输入学号" style="width: 200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="姓名" prop="userName">
          <el-input v-model="queryParams.userName" clearable placeholder="请输入姓名" style="width: 200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="班级" prop="className">
          <el-input v-model="queryParams.className" clearable placeholder="请输入班级" style="width: 200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        ref="studentTableRef"
        v-loading="selectLoading"
        :data="availableStudentList"
        :row-key="(row: any) => row.userId"
        @selection-change="handleSelectionChange"
      >
        <el-table-column :reserve-selection="true" align="center" type="selection" width="55" />
        <el-table-column align="center" label="学号" prop="studentNo" width="150" />
        <el-table-column align="center" label="姓名" prop="nickName" width="120" />
        <el-table-column align="center" label="学院" prop="college" show-overflow-tooltip />
        <el-table-column align="center" label="专业" prop="major" show-overflow-tooltip />
        <el-table-column align="center" label="班级" prop="className" width="120" />
      </el-table>

      <pagination v-show="total > 0" v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNum" :total="total" @pagination="getStudentList" />

      <template #footer>
        <el-button @click="selectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmSelect">确定 (已选 {{ selectedStudents.length }} 人)</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="ExamStudents">
import { getExam, getExamStudents, addExamStudents, delExamStudent } from '@/api/oj/exam';
import { listUserExt } from '@/api/system/userExt';
import type { ExamStudentVO } from '@/api/oj/exam/types';
import type { UserExtVO } from '@/api/system/types/userExt';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const loading = ref(true);
const selectLoading = ref(false);
const selectDialogVisible = ref(false);

const examTitle = ref('');
const studentList = ref<ExamStudentVO[]>([]);
const availableStudentList = ref<UserExtVO[]>([]);
const selectedStudents = ref<UserExtVO[]>([]);
const total = ref(0);

const studentTableRef = ref<any>();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  studentNo: undefined,
  userName: undefined,
  className: undefined
});

/** 获取考试信息 */
const getExamInfo = async () => {
  const examId = route.params.id as string;
  const res = await getExam(examId);
  examTitle.value = res.data.title;
};

/** 获取考试学生列表 */
const getExamStudentList = async () => {
  loading.value = true;
  const examId = route.params.id as string;
  const res = await getExamStudents(examId);
  studentList.value = res.data;
  loading.value = false;
};

/** 获取可选学生列表 */
const getStudentList = async () => {
  selectLoading.value = true;
  const res = await listUserExt(queryParams.value);
  availableStudentList.value = res.rows;
  total.value = res.total;
  selectLoading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getStudentList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    studentNo: undefined,
    userName: undefined,
    className: undefined
  };
  handleQuery();
};

/** 选择学生 */
const handleSelectStudents = () => {
  selectDialogVisible.value = true;
  getStudentList();
};

/** 选择改变 */
const handleSelectionChange = (selection: UserExtVO[]) => {
  selectedStudents.value = selection;
};

/** 确认选择 */
const handleConfirmSelect = async () => {
  if (selectedStudents.value.length === 0) {
    proxy?.$modal.msgWarning('请至少选择一名学生');
    return;
  }

  const examId = route.params.id as string;
  const userIds = selectedStudents.value.map(item => item.userId as number);

  await addExamStudents(examId, userIds);
  proxy?.$modal.msgSuccess('添加成功');
  selectDialogVisible.value = false;
  await getExamStudentList();
};

/** 对话框关闭 */
const handleDialogClose = () => {
  selectedStudents.value = [];
  studentTableRef.value?.clearSelection();
};

/** 移除学生 */
const handleDelete = async (row: ExamStudentVO) => {
  await proxy?.$modal.confirm('是否确认移除该学生？');
  const examId = route.params.id as string;
  await delExamStudent(examId, row.userId);
  proxy?.$modal.msgSuccess('移除成功');
  await getExamStudentList();
};

/** 返回按钮 */
const handleBack = () => {
  router.push(`/exam/detail/${route.params.id}`);
};

onMounted(() => {
  getExamInfo();
  getExamStudentList();
});
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

