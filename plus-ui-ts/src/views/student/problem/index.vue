<template>
  <div class="p-2">
    <!-- 搜索筛选区域 -->
    <el-card shadow="hover" class="mb-2">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="题目标题" prop="title">
          <el-input
            v-model="queryParams.title"
            placeholder="请输入题目标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="难度" prop="difficulty">
          <el-select v-model="queryParams.difficulty" placeholder="选择难度" clearable style="width: 120px">
            <el-option
              v-for="dict in oj_problem_difficulty"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="知识点" prop="knowledgeTag">
          <el-select
            v-model="queryParams.knowledgeTag"
            placeholder="选择知识点"
            filterable
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="tag in knowledgeTagOptions"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计信息卡片 -->
    <el-row :gutter="10" class="mb-2">
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="题库总数" :value="statistics.totalProblems">
            <template #prefix>
              <el-icon color="#409eff"><Document /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="已解决" :value="statistics.solvedProblems">
            <template #prefix>
              <el-icon color="#67c23a"><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="尝试中" :value="statistics.attemptedProblems">
            <template #prefix>
              <el-icon color="#e6a23c"><Edit /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="通过率" :value="statistics.acceptRate" suffix="%">
            <template #prefix>
              <el-icon color="#f56c6c"><TrendCharts /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 题目列表 -->
    <el-card shadow="hover">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold; font-size: 16px;">题目列表</span>
          <div>
            <el-tag type="success" size="small" style="margin-right: 10px;">
              <el-icon><CircleCheck /></el-icon> 已通过
            </el-tag>
            <el-tag type="warning" size="small" style="margin-right: 10px;">
              <el-icon><Edit /></el-icon> 尝试中
            </el-tag>
            <el-tag type="info" size="small">
              <el-icon><Document /></el-icon> 未开始
            </el-tag>
          </div>
        </div>
      </template>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="mb-2">
        <el-tab-pane label="所有题目" name="all">
          <template #label>
            <span>
              <el-icon><List /></el-icon>
              所有题目
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="收藏题目" name="favorite">
          <template #label>
            <span>
              <el-icon><Star /></el-icon>
              收藏题目
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <el-table
        v-loading="loading"
        :data="problemList"
        border
        stripe
        highlight-current-row
        @row-click="handlePractice"
        style="cursor: pointer;"
      >
        <el-table-column label="状态" align="center" width="80">
          <template #default="scope">
            <el-icon v-if="scope.row.userStatus === 'SOLVED'" color="#67c23a" :size="20">
              <CircleCheck />
            </el-icon>
            <el-icon v-else-if="scope.row.userStatus === 'ATTEMPTED'" color="#e6a23c" :size="20">
              <Edit />
            </el-icon>
            <el-icon v-else color="#909399" :size="20">
              <Document />
            </el-icon>
          </template>
        </el-table-column>

        <el-table-column label="题号" align="center" width="100">
          <template #default="scope">
            <el-link type="primary" :underline="false" @click.stop="handlePractice(scope.row)">
              #{{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>

        <el-table-column label="题目标题" :show-overflow-tooltip="true" min-width="250">
          <template #default="scope">
            <el-link type="primary" :underline="false" @click.stop="handlePractice(scope.row)">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>

        <el-table-column label="难度" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
          </template>
        </el-table-column>

        <el-table-column label="知识点" align="center" width="200">
          <template #default="scope">
            <el-space wrap>
              <el-tag
                v-for="(tag, index) in scope.row.knowledgeTags"
                :key="index"
                size="small"
                type="info"
              >
                {{ tag }}
              </el-tag>
              <span v-if="!scope.row.knowledgeTags || scope.row.knowledgeTags.length === 0" style="color: #909399;">
                暂无
              </span>
            </el-space>
          </template>
        </el-table-column>

        <el-table-column label="通过率" align="center" width="120">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.acceptRate || 0"
              :color="getProgressColor(scope.row.acceptRate)"
              :stroke-width="8"
            >
              <span style="font-size: 12px;">{{ scope.row.acceptRate || 0 }}%</span>
            </el-progress>
          </template>
        </el-table-column>

        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            <span style="color: #909399;">{{ scope.row.submitCount || 0 }}</span>
            /
            <span style="color: #67c23a; font-weight: bold;">{{ scope.row.acceptCount || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" align="center" width="120" fixed="right">
          <template #default="scope">
            <el-button
              :type="scope.row.isFavorite ? 'warning' : 'primary'"
              link
              :icon="scope.row.isFavorite ? StarFilled : Star"
              @click.stop="handleToggleFavorite(scope.row)"
            >
              {{ scope.row.isFavorite ? '已收藏' : '收藏' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>
  </div>
</template>

<script setup name="StudentProblem" lang="ts">
import { listProblem } from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { getAllKnowledgeTags } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { getUserStatistics, getUserProblemStatus } from '@/api/oj/statistics';
import { listFavoriteProblem, addFavorite, removeFavorite, batchCheckFavorite } from '@/api/oj/favorite';
import { useRouter } from 'vue-router';
import { Document, CircleCheck, Edit, TrendCharts, Star, StarFilled, List } from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const total = ref(0);
const activeTab = ref('all'); // 当前激活的标签页

// 知识点标签选项
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() =>
  knowledgeTagList.value.map(tag => tag.tagName)
);

// 统计信息
const statistics = ref({
  totalProblems: 0,
  solvedProblems: 0,
  attemptedProblems: 0,
  acceptRate: 0
});

const queryFormRef = ref<ElFormInstance>();

const data = reactive<PageData<any, ProblemQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: undefined,
    difficulty: undefined,
    problemType: '1', // 只查询系统题库
    status: '1', // 只查询已通过审核的题目
    knowledgeTag: undefined
  },
  rules: {}
});

const { queryParams } = toRefs(data);

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  try {
    let res;
    if (activeTab.value === 'favorite') {
      // 查询收藏题目列表
      res = await listFavoriteProblem(queryParams.value);
    } else {
      // 查询所有题目列表
      res = await listProblem(queryParams.value);
    }
    problemList.value = res.rows;
    total.value = res.total;
    
    // 加载用户题目状态
    await loadUserProblemStatus();
    
    // 加载收藏状态
    await loadFavoriteStatus();
  } catch (error) {
    console.error('获取题目列表失败', error);
  } finally {
    loading.value = false;
  }
};

/** 加载用户题目状态并合并到题目列表 */
const loadUserProblemStatus = async () => {
  try {
    const res = await getUserProblemStatus();
    if (res.data && Array.isArray(res.data)) {
      // 创建状态映射
      const statusMap = new Map();
      res.data.forEach((item: any) => {
        statusMap.set(item.problemId, item.status);
      });
      
      // 将状态合并到题目列表
      problemList.value.forEach((problem: any) => {
        problem.userStatus = statusMap.get(problem.id) || 'UNSOLVED';
      });
    }
  } catch (error) {
    console.error('加载用户题目状态失败', error);
    // 如果失败，设置所有题目为未开始
    problemList.value.forEach((problem: any) => {
      problem.userStatus = 'UNSOLVED';
    });
  }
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

/** 加载收藏状态 */
const loadFavoriteStatus = async () => {
  if (problemList.value.length === 0) return;
  
  try {
    const problemIds = problemList.value.map((p: any) => p.id);
    const res = await batchCheckFavorite(problemIds);
    
    if (res.data) {
      problemList.value.forEach((problem: any) => {
        problem.isFavorite = res.data[problem.id] || false;
      });
    }
  } catch (error) {
    console.error('加载收藏状态失败', error);
    // 如果API失败，默认所有题目未收藏
    problemList.value.forEach((problem: any) => {
      problem.isFavorite = false;
    });
  }
};

/** 切换收藏状态 */
const handleToggleFavorite = async (row: any) => {
  try {
    if (row.isFavorite) {
      // 取消收藏
      await removeFavorite(row.id);
      proxy?.$modal.msgSuccess('取消收藏成功');
      row.isFavorite = false;
      
      // 如果当前在收藏标签页，从列表中移除该题目
      if (activeTab.value === 'favorite') {
        const index = problemList.value.findIndex((p: any) => p.id === row.id);
        if (index !== -1) {
          problemList.value.splice(index, 1);
          total.value--;
        }
      }
    } else {
      // 添加收藏
      await addFavorite(row.id);
      proxy?.$modal.msgSuccess('收藏成功');
      row.isFavorite = true;
    }
  } catch (error) {
    console.error('操作失败', error);
    proxy?.$modal.msgError('操作失败，请重试');
  }
};

/** 标签页切换 */
const handleTabChange = (tabName: string) => {
  activeTab.value = tabName;
  queryParams.value.pageNum = 1;
  getList();
};

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

/** 获取通过率进度条颜色 */
const getProgressColor = (rate: number) => {
  if (rate >= 70) return '#67c23a';
  if (rate >= 40) return '#e6a23c';
  return '#f56c6c';
};

/** 加载知识点标签列表 */
const loadKnowledgeTags = async () => {
  try {
    const res = await getAllKnowledgeTags();
    knowledgeTagList.value = res.data || [];
  } catch (error) {
    console.error('加载知识点标签失败', error);
  }
};

/** 加载用户统计信息 */
const loadStatistics = async () => {
  try {
    const res = await getUserStatistics();
    if (res.data) {
      statistics.value = {
        totalProblems: res.data.totalProblems || 0,
        solvedProblems: res.data.solvedProblems || 0,
        attemptedProblems: res.data.attemptedProblems || 0,
        acceptRate: res.data.acceptRate || 0
      };
    }
  } catch (error) {
    console.error('加载统计信息失败', error);
    // 如果API不存在,使用默认值
    statistics.value = {
      totalProblems: 0,
      solvedProblems: 0,
      attemptedProblems: 0,
      acceptRate: 0
    };
  }
};

onMounted(() => {
  getList();
  loadKnowledgeTags();
  loadStatistics();
});
</script>

<style scoped lang="scss">
.mb-2 {
  margin-bottom: 10px;
}

:deep(.el-table__row) {
  &:hover {
    background-color: #f5f7fa;
  }
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: bold;
}
</style>

