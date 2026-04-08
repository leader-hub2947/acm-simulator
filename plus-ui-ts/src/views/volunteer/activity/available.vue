<template>
  <div class="volunteer-activity-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="page-title">
            <el-icon class="title-icon"><Calendar /></el-icon>
            <h1>志愿活动</h1>
          </div>
          <div class="volunteer-hours-progress">
            <div class="progress-header">
              <div class="progress-title">
                <el-icon class="progress-icon"><TrendCharts /></el-icon>
                <span>志愿时长进度</span>
              </div>
              <div class="progress-stats">
                <span class="completed-hours">{{ Number(volunteerHours.volunteerCompleted).toFixed(1) }}</span>
                <span class="separator">/</span>
                <span class="required-hours">{{ volunteerHours.volunteerRequired }}小时</span>
              </div>
            </div>
            <el-progress
              :percentage="volunteerHoursPercentage"
              :color="volunteerProgressColor"
              :stroke-width="16"
              :show-text="false"
              class="hours-progress-bar"
            />
            <div class="progress-footer">
              <span class="remaining-text">
                {{ volunteerHoursRemaining > 0 ? `还需完成 ${volunteerHoursRemaining} 小时` : '已达标！' }}
              </span>
              <el-tag 
                :type="volunteerHoursPercentage >= 100 ? 'success' : 'warning'" 
                size="small"
                effect="dark"
              >
                {{ volunteerHoursPercentage >= 100 ? '已完成' : `${volunteerHoursPercentage}%` }}
              </el-tag>
            </div>
          </div>
        </div>
        <div class="header-right">
          <div class="stats-cards">
            <div class="stat-card available">
              <div class="stat-icon">
                <el-icon><CollectionTag /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ availableCount }}</div>
                <div class="stat-label">可报名</div>
              </div>
            </div>
            <div class="stat-card registered">
              <div class="stat-icon">
                <el-icon><DocumentChecked /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ registeredCount }}</div>
                <div class="stat-label">我的报名</div>
              </div>
            </div>
            <div class="stat-card completed">
              <div class="stat-icon">
                <el-icon><Medal /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ completedCount }}</div>
                <div class="stat-label">已完成</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索区域 -->
    <transition
      enter-active-class="animate__animated animate__fadeInDown"
      leave-active-class="animate__animated animate__fadeOutUp"
    >
      <div v-show="showSearch" class="search-card">
        <el-card shadow="hover" class="search-container">
          <template #header>
            <div class="search-header">
              <el-icon class="search-icon"><Search /></el-icon>
              <span class="search-title">高级搜索</span>
              <el-button 
                link
                icon="Close" 
                @click="showSearch = false"
                class="close-btn"
              />
            </div>
          </template>
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="advanced-search-form">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="活动标题" prop="title">
                  <el-input
                    v-model="queryParams.title"
                    placeholder="请输入活动标题关键词"
                    clearable
                    prefix-icon="Search"
                    @keyup.enter="handleQuery"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="活动地点" prop="location">
                  <el-input
                    v-model="queryParams.location"
                    placeholder="请输入活动地点"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-form-item label="活动时间" prop="activityTime">
                  <el-date-picker
                    v-model="queryParams.activityTimeRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24" class="search-actions">
                <el-button type="primary" icon="Search" @click="handleQuery" class="search-btn">
                  搜索活动
                </el-button>
                <el-button icon="Refresh" @click="resetQuery" class="reset-btn">
                  重置条件
                </el-button>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 标签导航栏 -->
    <div class="tab-navigation">
      <el-card shadow="hover" class="nav-container">
        <div class="nav-header">
          <div class="nav-title">
            <el-icon><Grid /></el-icon>
            <span>活动分类</span>
          </div>
          <div class="nav-actions">
            <el-tooltip content="搜索" placement="top">
              <el-button 
                link
                :icon="showSearch ? 'View' : 'Search'" 
                @click="showSearch = !showSearch"
                class="action-btn"
              />
            </el-tooltip>
            <el-tooltip content="刷新数据" placement="top">
              <el-button link icon="Refresh" @click="handleRefresh" class="action-btn" />
            </el-tooltip>
          </div>
        </div>
        <el-radio-group v-model="activeTab" size="large" @change="handleTabChange" class="enhanced-tabs">
          <el-radio-button label="available" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><CollectionTag /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">可报名活动</span>
                <span class="tab-desc">浏览可参与的活动</span>
              </div>
              <div class="tab-badge" v-if="availableCount > 0">{{ availableCount }}</div>
            </div>
          </el-radio-button>
          <el-radio-button label="registered" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><DocumentChecked /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">我的报名</span>
                <span class="tab-desc">查看报名申请状态</span>
              </div>
              <div class="tab-badge pending" v-if="registeredCount > 0">{{ registeredCount }}</div>
            </div>
          </el-radio-button>
          <el-radio-button label="completed" class="tab-item">
            <div class="tab-content">
              <div class="tab-icon">
                <el-icon><Medal /></el-icon>
              </div>
              <div class="tab-info">
                <span class="tab-title">我的记录</span>
                <span class="tab-desc">查看完成的活动</span>
              </div>
              <div class="tab-badge system" v-if="completedCount > 0">{{ completedCount }}</div>
            </div>
          </el-radio-button>
        </el-radio-group>
      </el-card>
    </div>

    <!-- 活动列表区域 -->
    <div class="activity-content">
      <transition name="fade-slide" mode="out-in">
        <!-- 可报名活动标签页 -->
        <div v-if="activeTab === 'available'" key="available">
          <el-card shadow="hover" class="activity-list-card">
            <template #header>
              <div class="card-header">
                <div class="header-left">
                  <div class="header-title">
                    <el-icon class="title-icon"><List /></el-icon>
                    <span class="title-text">可报名活动列表</span>
                    <el-tag type="success" size="small" class="count-tag">
                      共 {{ availableTotal }} 个活动
                    </el-tag>
                  </div>
                  <p class="header-desc">选择感兴趣的志愿活动，立即报名参与</p>
                </div>
              </div>
            </template>

            <el-table
              v-loading="availableLoading"
              :data="availableList"
              class="enhanced-table"
              :row-class-name="getAvailableRowClassName"
            >
              <el-table-column label="活动标题" min-width="200" :show-overflow-tooltip="true">
                <template #default="scope">
                  <el-link type="primary" :underline="false" @click="handleViewDetail(scope.row)">
                    {{ scope.row.title }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column label="活动地点" prop="location" width="150" :show-overflow-tooltip="true" />
              <el-table-column label="活动时间" width="180">
                <template #default="scope">
                  {{ parseTime(scope.row.activityTime, '{y}-{m}-{d} {h}:{i}') }}
                </template>
              </el-table-column>
              <el-table-column label="活动时长" width="100" align="center">
                <template #default="scope">
                  {{ scope.row.duration }}小时
                </template>
              </el-table-column>
              <el-table-column label="报名人数" width="120" align="center">
                <template #default="scope">
                  <el-progress 
                    :percentage="(scope.row.currentParticipants / scope.row.maxParticipants * 100)" 
                    :format="() => `${scope.row.currentParticipants}/${scope.row.maxParticipants}`"
                    :color="getProgressColor(scope.row.remainingQuota)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="剩余名额" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.remainingQuota)" size="small">
                    {{ scope.row.remainingQuota }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="scope">
                  <el-button
                    v-if="!scope.row.hasRegistered"
                    type="primary"
                    size="small"
                    :disabled="scope.row.remainingQuota <= 0"
                    @click="handleRegister(scope.row)"
                  >
                    <el-icon class="mr-1"><Check /></el-icon>
                    立即报名
                  </el-button>
                  <el-tag v-else-if="scope.row.registrationStatus === '0'" type="warning" size="small">审核中</el-tag>
                  <el-tag v-else-if="scope.row.registrationStatus === '1'" type="success" size="small">已报名</el-tag>
                  <el-tag v-else type="danger" size="small">已拒绝</el-tag>
                  <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div v-if="availableList.length === 0" class="empty-state">
              <el-empty description="暂无可报名的活动" />
            </div>

            <pagination
              v-show="availableTotal > 0"
              :total="availableTotal"
              v-model:page="availableQueryParams.pageNum"
              v-model:limit="availableQueryParams.pageSize"
              @pagination="getAvailableList"
            />
          </el-card>
        </div>

        <!-- 我的报名标签页 -->
        <div v-else-if="activeTab === 'registered'" key="registered">
          <el-card shadow="hover" class="activity-list-card">
            <template #header>
              <div class="card-header">
                <div class="header-left">
                  <div class="header-title">
                    <el-icon class="title-icon"><List /></el-icon>
                    <span class="title-text">我的报名记录</span>
                    <el-tag type="info" size="small" class="count-tag">
                      共 {{ registeredTotal }} 条记录
                    </el-tag>
                  </div>
                  <p class="header-desc">查看您提交的所有志愿活动报名申请</p>
                </div>
              </div>
            </template>

            <el-table
              v-loading="registeredLoading"
              :data="registeredList"
              class="enhanced-table"
            >
              <el-table-column label="活动标题" min-width="200" :show-overflow-tooltip="true">
                <template #default="scope">
                  <el-link type="primary" :underline="false" @click="handleViewRegistrationDetail(scope.row)">
                    {{ scope.row.activityTitle }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column label="报名时间" width="180">
                <template #default="scope">
                  {{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}') }}
                </template>
              </el-table-column>
              <el-table-column label="报名类型" width="120" align="center">
                <template #default="scope">
                  <el-tag size="small">{{ scope.row.applyType === '1' ? '个人报名' : '团队报名' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="审核状态" width="120" align="center">
                <template #default="scope">
                  <el-tag v-if="scope.row.registrationStatus === '0'" type="warning" size="small">待审核</el-tag>
                  <el-tag v-else-if="scope.row.registrationStatus === '1'" type="success" size="small">已通过</el-tag>
                  <el-tag v-else-if="scope.row.registrationStatus === '2'" type="danger" size="small">已拒绝</el-tag>
                  <el-tag v-else-if="scope.row.registrationStatus === '3'" type="info" size="small">已取消</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="审核意见" min-width="150" :show-overflow-tooltip="true">
                <template #default="scope">
                  {{ scope.row.auditReason || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="scope">
                  <el-button type="primary" link size="small" @click="handleViewRegistrationDetail(scope.row)">详情</el-button>
                  <el-button
                    v-if="scope.row.registrationStatus === '0'"
                    type="danger"
                    link
                    size="small"
                    @click="handleDeleteRegistration(scope.row)"
                  >取消报名</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div v-if="registeredList.length === 0" class="empty-state">
              <el-empty description="暂无报名记录" />
            </div>

            <pagination
              v-show="registeredTotal > 0"
              :total="registeredTotal"
              v-model:page="registeredQueryParams.pageNum"
              v-model:limit="registeredQueryParams.pageSize"
              @pagination="getRegisteredList"
            />
          </el-card>
        </div>

        <!-- 我的记录标签页 -->
        <div v-else-if="activeTab === 'completed'" key="completed">
          <el-card shadow="hover" class="activity-list-card">
            <template #header>
              <div class="card-header">
                <div class="header-left">
                  <div class="header-title">
                    <el-icon class="title-icon"><Medal /></el-icon>
                    <span class="title-text">我的志愿记录</span>
                    <el-tag type="success" size="small" class="count-tag">
                      共 {{ completedTotal }} 条记录
                    </el-tag>
                  </div>
                  <p class="header-desc">您的志愿服务历程，每一刻都值得铭记</p>
                </div>
              </div>
            </template>

            <div v-loading="completedLoading" class="timeline-container">
              <el-empty v-if="completedList.length === 0" description="暂无完成记录">
                <template #image>
                  <el-icon :size="100" color="var(--el-text-color-placeholder)">
                    <Medal />
                  </el-icon>
                </template>
              </el-empty>
              
              <el-timeline v-else class="volunteer-timeline">
                <el-timeline-item
                  v-for="(item, index) in completedList"
                  :key="index"
                  :timestamp="parseTime(item.activityTime, '{y}-{m}-{d}')"
                  placement="top"
                  :hollow="false"
                  :color="getTimelineColor(index)"
                  size="large"
                  class="timeline-item"
                >
                  <div class="timeline-content">
                    <div class="activity-record">
                      <el-icon class="record-icon" :color="getTimelineColor(index)">
                        <Medal />
                      </el-icon>
                      <span class="record-text">
                        <span class="record-title">{{ item.activityTitle }}</span>
                        <span class="record-duration">({{ Number(item.actualDuration).toFixed(1) }}小时)</span>
                      </span>
                    </div>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
          </el-card>
        </div>
      </transition>
    </div>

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

    <!-- 报名记录详情对话框 -->
    <el-dialog title="报名记录详情" v-model="registrationDetailDialog.visible" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动标题" :span="2">{{ registrationDetailDialog.data.activityTitle }}</el-descriptions-item>
        <el-descriptions-item label="学生姓名">{{ registrationDetailDialog.data.userName }}</el-descriptions-item>
        <el-descriptions-item label="学号">{{ registrationDetailDialog.data.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ registrationDetailDialog.data.className }}</el-descriptions-item>
        <el-descriptions-item label="报名类型">
          {{ registrationDetailDialog.data.applyType === '1' ? '个人报名' : '团队报名' }}
        </el-descriptions-item>
        <el-descriptions-item label="报名时间" :span="2">
          {{ parseTime(registrationDetailDialog.data.createTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="报名理由" :span="2">
          {{ registrationDetailDialog.data.applyReason || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag v-if="registrationDetailDialog.data.registrationStatus === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="registrationDetailDialog.data.registrationStatus === '1'" type="success">已通过</el-tag>
          <el-tag v-else-if="registrationDetailDialog.data.registrationStatus === '2'" type="danger">已拒绝</el-tag>
          <el-tag v-else-if="registrationDetailDialog.data.registrationStatus === '3'" type="info">已取消</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">
          {{ registrationDetailDialog.data.auditUserName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核时间" :span="2">
          {{ parseTime(registrationDetailDialog.data.auditTime) || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核意见" :span="2">
          {{ registrationDetailDialog.data.auditReason || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="实际时长" v-if="registrationDetailDialog.data.actualDuration">
          {{ registrationDetailDialog.data.actualDuration }}小时
        </el-descriptions-item>
        <el-descriptions-item label="参与状态" v-if="registrationDetailDialog.data.isParticipated">
          <el-tag v-if="registrationDetailDialog.data.isParticipated === '1'" type="success">已参与</el-tag>
          <el-tag v-else type="info">未参与</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>



    <!-- 返回顶部按钮 -->
    <el-backtop :right="40" :bottom="40" />
  </div>
</template>

<script setup name="AvailableActivity" lang="ts">
import { ref, reactive, computed, onMounted, getCurrentInstance } from 'vue';
import type { ComponentInternalInstance } from 'vue';
import type { FormInstance } from 'element-plus';
import { 
  Calendar, 
  CollectionTag, 
  DocumentChecked, 
  Medal, 
  Search, 
  Close, 
  Grid, 
  Refresh, 
  List,
  Check,
  TrendCharts,
  Clock
} from '@element-plus/icons-vue';
import { 
  listAvailableActivity, 
  registerActivity, 
  cancelRegistration, 
  getActivity,
  listMyRegistration,
  getRegistration,
  getVolunteerHours,
  delRegistration,
  listFinishedRecords
} from '@/api/volunteer';
import type { VolunteerActivityVO, VolunteerRegistrationVO, VolunteerHoursVO, VolunteerFinishedRecordVO } from '@/api/volunteer/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ========== 标签页状态 ==========
const activeTab = ref('available');
const showSearch = ref(false);

// ========== 统计数据 ==========
const availableCount = ref(0);
const registeredCount = ref(0);
const completedCount = ref(0);

// ========== 志愿时长数据 ==========
const volunteerHours = ref({
  volunteerRequired: 0,
  volunteerCompleted: 0
});

// 志愿时长完成百分比
const volunteerHoursPercentage = computed(() => {
  const required = Number(volunteerHours.value.volunteerRequired) || 0;
  const completed = Number(volunteerHours.value.volunteerCompleted) || 0;
  
  if (required <= 0) return 0;
  const percentage = (completed / required) * 100;
  return Math.min(Math.round(percentage), 100);
});

// 剩余需完成时长
const volunteerHoursRemaining = computed(() => {
  const required = Number(volunteerHours.value.volunteerRequired) || 0;
  const completed = Number(volunteerHours.value.volunteerCompleted) || 0;
  const remaining = required - completed;
  return Math.max(Math.round(remaining * 10) / 10, 0); // 保留一位小数
});

// 进度条颜色
const volunteerProgressColor = computed(() => {
  const percentage = volunteerHoursPercentage.value;
  if (percentage >= 100) return '#67c23a';
  if (percentage >= 60) return '#409eff';
  if (percentage >= 30) return '#e6a23c';
  return '#f56c6c';
});

// ========== 可报名活动数据 ==========
const availableList = ref<VolunteerActivityVO[]>([]);
const availableLoading = ref(false);
const availableTotal = ref(0);
const availableQueryParams = ref({
  pageNum: 1,
  pageSize: 10
});

// ========== 我的报名数据 ==========
const registeredList = ref<VolunteerRegistrationVO[]>([]);
const registeredLoading = ref(false);
const registeredTotal = ref(0);
const registeredQueryParams = ref({
  pageNum: 1,
  pageSize: 10
});

// ========== 我的记录数据 ==========
const completedList = ref<VolunteerFinishedRecordVO[]>([]);
const completedLoading = ref(false);
const completedTotal = ref(0);

// ========== 搜索表单 ==========
const queryFormRef = ref<FormInstance>();
const queryParams = ref({
  title: '',
  location: '',
  activityTimeRange: [] as string[]
});

// ========== 对话框数据 ==========
const detailDialog = reactive({
  visible: false,
  title: '',
  data: {} as VolunteerActivityVO
});

const registrationDetailDialog = reactive({
  visible: false,
  title: '',
  data: {} as VolunteerRegistrationVO
});

// ========== 查询可报名活动列表 ==========
const getAvailableList = async () => {
  availableLoading.value = true;
  try {
    const params = {
      ...availableQueryParams.value,
      title: queryParams.value.title || undefined,
      location: queryParams.value.location || undefined,
      beginActivityTime: queryParams.value.activityTimeRange?.[0] || undefined,
      endActivityTime: queryParams.value.activityTimeRange?.[1] || undefined
    };
    const res = await listAvailableActivity(params);
    availableList.value = res.rows;
    availableTotal.value = res.total;
    availableCount.value = res.total;
  } finally {
    availableLoading.value = false;
  }
};

// ========== 查询我的报名列表 ==========
const getRegisteredList = async () => {
  registeredLoading.value = true;
  try {
    // 查询除已完成外的所有状态（待审核、已通过、已拒绝、已取消）
    const res = await listMyRegistration(registeredQueryParams.value);
    // 过滤出未完成的记录（排除实际参与状态为已参与的）
    registeredList.value = res.rows.filter((item: VolunteerRegistrationVO) => 
      item.isParticipated !== '1'
    );
    registeredTotal.value = registeredList.value.length;
    registeredCount.value = registeredList.value.length;
  } finally {
    registeredLoading.value = false;
  }
};

// ========== 查询我的完成记录（时间轴数据） ==========
const getCompletedList = async () => {
  completedLoading.value = true;
  try {
    const res = await listFinishedRecords();
    completedList.value = res.data || [];
    completedTotal.value = completedList.value.length;
    completedCount.value = completedList.value.length;
  } finally {
    completedLoading.value = false;
  }
};

// ========== 标签页切换 ==========
const handleTabChange = (tab: string) => {
  if (tab === 'available') {
    getAvailableList();
  } else if (tab === 'registered') {
    getRegisteredList();
  } else if (tab === 'completed') {
    getCompletedList();
  }
};

// ========== 搜索操作 ==========
const handleQuery = () => {
  availableQueryParams.value.pageNum = 1;
  getAvailableList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value = {
    title: '',
    location: '',
    activityTimeRange: []
  };
  handleQuery();
};

// ========== 刷新数据 ==========
const handleRefresh = () => {
  handleTabChange(activeTab.value);
  proxy?.$modal.msgSuccess('刷新成功');
};

// ========== 获取状态标签类型 ==========
const getStatusType = (remainingQuota: number) => {
  if (remainingQuota <= 0) return 'danger';
  if (remainingQuota <= 5) return 'warning';
  return 'success';
};

// ========== 获取进度条颜色 ==========
const getProgressColor = (remainingQuota: number) => {
  if (remainingQuota <= 0) return '#f56c6c';
  if (remainingQuota <= 5) return '#e6a23c';
  return '#67c23a';
};

// ========== 获取表格行类名 ==========
const getAvailableRowClassName = ({ row }: { row: VolunteerActivityVO }) => {
  if (row.remainingQuota <= 0) return 'danger-row';
  if (row.remainingQuota <= 5) return 'warning-row';
  return '';
};

// ========== 报名操作 ==========
const handleRegister = async (activity: VolunteerActivityVO) => {
  try {
    await proxy?.$modal.confirm(`确认报名参加"${activity.title}"活动吗?`);
    await registerActivity(activity.id);
    proxy?.$modal.msgSuccess('报名成功，请等待审核');
    await getAvailableList();
  } catch (error) {
    // 用户取消操作
  }
};

// ========== 取消报名操作 ==========
const handleDeleteRegistration = async (registration: VolunteerRegistrationVO) => {
  try {
    await proxy?.$modal.confirm(`确认取消报名"${registration.activityTitle}"吗?此操作将删除该报名记录！`);
    await delRegistration(registration.id);
    proxy?.$modal.msgSuccess('取消报名成功');
    await getRegisteredList();
    await getAvailableList(); // 刷新可报名列表
  } catch (error) {
    // 用户取消操作
  }
};

// ========== 查看活动详情 ==========
const handleViewDetail = async (activity: VolunteerActivityVO) => {
  const res = await getActivity(activity.id);
  detailDialog.data = res.data;
  detailDialog.visible = true;
};

// ========== 查看报名记录详情 ==========
const handleViewRegistrationDetail = async (registration: VolunteerRegistrationVO) => {
  const res = await getRegistration(registration.id);
  registrationDetailDialog.data = res.data;
  registrationDetailDialog.visible = true;
};

// ========== 获取志愿时长数据 ==========
const fetchVolunteerHours = async () => {
  try {
    const res = await getVolunteerHours();
    console.log('志愿时长接口返回:', res); // 调试日志
    
    // 处理不同的响应结构
    const data: any = res.data || res;
    
    if (data && (data.volunteerRequired !== undefined || data.volunteerCompleted !== undefined)) {
      volunteerHours.value = {
        volunteerRequired: Number(data.volunteerRequired) || 0,
        volunteerCompleted: Number(data.volunteerCompleted) || 0
      };
    } else {
      console.warn('志愿时长数据格式异常:', data);
    }
  } catch (error) {
    console.error('获取志愿时长失败:', error);
  }
};

// ========== 时间轴颜色工具函数 ==========
const getTimelineColor = (index: number) => {
  const colors = ['#67c23a', '#409eff', '#e6a23c', '#f56c6c', '#9c27b0'];
  return colors[index % colors.length];
};

const getTimelineTagType = (index: number): 'success' | 'primary' | 'warning' | 'danger' | 'info' => {
  const types: ('success' | 'primary' | 'warning' | 'danger' | 'info')[] = ['success', 'primary', 'warning', 'danger', 'info'];
  return types[index % types.length];
};

// ========== 页面加载时获取数据 ==========
onMounted(() => {
  getAvailableList();
  getRegisteredList();
  getCompletedList();
  fetchVolunteerHours();
});
</script>

<style lang="scss" scoped>
// ========== 主容器样式 ==========
.volunteer-activity-container {
  padding: 20px 24px;
  background: linear-gradient(135deg, var(--el-bg-color) 0%, var(--el-fill-color-light) 100%);
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;

  // 添加背景动画效果
  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(103, 194, 58, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(230, 162, 60, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 50% 50%, rgba(64, 158, 255, 0.02) 0%, transparent 60%);
    pointer-events: none;
    z-index: 0;
    animation: backgroundFloat 20s ease-in-out infinite;
  }
}

// ========== 页面头部样式 ==========
.page-header {
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    padding: 24px;
    background: var(--el-bg-color-overlay);
    border-radius: 16px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    transition: all 0.3s ease;
    
    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    .header-left {
      flex: 1;
      
      .page-title {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        
        .title-icon {
          font-size: 32px;
          color: var(--el-color-primary);
          animation: pulse 2s ease-in-out infinite;
        }
        
        h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(135deg, #67c23a 0%, #409eff 50%, #e6a23c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-size: 200% auto;
          animation: gradient-shift 3s ease infinite;
        }
      }
      
      .volunteer-hours-progress {
        background: linear-gradient(135deg, rgba(64, 158, 255, 0.05) 0%, rgba(103, 194, 58, 0.05) 100%);
        border-radius: 12px;
        padding: 16px;
        border: 2px solid var(--el-border-color-lighter);
        transition: all 0.3s ease;
        
        &:hover {
          border-color: var(--el-color-primary);
          box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
          transform: translateY(-2px);
        }
        
        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          
          .progress-title {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 600;
            color: var(--el-text-color-primary);
            
            .progress-icon {
              font-size: 18px;
              color: var(--el-color-primary);
              animation: pulse 2s ease-in-out infinite;
            }
          }
          
          .progress-stats {
            display: flex;
            align-items: baseline;
            gap: 4px;
            font-weight: 600;
            
            .completed-hours {
              font-size: 22px;
              color: var(--el-color-primary);
              font-weight: 700;
            }
            
            .separator {
              font-size: 14px;
              color: var(--el-text-color-secondary);
              margin: 0 2px;
            }
            
            .required-hours {
              font-size: 14px;
              color: var(--el-text-color-regular);
            }
          }
        }
        
        .hours-progress-bar {
          margin-bottom: 10px;
          
          :deep(.el-progress-bar__outer) {
            border-radius: 8px;
            background-color: var(--el-fill-color-light);
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
          }
          
          :deep(.el-progress-bar__inner) {
            border-radius: 8px;
            transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
          }
        }
        
        .progress-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          
          .remaining-text {
            font-size: 13px;
            color: var(--el-text-color-secondary);
            font-weight: 500;
          }
          
          .el-tag {
            font-weight: 600;
            border-radius: 8px;
            padding: 4px 10px;
          }
        }
      }
      
      .page-description {
        margin: 0;
        color: var(--el-text-color-secondary);
        font-size: 14px;
        line-height: 1.6;
      }
    }
    
    .header-right {
      .stats-cards {
        display: flex;
        gap: 16px;
        
        .stat-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          border-radius: 12px;
          background: var(--el-bg-color);
          border: 2px solid transparent;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          position: relative;
          overflow: hidden;
          
          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
            transition: left 0.5s;
          }
          
          &:hover {
            transform: translateY(-4px) scale(1.02);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
            
            &::before {
              left: 100%;
            }
          }
          
          .stat-icon {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            font-size: 24px;
            transition: all 0.3s ease;
          }
          
          &.available {
            border-color: rgba(103, 194, 58, 0.2);
            
            &:hover {
              border-color: var(--el-color-success);
              background: linear-gradient(135deg, rgba(103, 194, 58, 0.05) 0%, transparent 100%);
            }
            
            .stat-icon {
              background: linear-gradient(135deg, rgba(103, 194, 58, 0.15) 0%, rgba(103, 194, 58, 0.25) 100%);
              color: var(--el-color-success);
              box-shadow: 0 4px 12px rgba(103, 194, 58, 0.2);
            }
          }
          
          &.registered {
            border-color: rgba(64, 158, 255, 0.2);
            
            &:hover {
              border-color: var(--el-color-primary);
              background: linear-gradient(135deg, rgba(64, 158, 255, 0.05) 0%, transparent 100%);
            }
            
            .stat-icon {
              background: linear-gradient(135deg, rgba(64, 158, 255, 0.15) 0%, rgba(64, 158, 255, 0.25) 100%);
              color: var(--el-color-primary);
              box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
            }
          }
          
          &.completed {
            border-color: rgba(230, 162, 60, 0.2);
            
            &:hover {
              border-color: var(--el-color-warning);
              background: linear-gradient(135deg, rgba(230, 162, 60, 0.05) 0%, transparent 100%);
            }
            
            .stat-icon {
              background: linear-gradient(135deg, rgba(230, 162, 60, 0.15) 0%, rgba(230, 162, 60, 0.25) 100%);
              color: var(--el-color-warning);
              box-shadow: 0 4px 12px rgba(230, 162, 60, 0.2);
            }
          }
          
          .stat-info {
            .stat-number {
              font-size: 24px;
              font-weight: 700;
              color: var(--el-text-color-primary);
              line-height: 1.2;
            }
            
            .stat-label {
              font-size: 12px;
              color: var(--el-text-color-secondary);
              margin-top: 4px;
              font-weight: 500;
            }
          }
        }
      }
    }
  }
}

// ========== 搜索区域样式 ==========
.search-card {
  margin-bottom: 16px;
  position: relative;
  z-index: 1;
  
  .search-container {
    border-radius: 12px;
    border: none;
    background: var(--el-bg-color-overlay);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    
    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    :deep(.el-card__header) {
      border-bottom: 2px solid var(--el-border-color-lighter);
      padding: 16px 20px;
      background: linear-gradient(135deg, transparent 0%, rgba(64, 158, 255, 0.02) 100%);
      
      .search-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        
        .search-icon {
          font-size: 18px;
          color: var(--el-color-primary);
          margin-right: 8px;
        }
        
        .search-title {
          font-weight: 600;
          font-size: 16px;
          color: var(--el-text-color-primary);
          flex: 1;
        }
        
        .close-btn {
          transition: all 0.3s ease;
          
          &:hover {
            color: var(--el-color-danger);
            transform: rotate(90deg);
          }
        }
      }
    }
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .advanced-search-form {
    :deep(.el-form-item) {
      margin-bottom: 16px;
      
      .el-form-item__label {
        font-weight: 500;
        color: var(--el-text-color-primary);
      }
      
      .el-input,
      .el-date-editor {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        
        &:hover {
          border-color: var(--el-color-primary);
          box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
        }
        
        &:focus-within {
          border-color: var(--el-color-primary);
          box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
        }
      }
    }
    
    .search-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-start;
      
      .el-button {
        border-radius: 8px;
        font-weight: 500;
        padding: 10px 24px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
        }
        
        &.search-btn {
          background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
          border: none;
          
          &:hover {
            background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
          }
        }
        
        &.reset-btn {
          &:hover {
            background-color: var(--el-fill-color-light);
          }
        }
      }
    }
  }
}

// ========== 标签导航栏样式 ==========
.tab-navigation {
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  
  .nav-container {
    border-radius: 12px;
    border: none;
    background: var(--el-bg-color-overlay);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    transition: all 0.3s ease;
    
    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    :deep(.el-card__body) {
      padding: 16px 20px;
    }
    
    .nav-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      
      .nav-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        font-size: 16px;
        color: var(--el-text-color-primary);
        
        .el-icon {
          font-size: 18px;
          color: var(--el-color-primary);
        }
      }
      
      .nav-actions {
        display: flex;
        gap: 8px;
        
        .action-btn {
          font-size: 18px;
          padding: 8px;
          border-radius: 8px;
          transition: all 0.3s ease;
          
          &:hover {
            color: var(--el-color-primary);
            background-color: var(--el-fill-color-light);
          }
        }
      }
    }
    
    .enhanced-tabs {
      display: flex;
      gap: 12px;
      width: 100%;
      
      :deep(.el-radio-button) {
        flex: 1;
        
        .el-radio-button__inner {
          width: 100%;
          border-radius: 8px;
          border: 2px solid var(--el-border-color-lighter);
          padding: 16px 20px;
          font-weight: 500;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: var(--el-bg-color);
          
          .tab-content {
            display: flex;
            align-items: center;
            gap: 12px;
            
            .tab-icon {
              font-size: 20px;
              transition: all 0.3s ease;
            }
            
            .tab-info {
              flex: 1;
              text-align: left;
              
              .tab-title {
                display: block;
                font-size: 15px;
                font-weight: 600;
                margin-bottom: 2px;
              }
              
              .tab-desc {
                display: block;
                font-size: 12px;
                opacity: 0.7;
                font-weight: 400;
              }
            }
            
            .tab-badge {
              min-width: 24px;
              height: 24px;
              padding: 0 8px;
              border-radius: 12px;
              background: var(--el-color-primary-light-9);
              color: var(--el-color-primary);
              font-size: 12px;
              font-weight: 600;
              display: flex;
              align-items: center;
              justify-content: center;
              
              &.pending {
                background: var(--el-color-info-light-9);
                color: var(--el-color-info);
              }
              
              &.system {
                background: var(--el-color-success-light-9);
                color: var(--el-color-success);
              }
            }
          }
        }
        
        &:hover .el-radio-button__inner {
          color: var(--el-color-primary);
          border-color: var(--el-color-primary);
          background-color: var(--el-fill-color-light);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
          
          .tab-icon {
            transform: scale(1.1);
          }
        }
        
        &.is-active .el-radio-button__inner {
          background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
          color: #ffffff;
          border-color: var(--el-color-primary);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
          
          .tab-info .tab-desc {
            opacity: 0.9;
          }
          
          .tab-badge {
            background: rgba(255, 255, 255, 0.2);
            color: #ffffff;
          }
        }
      }
    }
  }
}

// ========== 活动列表卡片样式 ==========
.activity-content {
  position: relative;
  z-index: 1;
  
  .activity-list-card {
    border-radius: 12px;
    border: none;
    background: var(--el-bg-color-overlay);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    transition: all 0.3s ease;
    
    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    :deep(.el-card__header) {
      border-bottom: 2px solid var(--el-border-color-lighter);
      padding: 20px;
      background: linear-gradient(135deg, transparent 0%, rgba(64, 158, 255, 0.02) 100%);
    }
    
    :deep(.el-card__body) {
      padding: 0;
    }
  }
  
  .card-header {
    .header-left {
      .header-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        
        .title-icon {
          font-size: 20px;
          color: var(--el-color-primary);
        }
        
        .title-text {
          font-weight: 600;
          font-size: 16px;
          color: var(--el-text-color-primary);
        }
        
        .count-tag {
          margin-left: 8px;
          border-radius: 12px;
          padding: 4px 12px;
        }
      }
      
      .header-desc {
        margin: 0;
        color: var(--el-text-color-secondary);
        font-size: 14px;
        line-height: 1.6;
      }
    }
  }
}

// ========== 表格样式优化 ==========
.enhanced-table {
  :deep(.el-table) {
    --el-table-border-color: var(--el-border-color-lighter);
    --el-table-header-bg-color: var(--el-fill-color-light);
    --el-table-header-text-color: var(--el-text-color-primary);
    --el-table-row-hover-bg-color: var(--el-fill-color-light);
    
    .el-table__header th {
      font-weight: 600;
      color: var(--el-text-color-primary);
      background: linear-gradient(135deg, var(--el-fill-color-light) 0%, var(--el-fill-color-lighter) 100%);
      border-bottom: 2px solid var(--el-border-color-lighter);
    }
    
    .el-table__body tr {
      transition: all 0.3s ease;
      
      &:hover {
        background-color: var(--el-fill-color-light);
      }
      
      td {
        border-bottom: 1px solid var(--el-border-color-lighter);
        padding: 14px 0;
        
        .el-link {
          font-weight: 500;
          transition: all 0.3s ease;
          
          &:hover {
            transform: translateX(2px);
          }
        }
        
        .el-button {
          border-radius: 6px;
          font-weight: 500;
          transition: all 0.3s ease;
          
          &:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          }
        }
        
        .el-tag {
          border-radius: 6px;
          font-weight: 500;
          border: none;
          transition: all 0.3s ease;
          
          &:hover {
            transform: scale(1.05);
          }
        }
        
        .el-progress {
          :deep(.el-progress__text) {
            font-size: 12px;
            font-weight: 600;
          }
        }
      }
    }
  }
  
  :deep(.danger-row) {
    background-color: var(--el-color-danger-light-9) !important;
    
    &:hover {
      background-color: var(--el-color-danger-light-8) !important;
    }
  }
  
  :deep(.warning-row) {
    background-color: var(--el-color-warning-light-9) !important;
    
    &:hover {
      background-color: var(--el-color-warning-light-8) !important;
    }
  }
}

// ========== 空状态样式 ==========
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  
  :deep(.el-empty__description) {
    margin-top: 16px;
    color: var(--el-text-color-secondary);
    font-size: 14px;
  }
  
  :deep(.el-empty__image) {
    opacity: 0.5;
  }
}

// ========== 时间轴容器样式 ==========
.timeline-container {
  padding: 30px 40px;
  min-height: 400px;
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.02) 0%, rgba(64, 158, 255, 0.02) 50%, rgba(230, 162, 60, 0.02) 100%);
  border-radius: 12px;
  
  .volunteer-timeline {
    padding: 20px 0;
    
    .timeline-item {
      margin-bottom: 24px;
      
      :deep(.el-timeline-item__timestamp) {
        font-size: 16px;
        font-weight: 700;
        color: var(--el-color-primary);
        margin-bottom: 16px;
        letter-spacing: 1px;
        padding: 6px 16px;
        background: linear-gradient(135deg, rgba(64, 158, 255, 0.1) 0%, rgba(64, 158, 255, 0.05) 100%);
        border-radius: 20px;
        display: inline-block;
        border: 2px solid rgba(64, 158, 255, 0.2);
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
      }
      
      :deep(.el-timeline-item__node) {
        width: 18px;
        height: 18px;
        border-width: 4px;
        box-shadow: 0 0 0 6px rgba(64, 158, 255, 0.15), 0 2px 12px rgba(0, 0, 0, 0.2);
        transition: all 0.3s ease;
        
        &:hover {
          transform: scale(1.3);
          box-shadow: 0 0 0 8px rgba(64, 158, 255, 0.25), 0 4px 16px rgba(0, 0, 0, 0.3);
        }
      }
      
      :deep(.el-timeline-item__tail) {
        border-left-width: 3px;
        border-left-color: var(--el-border-color);
        border-left-style: solid;
      }
      
      .timeline-content {
        .activity-record {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 24px;
          background: linear-gradient(135deg, var(--el-bg-color) 0%, var(--el-fill-color-lighter) 100%);
          border-radius: 12px;
          border: 2px solid transparent;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          
          &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            width: 5px;
            height: 100%;
            background: linear-gradient(180deg, var(--el-color-primary) 0%, var(--el-color-success) 100%);
            transition: width 0.4s ease;
          }
          
          &:hover {
            transform: translateX(12px) scale(1.02);
            border-color: var(--el-color-primary);
            background: linear-gradient(135deg, var(--el-fill-color-light) 0%, var(--el-fill-color) 100%);
            box-shadow: 0 8px 28px rgba(64, 158, 255, 0.25);
            
            &::before {
              width: 8px;
            }
            
            .record-icon {
              transform: rotate(360deg) scale(1.2);
            }
            
            .record-title {
              color: var(--el-color-primary);
            }
          }
          
          .record-icon {
            font-size: 32px;
            flex-shrink: 0;
            transition: all 0.6s ease;
            filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.15));
          }
          
          .record-text {
            display: flex;
            align-items: baseline;
            gap: 12px;
            flex: 1;
            
            .record-title {
              font-size: 18px;
              font-weight: 700;
              color: var(--el-text-color-primary);
              line-height: 1.6;
              transition: all 0.3s ease;
            }
            
            .record-duration {
              font-size: 15px;
              font-weight: 700;
              color: var(--el-color-success);
              white-space: nowrap;
              padding: 4px 12px;
              background: linear-gradient(135deg, rgba(103, 194, 58, 0.1) 0%, rgba(103, 194, 58, 0.05) 100%);
              border-radius: 16px;
              border: 2px solid rgba(103, 194, 58, 0.3);
              box-shadow: 0 2px 6px rgba(103, 194, 58, 0.15);
            }
          }
        }
      }
    }
  }
}

// ========== 分页样式 ==========
:deep(.pagination-container) {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 16px 20px;
  
  .el-pagination {
    .el-pager li {
      border-radius: 6px;
      transition: all 0.3s ease;
      
      &:hover {
        color: var(--el-color-primary);
        background-color: var(--el-fill-color-light);
      }
      
      &.active {
        color: #ffffff;
        background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
      }
    }
  }
}

// ========== 对话框样式 ==========
:deep(.el-dialog) {
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  
  .el-dialog__header {
    border-bottom: 2px solid var(--el-border-color-lighter);
    padding: 20px;
    background: linear-gradient(135deg, transparent 0%, rgba(64, 158, 255, 0.02) 100%);
    
    .el-dialog__title {
      font-weight: 600;
      font-size: 18px;
      color: var(--el-text-color-primary);
    }
    
    .el-dialog__headerbtn {
      font-size: 20px;
      
      .el-dialog__close {
        color: var(--el-text-color-secondary);
        transition: all 0.3s ease;
        
        &:hover {
          color: var(--el-color-danger);
          transform: rotate(90deg);
        }
      }
    }
  }
  
  .el-dialog__body {
    padding: 20px;
    
    .el-descriptions {
      border-radius: 8px;
      overflow: hidden;
      
      :deep(.el-descriptions__label) {
        font-weight: 600;
        background: var(--el-fill-color-light);
      }
      
      :deep(.el-descriptions__content) {
        font-weight: 500;
      }
    }
    
    .el-form {
      .el-form-item__label {
        font-weight: 600;
      }
      
      .el-input,
      .el-textarea {
        :deep(.el-input__inner),
        :deep(.el-textarea__inner) {
          border-radius: 8px;
          transition: all 0.3s ease;
          
          &:hover {
            border-color: var(--el-color-primary);
            box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
          }
          
          &:focus {
            border-color: var(--el-color-primary);
            box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
          }
        }
      }
    }
  }
  
  .el-dialog__footer {
    border-top: 1px solid var(--el-border-color-lighter);
    padding: 16px 20px;
    background: var(--el-fill-color-light);
    
    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      
      .el-button {
        border-radius: 8px;
        font-weight: 500;
        padding: 10px 24px;
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        &.el-button--primary {
          background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
          border: none;
          
          &:hover {
            background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
          }
        }
      }
    }
  }
}

// ========== 动画效果 ==========
@keyframes backgroundFloat {
  0%, 100% { 
    transform: translateY(0px) rotate(0deg); 
    opacity: 1;
  }
  33% { 
    transform: translateY(-10px) rotate(1deg); 
    opacity: 0.8;
  }
  66% { 
    transform: translateY(5px) rotate(-1deg); 
    opacity: 0.9;
  }
}

@keyframes pulse {
  0%, 100% { 
    transform: scale(1); 
    opacity: 1;
  }
  50% { 
    transform: scale(1.05); 
    opacity: 0.8;
  }
}

@keyframes gradient-shift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

// ========== 响应式设计 ==========
@media (max-width: 768px) {
  .volunteer-activity-container {
    padding: 12px 16px;
  }
  
  .page-header {
    .header-content {
      flex-direction: column;
      padding: 16px;
      
      .header-left {
        width: 100%;
        
        .page-title h1 {
          font-size: 22px;
        }
        
        .volunteer-hours-progress {
          padding: 12px;
          
          .progress-header {
            .progress-title {
              font-size: 13px;
              
              .progress-icon {
                font-size: 16px;
              }
            }
            
            .progress-stats {
              .completed-hours {
                font-size: 18px;
              }
              
              .required-hours {
                font-size: 13px;
              }
            }
          }
          
          .hours-progress-bar {
            :deep(.el-progress-bar) {
              .el-progress-bar__outer {
                height: 12px !important;
              }
            }
          }
          
          .progress-footer {
            .remaining-text {
              font-size: 12px;
            }
          }
        }
      }
      
      .header-right {
        width: 100%;
        
        .stats-cards {
          width: 100%;
          flex-wrap: wrap;
          
          .stat-card {
            flex: 1;
            min-width: calc(50% - 8px);
            padding: 12px 16px;
            
            .stat-icon {
              width: 40px;
              height: 40px;
              font-size: 20px;
            }
            
            .stat-info .stat-number {
              font-size: 20px;
            }
          }
        }
      }
    }
  }
  
  .tab-navigation .nav-container .enhanced-tabs {
    :deep(.el-radio-button) {
      .el-radio-button__inner {
        padding: 12px 16px;
        
        .tab-content {
          .tab-info {
            .tab-title {
              font-size: 14px;
            }
            
            .tab-desc {
              font-size: 11px;
            }
          }
        }
      }
    }
  }
  
  .search-card .advanced-search-form .search-actions {
    flex-direction: column;
    
    .el-button {
      width: 100%;
    }
  }
  
  .enhanced-table :deep(.el-table) {
    font-size: 13px;
    
    .el-table__header th,
    .el-table__body td {
      padding: 10px 0;
    }
  }
  
  .timeline-container {
    padding: 16px;
    
    .volunteer-timeline {
      padding: 12px 0;
      
      .timeline-item {
        margin-bottom: 16px;
        
        :deep(.el-timeline-item__timestamp) {
          font-size: 14px;
          padding: 4px 12px;
        }
        
        :deep(.el-timeline-item__node) {
          width: 14px;
          height: 14px;
          border-width: 3px;
        }
        
        .timeline-content {
          .activity-record {
            padding: 12px 16px;
            
            &::before {
              width: 4px;
            }
            
            &:hover {
              transform: translateX(8px) scale(1.01);
              
              &::before {
                width: 6px;
              }
            }
            
            .record-icon {
              font-size: 24px;
            }
            
            .record-text {
              flex-direction: column;
              align-items: flex-start;
              gap: 6px;
              
              .record-title {
                font-size: 15px;
              }
              
              .record-duration {
                font-size: 13px;
                padding: 3px 10px;
              }
            }
          }
        }
      }
    }
  }
}

// ========== 深色主题支持 ==========
html.dark {
  .volunteer-activity-container {
    background: linear-gradient(135deg, var(--el-bg-color) 0%, var(--el-fill-color-dark) 100%);
    
    &::before {
      background: 
        radial-gradient(circle at 20% 80%, rgba(103, 194, 58, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(230, 162, 60, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, rgba(64, 158, 255, 0.03) 0%, transparent 60%);
    }
  }
  
  .page-header,
  .search-card,
  .tab-navigation,
  .activity-content .activity-list-card {
    :deep(.el-card) {
      background-color: var(--el-bg-color-overlay);
      border-color: var(--el-border-color-darker);
    }
  }
  
  .enhanced-table :deep(.el-table) {
    --el-table-border-color: var(--el-border-color-darker);
    --el-table-header-bg-color: var(--el-fill-color-darker);
    --el-table-row-hover-bg-color: var(--el-fill-color-dark);
  }
}
</style>

