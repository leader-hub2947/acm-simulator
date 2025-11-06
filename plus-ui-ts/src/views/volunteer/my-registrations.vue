<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <span class="text-lg font-bold">我的报名记录</span>
      </template>

      <el-table v-loading="loading" :data="registrationList">
        <el-table-column label="活动名称" align="center" prop="activityTitle" :show-overflow-tooltip="true" />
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
        <el-table-column label="审核时间" align="center" prop="auditTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.auditTime) || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="120">
          <template #default="scope">
            <el-button
              link
              type="primary"
              icon="View"
              @click="handleDetail(scope.row)"
            >详情</el-button>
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

    <!-- 详情对话框 -->
    <el-dialog title="报名详情" v-model="detailDialog.visible" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动名称" :span="2">{{ detailDialog.data.activityTitle }}</el-descriptions-item>
        <el-descriptions-item label="申请类型">
          <el-tag v-if="detailDialog.data.applyType === '1'" type="success">报名</el-tag>
          <el-tag v-else type="warning">取消报名</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag v-if="detailDialog.data.registrationStatus === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="detailDialog.data.registrationStatus === '1'" type="success">已通过</el-tag>
          <el-tag v-else type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请原因" :span="2">{{ detailDialog.data.applyReason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ detailDialog.data.auditUserName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ parseTime(detailDialog.data.auditTime) || '-' }}</el-descriptions-item>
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

<script setup name="MyRegistrations" lang="ts">
import { listMyRegistration, getRegistration } from '@/api/volunteer';
import type { VolunteerRegistrationVO } from '@/api/volunteer/types';

const registrationList = ref<VolunteerRegistrationVO[]>([]);
const loading = ref(false);
const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10
});

const detailDialog = reactive<DialogOption<VolunteerRegistrationVO>>({
  visible: false,
  title: '',
  data: {} as VolunteerRegistrationVO
});

/** 查询我的报名记录 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listMyRegistration(queryParams.value);
    registrationList.value = res.rows;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

/** 详情按钮操作 */
const handleDetail = async (row: VolunteerRegistrationVO) => {
  const res = await getRegistration(row.id);
  detailDialog.data = res.data;
  detailDialog.visible = true;
};

onMounted(() => {
  getList();
});
</script>

