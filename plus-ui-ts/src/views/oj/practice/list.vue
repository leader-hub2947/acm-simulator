<template>
  <div class="p-2">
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

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <span class="card-title">练习题库</span>
          </el-col>
          <right-toolbar
            v-model:showSearch="showSearch"
            @queryTable="getList"
          ></right-toolbar>
        </el-row>
      </template>

      <el-table
        v-loading="loading"
        border
        :data="problemList"
        @row-click="handlePractice"
        style="cursor: pointer"
      >
        <el-table-column label="题目ID" align="center" prop="id" width="80" />
        <el-table-column
          label="题目标题"
          align="center"
          prop="title"
          :show-overflow-tooltip="true"
          min-width="200"
        />
        <el-table-column label="难度" align="center" prop="difficulty" width="100">
          <template #default="scope">
            <el-tag :type="getDifficultyType(scope.row.difficulty)" size="small">
              {{ getDifficultyLabel(scope.row.difficulty) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="知识点" align="center" width="150">
          <template #default="scope">
            <el-tag
              v-for="(tag, index) in scope.row.knowledgeTags?.slice(0, 2)"
              :key="index"
              size="small"
              style="margin-right: 5px"
            >
              {{ tag }}
            </el-tag>
            <el-tag v-if="scope.row.knowledgeTags?.length > 2" size="small" type="info">
              +{{ scope.row.knowledgeTags.length - 2 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="通过率" align="center" width="120">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.acceptRate || 0"
              :color="getProgressColor(scope.row.acceptRate)"
              :show-text="false"
              style="width: 60px; margin-right: 5px"
            />
            <span>{{ scope.row.acceptRate || 0 }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            {{ scope.row.submitCount || 0 }} / {{ scope.row.acceptCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="我的状态" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.userStatus === 'accepted'" type="success" size="small">
              已通过
            </el-tag>
            <el-tag v-else-if="scope.row.userStatus === 'attempted'" type="warning" size="small">
              尝试中
            </el-tag>
            <el-tag v-else type="info" size="small">
              未尝试
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column
          label="操作"
          fixed="right"
          width="100"
          align="center"
          class-name="small-padding fixed-width"
        >
          <template #default="scope">
            <el-button
              type="primary"
              link
              icon="EditPen"
              @click.stop="handlePractice(scope.row)"
            >
              开始练习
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

<script setup name="PracticeList" lang="ts">
import { listPracticeProblems } from '@/api/oj/practice';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { useRouter } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const queryParams = ref<ProblemQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  difficulty: undefined
});

/** 查询练习题目列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listPracticeProblems(queryParams.value);
    problemList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取题目列表失败', error);
  } finally {
    loading.value = false;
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

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

// 获取难度标签
const getDifficultyLabel = (difficulty: number) => {
  const map: Record<number, string> = {
    1: '简单',
    2: '中等',
    3: '困难'
  };
  return map[difficulty] || '';
};

// 获取难度类型
const getDifficultyType = (difficulty: number) => {
  const map: Record<number, any> = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  };
  return map[difficulty] || 'info';
};

// 获取进度条颜色
const getProgressColor = (percentage: number) => {
  if (percentage >= 80) return '#67c23a';
  if (percentage >= 50) return '#e6a23c';
  return '#f56c6c';
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.card-title {
  font-size: 16px;
  font-weight: bold;
}

:deep(.el-table__row) {
  &:hover {
    cursor: pointer;
  }
}
</style>

