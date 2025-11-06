<template>
  <div class="p-2">
    <el-row :gutter="20">
      <el-col :span="24" class="mb-4">
        <el-card shadow="never">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="text-lg font-bold">可报名活动</span>
              <el-button type="primary" link @click="handleMyRegistrations">我的报名记录</el-button>
            </div>
          </template>
          
          <el-row :gutter="20">
            <el-col
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
              v-for="activity in activityList"
              :key="activity.id"
              class="mb-4"
            >
              <el-card shadow="hover" class="activity-card">
                <template #header>
                  <div class="card-header">
                    <span class="activity-title">{{ activity.title }}</span>
                    <el-tag :type="getStatusType(activity.remainingQuota)">
                      剩余{{ activity.remainingQuota }}名额
                    </el-tag>
                  </div>
                </template>
                
                <div class="activity-content">
                  <div class="info-item">
                    <el-icon><Location /></el-icon>
                    <span>{{ activity.location }}</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Clock /></el-icon>
                    <span>{{ parseTime(activity.activityTime, '{y}-{m}-{d} {h}:{i}') }}</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Timer /></el-icon>
                    <span>{{ activity.duration }}小时</span>
                  </div>
                  <div class="info-item">
                    <el-icon><User /></el-icon>
                    <span>{{ activity.currentParticipants }}/{{ activity.maxParticipants }}人</span>
                  </div>
                  <div class="description" v-if="activity.description">
                    {{ activity.description }}
                  </div>
                </div>

                <template #footer>
                  <div class="card-footer">
                    <el-button
                      v-if="!activity.hasRegistered"
                      type="primary"
                      :disabled="activity.remainingQuota <= 0"
                      @click="handleRegister(activity)"
                    >
                      <el-icon class="mr-1"><Check /></el-icon>
                      立即报名
                    </el-button>
                    <template v-else>
                      <el-tag v-if="activity.registrationStatus === '0'" type="warning">审核中</el-tag>
                      <el-tag v-else-if="activity.registrationStatus === '1'" type="success">已报名</el-tag>
                      <el-tag v-else type="danger">已拒绝</el-tag>
                      <el-button
                        v-if="activity.registrationStatus === '1'"
                        type="danger"
                        link
                        @click="handleCancel(activity)"
                      >取消报名</el-button>
                    </template>
                    <el-button type="primary" link @click="handleViewDetail(activity)">查看详情</el-button>
                  </div>
                </template>
              </el-card>
            </el-col>
          </el-row>

          <div v-if="activityList.length === 0" class="text-center py-8">
            <el-empty description="暂无可报名的活动" />
          </div>

          <pagination
            v-show="total > 0"
            :total="total"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="getList"
          />
        </el-card>
      </el-col>
    </el-row>

    <!-- 取消报名对话框 -->
    <el-dialog title="取消报名" v-model="cancelDialog.visible" width="500px" append-to-body>
      <el-form ref="cancelFormRef" :model="cancelForm" :rules="cancelRules" label-width="80px">
        <el-form-item label="取消原因" prop="reason">
          <el-input
            v-model="cancelForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入取消报名的原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelDialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitCancel">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 活动详情对话框 -->
    <el-dialog title="活动详情" v-model="detailDialog.visible" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动名称" :span="2">{{ detailDialog.data.title }}</el-descriptions-item>
        <el-descriptions-item label="活动地点">{{ detailDialog.data.location }}</el-descriptions-item>
        <el-descriptions-item label="活动时间">{{ parseTime(detailDialog.data.activityTime) }}</el-descriptions-item>
        <el-descriptions-item label="活动时长">{{ detailDialog.data.duration }}小时</el-descriptions-item>
        <el-descriptions-item label="报名人数">
          {{ detailDialog.data.currentParticipants }}/{{ detailDialog.data.maxParticipants }}人
          （剩余{{ detailDialog.data.remainingQuota }}人）
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailDialog.data.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailDialog.data.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="活动描述" :span="2">{{ detailDialog.data.description }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailDialog.data.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup name="AvailableActivity" lang="ts">
import { listAvailableActivity, registerActivity, cancelRegistration, getActivity } from '@/api/volunteer';
import type { VolunteerActivityVO } from '@/api/volunteer/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const activityList = ref<VolunteerActivityVO[]>([]);
const loading = ref(false);
const total = ref(0);

const cancelFormRef = ref<ElFormInstance>();

const queryParams = ref({
  pageNum: 1,
  pageSize: 12
});

const cancelDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailDialog = reactive<DialogOption<VolunteerActivityVO>>({
  visible: false,
  title: '',
  data: {} as VolunteerActivityVO
});

const cancelForm = ref({
  activityId: '',
  reason: ''
});

const cancelRules = ref({
  reason: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }]
});

/** 查询可报名活动列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listAvailableActivity(queryParams.value);
    activityList.value = res.rows;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

/** 获取状态标签类型 */
const getStatusType = (remainingQuota: number) => {
  if (remainingQuota <= 0) return 'danger';
  if (remainingQuota <= 5) return 'warning';
  return 'success';
};

/** 报名按钮操作 */
const handleRegister = async (activity: VolunteerActivityVO) => {
  try {
    await proxy?.$modal.confirm(`确认报名参加"${activity.title}"活动吗？`);
    await registerActivity(activity.id);
    proxy?.$modal.msgSuccess('报名成功，请等待审核');
    await getList();
  } catch (error) {
    // 用户取消操作
  }
};

/** 取消报名按钮操作 */
const handleCancel = (activity: VolunteerActivityVO) => {
  cancelForm.value = {
    activityId: activity.id as string,
    reason: ''
  };
  cancelDialog.visible = true;
};

/** 提交取消报名 */
const submitCancel = () => {
  cancelFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      await cancelRegistration(cancelForm.value.activityId, cancelForm.value.reason);
      proxy?.$modal.msgSuccess('取消报名申请已提交，请等待审核');
      cancelDialog.visible = false;
      await getList();
    }
  });
};

/** 查看详情 */
const handleViewDetail = async (activity: VolunteerActivityVO) => {
  const res = await getActivity(activity.id);
  detailDialog.data = res.data;
  detailDialog.visible = true;
};

/** 我的报名记录 */
const handleMyRegistrations = () => {
  proxy?.$router.push('/volunteer/my-registrations');
};

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
.activity-card {
  height: 100%;
  display: flex;
  flex-direction: column;

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .activity-title {
    font-weight: bold;
    font-size: 16px;
  }
}

.activity-content {
  flex: 1;
  
  .info-item {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    color: #666;
    
    .el-icon {
      margin-right: 8px;
      font-size: 16px;
    }
  }
  
  .description {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #eee;
    color: #999;
    font-size: 14px;
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>

