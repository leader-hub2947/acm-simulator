<template>
  <div class="p-2">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="活动名称" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入活动名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="活动地点" prop="location">
        <el-input
          v-model="queryParams.location"
          placeholder="请输入活动地点"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="活动状态" prop="activityStatus">
        <el-select v-model="queryParams.activityStatus" placeholder="请选择活动状态" clearable>
          <el-option label="报名中" value="0" />
          <el-option label="进行中" value="1" />
          <el-option label="已结束" value="2" />
          <el-option label="已取消" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="活动时间">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['edu:volunteer:activity:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['edu:volunteer:activity:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['edu:volunteer:activity:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="activityList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="活动名称" align="center" prop="title" :show-overflow-tooltip="true" />
      <el-table-column label="活动地点" align="center" prop="location" :show-overflow-tooltip="true" />
      <el-table-column label="活动时间" align="center" prop="activityTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.activityTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="活动时长" align="center" prop="duration" width="100">
        <template #default="scope">
          {{ scope.row.duration }}小时
        </template>
      </el-table-column>
      <el-table-column label="报名人数" align="center" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.currentParticipants >= scope.row.maxParticipants ? 'danger' : 'success'">
            {{ scope.row.currentParticipants }}/{{ scope.row.maxParticipants }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="活动状态" align="center" prop="activityStatus" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.activityStatus === '0'" type="success">报名中</el-tag>
          <el-tag v-else-if="scope.row.activityStatus === '1'" type="primary">进行中</el-tag>
          <el-tag v-else-if="scope.row.activityStatus === '2'" type="info">已结束</el-tag>
          <el-tag v-else-if="scope.row.activityStatus === '3'" type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="联系人" align="center" prop="contactPerson" />
      <el-table-column label="联系电话" align="center" prop="contactPhone" />
      <el-table-column label="操作" align="center" width="240" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="详情" placement="top">
            <el-button
              link
              type="primary"
              icon="View"
              @click="handleDetail(scope.row)"
            ></el-button>
          </el-tooltip>
          <el-tooltip content="编辑" placement="top">
            <el-button
              link
              type="primary"
              icon="Edit"
              @click="handleUpdate(scope.row)"
              v-hasPermi="['edu:volunteer:activity:edit']"
            ></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              link
              type="danger"
              icon="Delete"
              @click="handleDelete(scope.row)"
              v-hasPermi="['edu:volunteer:activity:remove']"
            ></el-button>
          </el-tooltip>
          <el-dropdown
            @command="(command) => handleCommand(command, scope.row)"
            v-hasPermi="['edu:volunteer:activity:edit']"
          >
            <el-button link type="primary">
              更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="start" v-if="scope.row.activityStatus === '0'">
                  <el-icon><VideoPlay /></el-icon>开始活动
                </el-dropdown-item>
                <el-dropdown-item command="end" v-if="scope.row.activityStatus === '1'">
                  <el-icon><VideoPause /></el-icon>结束活动
                </el-dropdown-item>
                <el-dropdown-item command="cancel" v-if="scope.row.activityStatus === '0'">
                  <el-icon><Close /></el-icon>取消活动
                </el-dropdown-item>
                <el-dropdown-item command="registrations">
                  <el-icon><User /></el-icon>查看报名
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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

    <!-- 添加或修改志愿活动对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="800px" append-to-body>
      <el-form ref="activityFormRef" :model="form" :rules="rules" label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="活动名称" prop="title">
              <el-input v-model="form.title" placeholder="请输入活动名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动地点" prop="location">
              <el-input v-model="form.location" placeholder="请输入活动地点" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动时间" prop="activityTime">
              <el-date-picker
                v-model="form.activityTime"
                type="datetime"
                placeholder="选择活动时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动时长" prop="duration">
              <el-input-number v-model="form.duration" :min="0.5" :step="0.5" :precision="1" />
              <span class="ml-2">小时</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大人数" prop="maxParticipants">
              <el-input-number v-model="form.maxParticipants" :min="1" />
              <span class="ml-2">人</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="contactPerson">
              <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="活动描述" prop="description">
              <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入活动描述" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 活动详情对话框 -->
    <el-dialog title="活动详情" v-model="detailDialog.visible" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动名称">{{ detailDialog.data.title }}</el-descriptions-item>
        <el-descriptions-item label="活动状态">
          <el-tag v-if="detailDialog.data.activityStatus === '0'" type="success">报名中</el-tag>
          <el-tag v-else-if="detailDialog.data.activityStatus === '1'" type="primary">进行中</el-tag>
          <el-tag v-else-if="detailDialog.data.activityStatus === '2'" type="info">已结束</el-tag>
          <el-tag v-else-if="detailDialog.data.activityStatus === '3'" type="danger">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="活动地点">{{ detailDialog.data.location }}</el-descriptions-item>
        <el-descriptions-item label="活动时间">{{ parseTime(detailDialog.data.activityTime) }}</el-descriptions-item>
        <el-descriptions-item label="活动时长">{{ detailDialog.data.duration }}小时</el-descriptions-item>
        <el-descriptions-item label="报名人数">
          {{ detailDialog.data.currentParticipants }}/{{ detailDialog.data.maxParticipants }}人
          （剩余{{ detailDialog.data.remainingQuota }}人）
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailDialog.data.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailDialog.data.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ parseTime(detailDialog.data.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="活动描述" :span="2">{{ detailDialog.data.description }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailDialog.data.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup name="VolunteerActivity" lang="ts">
import { listActivity, getActivity, addActivity, updateActivity, delActivity, updateActivityStatus } from '@/api/volunteer';
import type { VolunteerActivityVO, VolunteerActivityQuery, VolunteerActivityForm } from '@/api/volunteer/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const activityList = ref<VolunteerActivityVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);

const queryFormRef = ref<ElFormInstance>();
const activityFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailDialog = reactive<DialogOption<VolunteerActivityVO>>({
  visible: false,
  title: '',
  data: {} as VolunteerActivityVO
});

const initFormData: VolunteerActivityForm = {
  id: undefined,
  title: '',
  description: '',
  location: '',
  activityTime: '',
  duration: 1,
  maxParticipants: 10,
  contactPerson: '',
  contactPhone: '',
  remark: ''
};
const data = reactive<PageData<VolunteerActivityForm, VolunteerActivityQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: '',
    location: '',
    activityStatus: '',
    beginActivityTime: '',
    endActivityTime: ''
  },
  rules: {
    title: [{ required: true, message: '活动名称不能为空', trigger: 'blur' }],
    location: [{ required: true, message: '活动地点不能为空', trigger: 'blur' }],
    activityTime: [{ required: true, message: '活动时间不能为空', trigger: 'change' }],
    duration: [{ required: true, message: '活动时长不能为空', trigger: 'blur' }],
    maxParticipants: [{ required: true, message: '最大参与人数不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询志愿活动列表 */
const getList = async () => {
  loading.value = true;
  if (dateRange.value && dateRange.value.length === 2) {
    queryParams.value.beginActivityTime = dateRange.value[0];
    queryParams.value.endActivityTime = dateRange.value[1];
  } else {
    queryParams.value.beginActivityTime = '';
    queryParams.value.endActivityTime = '';
  }
  const res = await listActivity(queryParams.value);
  activityList.value = res.rows;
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
  dateRange.value = ['', ''];
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: VolunteerActivityVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加志愿活动';
};

/** 详情按钮操作 */
const handleDetail = async (row: VolunteerActivityVO) => {
  const res = await getActivity(row.id);
  detailDialog.data = res.data;
  detailDialog.visible = true;
};

/** 修改按钮操作 */
const handleUpdate = async (row?: VolunteerActivityVO) => {
  reset();
  const id = row?.id || ids.value[0];
  const res = await getActivity(id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改志愿活动';
};

/** 提交按钮 */
const submitForm = () => {
  activityFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateActivity(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addActivity(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: VolunteerActivityVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除志愿活动编号为"' + _ids + '"的数据项？');
  await delActivity(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.$download(
    'edu/volunteer/activity/export',
    {
      ...queryParams.value
    },
    `volunteer_activity_${new Date().getTime()}.xlsx`
  );
};

/** 更多操作 */
const handleCommand = async (command: string, row: VolunteerActivityVO) => {
  switch (command) {
    case 'start':
      await updateActivityStatus(row.id, '1');
      proxy?.$modal.msgSuccess('活动已开始');
      await getList();
      break;
    case 'end':
      await updateActivityStatus(row.id, '2');
      proxy?.$modal.msgSuccess('活动已结束');
      await getList();
      break;
    case 'cancel':
      await updateActivityStatus(row.id, '3');
      proxy?.$modal.msgSuccess('活动已取消');
      await getList();
      break;
    case 'registrations':
      proxy?.$router.push(`/admin/volunteer/registration?activityId=${row.id}`);
      break;
  }
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  activityFormRef.value?.resetFields();
};

onMounted(() => {
  getList();
});
</script>

