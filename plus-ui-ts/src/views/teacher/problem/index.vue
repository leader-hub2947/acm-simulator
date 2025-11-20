<template>
  <div class="p-2">
    <!-- 搜索功能区 -->
    <transition
      :enter-active-class="proxy?.animate.searchAnimate.enter"
      :leave-active-class="proxy?.animate.searchAnimate.leave"
    >
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="题目标题" prop="title">
              <el-input
                v-model="queryParams.title"
                placeholder="请输入题目标题"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="难度" prop="difficulty">
              <el-select v-model="queryParams.difficulty" placeholder="题目难度" clearable>
                <el-option
                  v-for="dict in oj_problem_difficulty"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 标签导航栏 -->
    <el-card shadow="hover" class="mb-[10px]">
      <el-radio-group v-model="activeTab" size="large" @change="handleTabChange">
        <el-radio-button label="personal">
          <el-icon><Folder /></el-icon>
          <span style="margin-left: 5px;">个人题库</span>
        </el-radio-button>
        <el-radio-button label="pending">
          <el-icon><Clock /></el-icon>
          <span style="margin-left: 5px;">待审核</span>
        </el-radio-button>
        <el-radio-button label="system">
          <el-icon><List /></el-icon>
          <span style="margin-left: 5px;">系统题库</span>
        </el-radio-button>
      </el-radio-group>
    </el-card>

    <!-- 题目列表区域 -->
    <PersonalProblemTab 
      v-if="activeTab === 'personal'" 
      :key="refreshKey" 
      :search-params="queryParams"
      @update:showSearch="showSearch = $event"
    />
    <PendingProblemTab 
      v-if="activeTab === 'pending'" 
      :key="refreshKey" 
      :search-params="queryParams"
      @update:showSearch="showSearch = $event"
    />
    <SystemProblemTab 
      v-if="activeTab === 'system'" 
      :key="refreshKey" 
      :search-params="queryParams"
      @update:showSearch="showSearch = $event"
    />
  </div>
</template>

<script setup name="TeacherProblem" lang="ts">
import { Folder, Clock, List } from '@element-plus/icons-vue';
import PersonalProblemTab from './components/PersonalProblemTab.vue';
import PendingProblemTab from './components/PendingProblemTab.vue';
import SystemProblemTab from './components/SystemProblemTab.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));

const activeTab = ref('personal');
const refreshKey = ref(0);
const showSearch = ref(true);

const queryFormRef = ref<ElFormInstance>();

// 统一的搜索参数
const queryParams = ref({
  title: undefined,
  difficulty: undefined
});

/** 标签页切换 */
const handleTabChange = (tabName: string) => {
  activeTab.value = tabName;
  refreshKey.value++; // 强制刷新组件
};

/** 搜索按钮操作 */
const handleQuery = () => {
  refreshKey.value++; // 触发子组件刷新
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

onMounted(() => {
  // 初始化
});
</script>

<style scoped lang="scss">
:deep(.el-radio-button__inner) {
  display: flex;
  align-items: center;
  padding: 12px 20px;
}
</style>

