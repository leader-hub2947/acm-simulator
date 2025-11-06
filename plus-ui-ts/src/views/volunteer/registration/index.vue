<template>
  <div class="p-2">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="申请类型" prop="applyType">
        <el-select v-model="queryParams.applyType" placeholder="请选择申请类型" clearable>
          <el-option label="报名" value="1" />
          <el-option label="取消报名" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核状态" prop="registrationStatus">
        <el-select v-model="queryParams.registrationStatus" placeholder="请选择审核状态" clearable>
          <el-option label="待审核" value="0" />
          <el-option label="已通过" value="1" />
          <el-option label="已拒绝" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['edu:volunteer:registration:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="registrationList">
      <el-table-column label="活动名称" align="center" prop="activityTitle" :show-overflow-tooltip="true" />
      <el-table-column label="学生姓名" align="center" prop="userName" />
      <el-table-column label="学号" align="center" prop="studentNo" />
      <el-table-column label="班级" align="center" prop="className" />
      <el-table-column label="申请类型" align="center" prop="applyType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.applyType === '1'" type="success">报名</el-tag>
          <el-tag v-else type="warning">取消报名</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" prop="registrationStatus" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.registrationStatus === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="scope.row.registrationStatus === '1'" type="success">已通过</el-tag>
          <el-tag v-else type="danger">已拒绝</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="实际时长" align="center" prop="actualDuration" width="100">
        <template #default="scope">
          <span v-if="scope.row.actualDuration">{{ scope.row.actualDuration }}小时</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="240" class-name="small-padding fixed-width">
        <template #default="scope">
          <template v-if="scope.row.registrationStatus === '0'">
            <el-button
              link
              type="success"
              icon="Check"
              @click="handleAudit(scope.row, '1')"
              v-hasPermi="['edu:volunteer:registration:audit']"
            >通过</el-button>
            <el-button
              link
              type="danger"
              icon="Close"
              @click="handleAudit(scope.row, '2')"
              v-hasPermi="['edu:volunteer:registration:audit']"
            >拒绝</el-button>
          </template>
          <template v-else>
            <el-button
              link
              type="primary"
              icon="View"
              @click="handleDetail(scope.row)"
            >详情</el-button>
            <el-button
              link
              type="primary"
              icon="Clock"
              @click="handleUpdateDuration(scope.row)"
              v-hasPermi="['edu:volunteer:registration:edit']"
              v-if="scope.row.registrationStatus === '1' && scope.row.applyType === '1'"
            >设置时长</el-button>
          </template>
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

    <!-- 审核对话框 -->
    <el-dialog :title="auditDialog.title" v-model="auditDialog.visible" width="500px" append-to-body>
      <el-form ref="auditFormRef" :model="auditForm" label-width="80px">
        <el-form-item label="审核意见">
          <el-input v-model="auditForm.auditReason" type="textarea" :rows="4" placeholder="请输入审核意见（选填）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitAudit">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 设置时长对话框 -->
    <el-dialog title="设置实际参与时长" v-model="durationDialog.visible" width="500px" append-to-body>
      <el-form ref="durationFormRef" :model="durationForm" :rules="durationRules" label-width="120px">
        <el-form-item label="实际参与时长" prop="actualDuration">
          <el-input-number v-model="durationForm.actualDuration" :min="0" :step="0.5" :precision="1" />
          <span class="ml-2">小时</span>
        </el-form-item>
        <el-form-item label="是否实际参与" prop="isParticipated">
          <el-radio-group v-model="durationForm.isParticipated">
            <el-radio label="1">是</el-radio>
            <el-radio label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="durationDialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitDuration">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="报名详情" v-model="detailDialog.visible" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动名称" :span="2">{{ detailDialog.data.activityTitle }}</el-descriptions-item>
        <el-descriptions-item label="学生姓名">{{ detailDialog.data.userName }}</el-descriptions-item>
        <el-descriptions-item label="学号">{{ detailDialog.data.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ detailDialog.data.className }}</el-descriptions-item>
        <el-descriptions-item label="申请类型">
          <el-tag v-if="detailDialog.data.applyType === '1'" type="success">报名</el-tag>
          <el-tag v-else type="warning">取消报名</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请原因" :span="2">{{ detailDialog.data.applyReason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag v-if="detailDialog.data.registrationStatus === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="detailDialog.data.registrationStatus === '1'" type="success">已通过</el-tag>
          <el-tag v-else type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ detailDialog.data.auditUserName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间" :span="2">{{ parseTime(detailDialog.data.auditTime) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核意见" :span="2">{{ detailDialog.data.auditReason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="实际时长">{{ detailDialog.data.actualDuration || 0 }}小时</el-descriptions-item>
        <el-descriptions-item label="是否实际参与">
          <el-tag v-if="detailDialog.data.isParticipated === '1'" type="success">是</el-tag>
          <el-tag v-else type="info">否</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间" :span="2">{{ parseTime(detailDialog.data.createTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup name="VolunteerRegistration" lang="ts">
import { listRegistration, getRegistration, auditRegistration, updateDuration } from '@/api/volunteer';
import type { VolunteerRegistrationVO, VolunteerRegistrationQuery } from '@/api/volunteer/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();

const registrationList = ref<VolunteerRegistrationVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const auditFormRef = ref<ElFormInstance>();
const durationFormRef = ref<ElFormInstance>();

const auditDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const durationDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailDialog = reactive<DialogOption<VolunteerRegistrationVO>>({
  visible: false,
  title: '',
  data: {} as VolunteerRegistrationVO
});

const data = reactive<PageData<any, VolunteerRegistrationQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    activityId: route.query.activityId as string | undefined,
    applyType: '',
    registrationStatus: ''
  },
  rules: {}
});

const auditForm = ref({
  id: '',
  status: '',
  auditReason: ''
});

const durationForm = ref({
  id: '',
  actualDuration: 0,
  isParticipated: '1'
});

const durationRules = ref({
  actualDuration: [{ required: true, message: '实际参与时长不能为空', trigger: 'blur' }],
  isParticipated: [{ required: true, message: '请选择是否实际参与', trigger: 'change' }]
});

const { queryParams } = toRefs(data);

/** 查询志愿活动报名列表 */
const getList = async () => {
  loading.value = true;
  const res = await listRegistration(queryParams.value);
  registrationList.value = res.rows;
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

/** 审核按钮操作 */
const handleAudit = (row: VolunteerRegistrationVO, status: string) => {
  auditForm.value = {
    id: row.id as string,
    status: status,
    auditReason: ''
  };
  auditDialog.title = status === '1' ? '审核通过' : '审核拒绝';
  auditDialog.visible = true;
};

/** 提交审核 */
const submitAudit = async () => {
  await auditRegistration(auditForm.value.id, auditForm.value.status, auditForm.value.auditReason);
  proxy?.$modal.msgSuccess('审核成功');
  auditDialog.visible = false;
  await getList();
};

/** 设置时长按钮操作 */
const handleUpdateDuration = (row: VolunteerRegistrationVO) => {
  durationForm.value = {
    id: row.id as string,
    actualDuration: row.actualDuration || 0,
    isParticipated: row.isParticipated || '1'
  };
  durationDialog.visible = true;
};

/** 提交时长更新 */
const submitDuration = () => {
  durationFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      await updateDuration(
        durationForm.value.id,
        durationForm.value.actualDuration,
        durationForm.value.isParticipated
      );
      proxy?.$modal.msgSuccess('更新成功');
      durationDialog.visible = false;
      await getList();
    }
  });
};

/** 详情按钮操作 */
const handleDetail = async (row: VolunteerRegistrationVO) => {
  const res = await getRegistration(row.id);
  detailDialog.data = res.data;
  detailDialog.visible = true;
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.$download(
    'edu/volunteer/registration/export',
    {
      ...queryParams.value
    },
    `volunteer_registration_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

