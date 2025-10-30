<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="68px">
            <el-form-item label="用户ID" prop="userId">
              <el-input v-model="queryParams.userId" placeholder="请输入用户ID" clearable style="width: 200px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="学院" prop="college">
              <el-input v-model="queryParams.college" placeholder="请输入学院" clearable style="width: 200px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="专业" prop="major">
              <el-input v-model="queryParams.major" placeholder="请输入专业" clearable style="width: 200px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="班级" prop="className">
              <el-input v-model="queryParams.className" placeholder="请输入班级" clearable style="width: 200px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="学号" prop="studentNo">
              <el-input v-model="queryParams.studentNo" placeholder="请输入学号/工号" clearable style="width: 200px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:userExt:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:userExt:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">
              修改
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:userExt:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:userExt:export']" type="warning" plain icon="Download" @click="handleExport">
              导出
            </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="userExtList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="用户账号" align="center" prop="userName" />
        <el-table-column label="学院" align="center" prop="college" />
        <el-table-column label="专业" align="center" prop="major" />
        <el-table-column label="班级" align="center" prop="className" />
        <el-table-column label="学号/工号" align="center" prop="studentNo" />
        <el-table-column label="姓名" align="center" prop="name" />
        <el-table-column label="职称/职务" align="center" prop="jobTitle" />
        <el-table-column label="志愿时长" align="center" prop="volunteerCompleted">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.volunteerCompleted || 0 }}/{{ scope.row.volunteerRequired || 0 }}小时</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="综测总分" align="center" prop="scoreTotal">
          <template #default="scope">
            <el-tag type="primary">{{ scope.row.scoreTotal || 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button v-hasPermi="['system:userExt:query']" link type="primary" icon="View" @click="handleDetail(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['system:userExt:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['system:userExt:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改用户扩展信息对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="800px" append-to-body>
      <el-form ref="userExtFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户ID" prop="userId">
              <el-input v-model="form.userId" placeholder="请输入用户ID" :disabled="!!form.id" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学院" prop="college">
              <el-input v-model="form.college" placeholder="请输入学院" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="专业" prop="major">
              <el-input v-model="form.major" placeholder="请输入专业" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班级" prop="className">
              <el-input v-model="form.className" placeholder="请输入班级" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="学号/工号" prop="studentNo">
              <el-input v-model="form.studentNo" placeholder="请输入学号/工号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="职称/职务" prop="jobTitle">
              <el-input v-model="form.jobTitle" placeholder="请输入职称（教师）或班委职务（学生）" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="志愿时长要求" prop="volunteerRequired">
              <el-input-number v-model="form.volunteerRequired" :min="0" :max="1000" placeholder="请输入志愿时长要求" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="已完成时长" prop="volunteerCompleted">
              <el-input-number v-model="form.volunteerCompleted" :min="0" :max="10000" :precision="2" placeholder="已完成志愿时长" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">综测分数</el-divider>
        <el-row>
          <el-col :span="12">
            <el-form-item label="德育基础分" prop="scoreMoralBase">
              <el-input-number v-model="form.scoreMoralBase" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="德育附加分" prop="scoreMoralExtra">
              <el-input-number v-model="form.scoreMoralExtra" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="智育基础分" prop="scoreIntellectualBase">
              <el-input-number v-model="form.scoreIntellectualBase" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="智育附加分" prop="scoreIntellectualExtra">
              <el-input-number v-model="form.scoreIntellectualExtra" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="体育基础分" prop="scorePhysicalBase">
              <el-input-number v-model="form.scorePhysicalBase" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="体育附加分" prop="scorePhysicalExtra">
              <el-input-number v-model="form.scorePhysicalExtra" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="其他加分" prop="scoreOther">
              <el-input-number v-model="form.scoreOther" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialog.visible" title="用户扩展信息详情" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户账号">{{ detailData.userName }}</el-descriptions-item>
        <el-descriptions-item label="学院">{{ detailData.college }}</el-descriptions-item>
        <el-descriptions-item label="专业">{{ detailData.major }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
        <el-descriptions-item label="学号/工号">{{ detailData.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="职称/职务">{{ detailData.jobTitle }}</el-descriptions-item>
        <el-descriptions-item label="志愿时长">
          {{ detailData.volunteerCompleted || 0 }}/{{ detailData.volunteerRequired || 0 }}小时
        </el-descriptions-item>
        <el-descriptions-item label="德育分">
          基础:{{ detailData.scoreMoralBase || 0 }} + 附加:{{ detailData.scoreMoralExtra || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="智育分">
          基础:{{ detailData.scoreIntellectualBase || 0 }} + 附加:{{ detailData.scoreIntellectualExtra || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="体育分">
          基础:{{ detailData.scorePhysicalBase || 0 }} + 附加:{{ detailData.scorePhysicalExtra || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="其他加分">{{ detailData.scoreOther || 0 }}</el-descriptions-item>
        <el-descriptions-item label="综测总分">
          <el-tag type="danger" size="large">{{ detailData.scoreTotal || 0 }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="UserExt" lang="ts">
import { listUserExt, getUserExt, delUserExt, addUserExt, updateUserExt } from '@/api/system/userExt';
import { UserExtVO, UserExtQuery, UserExtForm } from '@/api/system/types/userExt';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const userExtList = ref<UserExtVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const userExtFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailDialog = reactive<DialogOption>({
  visible: false
});

const initFormData: UserExtForm = {
  id: undefined,
  userId: undefined,
  college: undefined,
  major: undefined,
  className: undefined,
  studentNo: undefined,
  name: undefined,
  jobTitle: undefined,
  volunteerRequired: 0,
  volunteerCompleted: 0,
  scoreMoralBase: 0,
  scoreMoralExtra: 0,
  scoreIntellectualBase: 0,
  scoreIntellectualExtra: 0,
  scorePhysicalBase: 0,
  scorePhysicalExtra: 0,
  scoreOther: 0
}
const data = reactive<PageData<UserExtForm, UserExtQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userId: undefined,
    college: undefined,
    major: undefined,
    className: undefined,
    studentNo: undefined,
    params: {}
  },
  rules: {
    userId: [{ required: true, message: '用户ID不能为空', trigger: 'blur' }]
  }
});

const detailData = ref<UserExtVO>({} as UserExtVO);

const { queryParams, form, rules } = toRefs(data);

/** 查询用户扩展信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await listUserExt(queryParams.value);
  userExtList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  userExtFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: UserExtVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加用户扩展信息';
};

/** 详情按钮操作 */
const handleDetail = async (row: UserExtVO) => {
  const _id = row.id || ids.value[0];
  const res = await getUserExt(_id);
  detailData.value = res.data;
  detailDialog.visible = true;
};

/** 修改按钮操作 */
const handleUpdate = async (row?: UserExtVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getUserExt(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改用户扩展信息';
};

/** 提交按钮 */
const submitForm = () => {
  userExtFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateUserExt(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addUserExt(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: UserExtVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除用户扩展信息编号为"' + _ids + '"的数据项？');
  await delUserExt(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'edu/userExt/export',
    {
      ...queryParams.value
    },
    `userExt_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

