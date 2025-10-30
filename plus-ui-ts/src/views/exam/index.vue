<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :inline="true" :model="queryParams" label-width="68px">
            <el-form-item label="考试标题" prop="title">
              <el-input v-model="queryParams.title" clearable placeholder="请输入考试标题" style="width: 240px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="考试类型" prop="examType">
              <el-select v-model="queryParams.examType" clearable placeholder="请选择考试类型" style="width: 240px">
                <el-option label="练习" value="1" />
                <el-option label="考试" value="2" />
                <el-option label="竞赛" value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="考试状态" prop="examStatus">
              <el-select v-model="queryParams.examStatus" clearable placeholder="请选择考试状态" style="width: 240px">
                <el-option label="未开始" value="0" />
                <el-option label="进行中" value="1" />
                <el-option label="已结束" value="2" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button v-hasPermi="['exam:add']" icon="Plus" plain type="primary" @click="handleAdd">新增考试</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['exam:remove']" :disabled="multiple" icon="Delete" plain type="danger" @click="handleDelete()">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['exam:export']" icon="Download" plain type="warning" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="examList" @selection-change="handleSelectionChange">
        <el-table-column align="center" type="selection" width="55" />
        <el-table-column v-if="true" align="center" label="考试ID" prop="id" />
        <el-table-column align="center" label="考试标题" prop="title" show-overflow-tooltip width="200" />
        <el-table-column align="center" label="考试类型" prop="examType" width="100">
          <template #default="scope">
            <dict-tag :options="exam_type" :value="scope.row.examType" />
          </template>
        </el-table-column>
        <el-table-column align="center" label="开始时间" prop="startTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.startTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="结束时间" prop="endTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.endTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="时长(分)" prop="duration" width="100" />
        <el-table-column align="center" label="总分" prop="totalScore" width="80" />
        <el-table-column align="center" label="考试状态" prop="examStatus" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.examStatus === '0'" type="info">未开始</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '1'" type="success">进行中</el-tag>
            <el-tag v-else-if="scope.row.examStatus === '2'" type="warning">已结束</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="是否公开" prop="isPublic" width="100">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.isPublic" />
          </template>
        </el-table-column>
        <el-table-column align="center" class-name="small-padding fixed-width" label="操作" width="240">
          <template #default="scope">
            <el-tooltip content="查看详情" placement="top">
              <el-button v-hasPermi="['exam:query']" circle icon="View" plain type="primary" @click="handleDetail(scope.row)" />
            </el-tooltip>
            <el-tooltip content="编辑" placement="top">
              <el-button v-hasPermi="['exam:edit']" circle icon="Edit" plain type="success" @click="handleUpdate(scope.row)" />
            </el-tooltip>
            <el-tooltip content="管理题目" placement="top">
              <el-button v-hasPermi="['exam:edit']" circle icon="Document" plain type="warning" @click="handleManageProblems(scope.row)" />
            </el-tooltip>
            <el-tooltip content="管理学生" placement="top">
              <el-button v-hasPermi="['exam:student']" circle icon="User" plain type="info" @click="handleManageStudents(scope.row)" />
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['exam:remove']" circle icon="Delete" plain type="danger" @click="handleDelete(scope.row)" />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNum" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script lang="ts" setup name="Exam">
import { delExam, listExam } from '@/api/oj/exam';
import type { ExamQuery, ExamVO } from '@/api/oj/exam/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { exam_type, sys_yes_no } = toRefs<any>(proxy?.useDict('oj_exam_type', 'sys_yes_no'));

const examList = ref<ExamVO[]>([]);
const loading = ref(true);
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
  proxy?.$router.push('/exam/create');
};

/** 详情按钮操作 */
const handleDetail = (row: ExamVO) => {
  proxy?.$router.push(`/exam/detail/${row.id}`);
};

/** 修改按钮操作 */
const handleUpdate = (row: ExamVO) => {
  proxy?.$router.push(`/exam/edit/${row.id}`);
};

/** 管理题目 */
const handleManageProblems = (row: ExamVO) => {
  proxy?.$router.push(`/exam/${row.id}/problems`);
};

/** 管理学生 */
const handleManageStudents = (row: ExamVO) => {
  proxy?.$router.push(`/exam/${row.id}/students`);
};

/** 删除按钮操作 */
const handleDelete = async (row?: ExamVO) => {
  const examIds = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除考试编号为"' + examIds + '"的数据项？');
  await delExam(examIds);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.$download(
    'edu/exam/export',
    {
      ...queryParams.value
    },
    `exam_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

