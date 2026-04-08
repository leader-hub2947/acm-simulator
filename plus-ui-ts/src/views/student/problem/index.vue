<template>
  <div class="student-problem-container">
    <!-- 搜索功能区 -->
    <transition
      :enter-active-class="proxy?.animate.searchAnimate.enter"
      :leave-active-class="proxy?.animate.searchAnimate.leave"
    >
      <div v-show="showSearch && !(activeTab === 'myCollection' && collectionList.length === 0)" class="search-card">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                🔍 {{ activeTab === 'problemList' ? '题库搜索' : '收藏搜索' }}
              </span>
            </div>
          </template>
          
          <!-- 题库列表搜索 -->
          <el-form 
            v-if="activeTab === 'problemList'"
            ref="queryFormRef" 
            :model="queryParams" 
            :inline="true" 
            class="problem-form"
          >
            <el-form-item label="题目标题" prop="title" class="flex-1">
              <el-input
                v-model="queryParams.title"
                placeholder="请输入题目标题关键词"
                clearable
                prefix-icon="Search"
                @keyup.enter="handleQuery"
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="难度" prop="difficulty">
              <el-select v-model="queryParams.difficulty" placeholder="请选择难度" clearable class="w-full">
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
          
          <!-- 收藏列表搜索 -->
          <el-form 
            v-else
            ref="collectionFormRef" 
            :model="collectionQuery" 
            :inline="true" 
            class="problem-form"
          >
            <el-form-item label="题目标题" prop="title" class="flex-1">
              <el-input
                v-model="collectionQuery.title"
                placeholder="请输入题目标题关键词"
                clearable
                prefix-icon="Search"
                @keyup.enter="handleCollectionQuery"
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="难度" prop="difficulty">
              <el-select v-model="collectionQuery.difficulty" placeholder="请选择难度" clearable class="w-full">
                <el-option
                  v-for="dict in oj_problem_difficulty"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="知识点" prop="knowledgeTag">
              <el-input
                v-model="collectionQuery.knowledgeTag"
                placeholder="请输入知识点标签"
                clearable
                class="w-full"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleCollectionQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetCollectionQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 题目列表区域 -->
    <div class="problem-card">
      <el-card shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="card-title-section">
              <span class="card-icon">📚</span>
              <span class="card-title">学习中心</span>
              
              <!-- 标签页导航 -->
              <div class="tab-navigation">
                <div 
                  class="tab-item" 
                  :class="{ active: activeTab === 'problemList' }"
                  @click="switchTab('problemList')"
                >
                  <el-icon class="tab-icon">
                    <List />
                  </el-icon>
                  <span class="tab-text">题库列表</span>
                  <div class="tab-indicator"></div>
                </div>
                <div 
                  class="tab-item" 
                  :class="{ active: activeTab === 'myCollection' }"
                  @click="switchTab('myCollection')"
                >
                  <el-icon class="tab-icon">
                    <Star />
                  </el-icon>
                  <span class="tab-text">我的收藏</span>
                  <el-badge 
                    v-if="collectionCount > 0" 
                    :value="collectionCount" 
                    class="collection-badge"
                  />
                  <div class="tab-indicator"></div>
                </div>
              </div>
              
              <!-- 统计信息 - 仅在题库列表页显示 -->
              <div v-if="activeTab === 'problemList'" class="progress-info">
                <el-tag effect="light" type="info">共 {{ total }} 题</el-tag>
                <div class="completion-stats">
                  <div class="stat-item">
                    <span class="stat-label">已完成</span>
                    <span class="stat-value accepted">{{ getCompletionStats().accepted }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">进行中</span>
                    <span class="stat-value attempted">{{ getCompletionStats().attempted }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">未开始</span>
                    <span class="stat-value not-attempted">{{ getCompletionStats().notAttempted }}</span>
                  </div>
                </div>
                <div class="progress-bar-container">
                  <el-progress 
                    :percentage="getCompletionPercentage()" 
                    :color="getProgressColor()"
                    :stroke-width="6"
                    :show-text="false"
                  />
                  <span class="progress-text">{{ getCompletionPercentage() }}% 完成</span>
                </div>
              </div>
              
              <!-- 收藏统计信息 -->
              <div v-else class="collection-info">
                <el-tag effect="light" type="warning">
                  <el-icon><Star /></el-icon>
                  共收藏 {{ collectionTotal }} 题
                </el-tag>
              </div>
            </div>
            <right-toolbar
              v-model:showSearch="showSearch"
              @queryTable="activeTab === 'problemList' ? handleQuery : handleCollectionQuery"
              class="problem-right-toolbar"
            ></right-toolbar>
          </div>
        </template>
        
        <!-- 题库列表内容 -->
        <div v-if="activeTab === 'problemList'">
          <el-table
            v-loading="loading"
            :data="problemList"
            stripe
            highlight-current-row
            :default-sort="{ prop: 'createTime', order: 'descending' }"
            :row-class-name="getRowClassName"
          >
          <el-table-column label="状态" align="center" width="120">
            <template #default="scope">
              <div class="status-container">
                <el-tooltip 
                  :content="getUserStatusText(scope.row.userStatus)" 
                  placement="top"
                  effect="dark"
                >
                  <!-- 已通过状态 -->
                  <div v-if="scope.row.userStatus === 'accepted'" class="status-badge status-accepted">
                    <div class="status-icon">
                      <el-icon :size="14">
                        <CircleCheckFilled />
                      </el-icon>
                    </div>
                    <span class="status-text">已通过</span>
                    <div class="status-glow"></div>
                  </div>
                  
                  <!-- 已尝试但未通过状态 -->
                  <div v-else-if="scope.row.userStatus === 'attempted'" class="status-badge status-attempted">
                    <div class="status-icon">
                      <el-icon :size="14">
                        <WarningFilled />
                      </el-icon>
                    </div>
                    <span class="status-text">已尝试</span>
                    <div class="status-pulse"></div>
                  </div>
                  
                  <!-- 未尝试状态 -->
                  <div v-else class="status-badge status-not-attempted">
                    <div class="status-icon">
                      <div class="status-dot"></div>
                    </div>
                    <span class="status-text">未开始</span>
                  </div>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="题目ID" align="center" width="80">
            <template #default="scope">
              <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
                <span class="problem-id">#{{ scope.row.id }}</span>
              </el-link>
            </template>
          </el-table-column>
          <el-table-column label="题目标题" align="left" :show-overflow-tooltip="true" min-width="220">
            <template #default="scope">
              <div class="title-container">
                <el-link type="primary" @click="handlePractice(scope.row)" :underline="false" class="title-link">
                  <span class="title-text">{{ scope.row.title }}</span>
                </el-link>
                <div v-if="scope.row.userStatus === 'accepted'" class="title-status-badge">
                  <el-icon :size="12">
                    <CircleCheckFilled />
                  </el-icon>
                  <span class="badge-text">已完成</span>
                </div>
                <div v-else-if="scope.row.userStatus === 'attempted'" class="title-status-badge attempted">
                  <el-icon :size="12">
                    <WarningFilled />
                  </el-icon>
                  <span class="badge-text">进行中</span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="难度" align="center" prop="difficulty" width="110">
            <template #default="scope">
              <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
            </template>
          </el-table-column>
          <el-table-column label="通过率" align="center" width="110">
            <template #default="scope">
              <el-progress
                :percentage="scope.row.acceptRate || 0"
                :color="getPassRateColor(scope.row.acceptRate)"
                :show-text="false"
              />
              <span class="rate-text">{{ scope.row.acceptRate ? scope.row.acceptRate + '%' : '0%' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="提交/通过" align="center" width="120">
            <template #default="scope">
              <div class="stats-box">
                <span class="stat-item submit">{{ scope.row.submitCount || 0 }}</span>
                <span class="stat-sep">/</span>
                <span class="stat-item accept">{{ scope.row.acceptCount || 0 }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" align="center" prop="createTime" width="160">
            <template #default="scope">
              <span class="time-text">{{ scope.row.createTime }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" width="200" align="center" class-name="small-padding fixed-width">
            <template #default="scope">
              <div class="action-buttons">
                <!-- 主要操作按钮 - 根据状态智能显示 -->
                <el-button
                  v-if="scope.row.userStatus === 'accepted'"
                  class="action-btn primary-action completed"
                  @click="handlePractice(scope.row)"
                  size="small"
                >
                  <el-icon class="btn-icon">
                    <CircleCheckFilled />
                  </el-icon>
                  <span class="btn-text">重新挑战</span>
                </el-button>
                
                <el-button
                  v-else-if="scope.row.userStatus === 'attempted'"
                  class="action-btn primary-action continue"
                  @click="handlePractice(scope.row)"
                  size="small"
                >
                  <el-icon class="btn-icon">
                    <WarningFilled />
                  </el-icon>
                  <span class="btn-text">继续做题</span>
                </el-button>
                
                <el-button
                  v-else
                  class="action-btn primary-action start"
                  @click="handlePractice(scope.row)"
                  size="small"
                >
                  <el-icon class="btn-icon">
                    <CaretRight />
                  </el-icon>
                  <span class="btn-text">开始挑战</span>
                </el-button>
                
                <!-- 次要操作按钮 -->
                <div class="secondary-actions">
                  <el-dropdown trigger="hover" placement="bottom">
                    <el-button class="action-btn secondary-action" size="small">
                      <el-icon>
                        <MoreFilled />
                      </el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item @click="handleDetail(scope.row)">
                          <el-icon><View /></el-icon>
                          <span>查看详情</span>
                        </el-dropdown-item>
                        <el-dropdown-item @click="handleCollect(scope.row)" :disabled="scope.row.isCollected">
                          <el-icon><Star /></el-icon>
                          <span>{{ scope.row.isCollected ? '已收藏' : '收藏题目' }}</span>
                        </el-dropdown-item>
                        <el-dropdown-item @click="handleShare(scope.row)">
                          <el-icon><Share /></el-icon>
                          <span>分享题目</span>
                        </el-dropdown-item>
                        <el-dropdown-item v-if="scope.row.userStatus === 'accepted'" @click="handleViewSolution(scope.row)">
                          <el-icon><Document /></el-icon>
                          <span>查看题解</span>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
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
        </div>

        <!-- 我的收藏内容 -->
        <div v-else-if="activeTab === 'myCollection'">
          <div v-if="collectionList.length === 0 && !collectionLoading" class="empty-collection">
            <div class="empty-icon">
              <el-icon :size="80">
                <Star />
              </el-icon>
            </div>
            <div class="empty-text">
              <h3>还没有收藏任何题目</h3>
              <p>在题库中发现喜欢的题目时，点击收藏按钮将它们添加到这里</p>
            </div>
            <el-button type="primary" @click="switchTab('problemList')" class="go-explore-btn">
              <el-icon><List /></el-icon>
              去题库探索
            </el-button>
          </div>

          <el-table
            v-else
            v-loading="collectionLoading"
            :data="collectionList"
            stripe
            highlight-current-row
            :default-sort="{ prop: 'collectTime', order: 'descending' }"
            :row-class-name="getRowClassName"
          >
            <el-table-column label="状态" align="center" width="120">
              <template #default="scope">
                <div class="status-container">
                  <el-tooltip 
                    :content="getUserStatusText(scope.row.userStatus)" 
                    placement="top"
                    effect="dark"
                  >
                    <!-- 已通过状态 -->
                    <div v-if="scope.row.userStatus === 'accepted'" class="status-badge status-accepted">
                      <div class="status-icon">
                        <el-icon :size="14">
                          <CircleCheckFilled />
                        </el-icon>
                      </div>
                      <span class="status-text">已通过</span>
                      <div class="status-glow"></div>
                    </div>
                    
                    <!-- 已尝试但未通过状态 -->
                    <div v-else-if="scope.row.userStatus === 'attempted'" class="status-badge status-attempted">
                      <div class="status-icon">
                        <el-icon :size="14">
                          <WarningFilled />
                        </el-icon>
                      </div>
                      <span class="status-text">已尝试</span>
                      <div class="status-pulse"></div>
                    </div>
                    
                    <!-- 未尝试状态 -->
                    <div v-else class="status-badge status-not-attempted">
                      <div class="status-icon">
                        <div class="status-dot"></div>
                      </div>
                      <span class="status-text">未开始</span>
                    </div>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="题目ID" align="center" width="80">
              <template #default="scope">
                <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
                  <span class="problem-id">#{{ scope.row.id }}</span>
                </el-link>
              </template>
            </el-table-column>
            <el-table-column label="题目标题" align="left" :show-overflow-tooltip="true" min-width="220">
              <template #default="scope">
                <div class="title-container">
                  <el-link type="primary" @click="handlePractice(scope.row)" :underline="false" class="title-link">
                    <span class="title-text">{{ scope.row.title }}</span>
                  </el-link>
                  <div v-if="scope.row.userStatus === 'accepted'" class="title-status-badge">
                    <el-icon :size="12">
                      <CircleCheckFilled />
                    </el-icon>
                    <span class="badge-text">已完成</span>
                  </div>
                  <div v-else-if="scope.row.userStatus === 'attempted'" class="title-status-badge attempted">
                    <el-icon :size="12">
                      <WarningFilled />
                    </el-icon>
                    <span class="badge-text">进行中</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="难度" align="center" prop="difficulty" width="110">
              <template #default="scope">
                <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
              </template>
            </el-table-column>
            <el-table-column label="收藏时间" align="center" width="160">
              <template #default="scope">
                <span class="time-text">{{ scope.row.collectTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="200" align="center" class-name="small-padding fixed-width">
              <template #default="scope">
                <div class="action-buttons">
                  <!-- 主要操作按钮 - 根据状态智能显示 -->
                  <el-button
                    v-if="scope.row.userStatus === 'accepted'"
                    class="action-btn primary-action completed"
                    @click="handlePractice(scope.row)"
                    size="small"
                  >
                    <el-icon class="btn-icon">
                      <CircleCheckFilled />
                    </el-icon>
                    <span class="btn-text">重新挑战</span>
                  </el-button>
                  
                  <el-button
                    v-else-if="scope.row.userStatus === 'attempted'"
                    class="action-btn primary-action continue"
                    @click="handlePractice(scope.row)"
                    size="small"
                  >
                    <el-icon class="btn-icon">
                      <WarningFilled />
                    </el-icon>
                    <span class="btn-text">继续做题</span>
                  </el-button>
                  
                  <el-button
                    v-else
                    class="action-btn primary-action start"
                    @click="handlePractice(scope.row)"
                    size="small"
                  >
                    <el-icon class="btn-icon">
                      <CaretRight />
                    </el-icon>
                    <span class="btn-text">开始挑战</span>
                  </el-button>
                  
                  <!-- 次要操作按钮 -->
                  <div class="secondary-actions">
                    <el-dropdown trigger="hover" placement="bottom">
                      <el-button class="action-btn secondary-action" size="small">
                        <el-icon>
                          <MoreFilled />
                        </el-icon>
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item @click="handleDetail(scope.row)">
                            <el-icon><View /></el-icon>
                            <span>查看详情</span>
                          </el-dropdown-item>
                          <el-dropdown-item @click="handleUncollect(scope.row)" class="uncollect-item">
                            <el-icon><Star /></el-icon>
                            <span>取消收藏</span>
                          </el-dropdown-item>
                          <el-dropdown-item @click="handleShare(scope.row)">
                            <el-icon><Share /></el-icon>
                            <span>分享题目</span>
                          </el-dropdown-item>
                          <el-dropdown-item v-if="scope.row.userStatus === 'accepted'" @click="handleViewSolution(scope.row)">
                            <el-icon><Document /></el-icon>
                            <span>查看题解</span>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>

          <pagination
            v-show="collectionTotal > 0"
            v-model:page="collectionQuery.pageNum"
            v-model:limit="collectionQuery.pageSize"
            :total="collectionTotal"
            @pagination="getCollectionList"
          />
        </div>
      </el-card>
    </div>

    <!-- 题目详情对话框 -->
    <el-dialog v-model="detailDialog.visible" title="📖 题目详情" width="900px" append-to-body>
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="题目ID">
            <el-tag type="info">#{{ detailData.id }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="题目标题" :span="1">{{ detailData.title }}</el-descriptions-item>
          <el-descriptions-item label="难度">
            <dict-tag :options="oj_problem_difficulty" :value="detailData.difficulty" />
          </el-descriptions-item>
          <el-descriptions-item label="通过率">
            <el-progress
              :percentage="detailData.acceptRate || 0"
              :color="getPassRateColor(detailData.acceptRate)"
              :show-text="false"
              style="flex: 1"
            />
            <span class="rate-text">{{ detailData.acceptRate ? detailData.acceptRate + '%' : '0%' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="时间限制">
            <el-tag type="warning">{{ detailData.timeLimit }}ms</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="内存限制">
            <el-tag type="warning">{{ detailData.memoryLimit }}MB</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="题目描述" :span="2">
            <div class="description-box">{{ detailData.description }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="输入格式" :span="2">
            <div class="code-box">{{ detailData.inputFormat }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="输出格式" :span="2">
            <div class="code-box">{{ detailData.outputFormat }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="样例输入" :span="1">
            <div class="sample-box">{{ detailData.sampleInput }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="样例输出" :span="1">
            <div class="sample-box">{{ detailData.sampleOutput }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="提示信息" :span="2">
            <div class="hint-box">{{ detailData.hint }}</div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="StudentProblem" lang="ts">
import { 
  listProblem, 
  getProblemDetail, 
  listCollectedProblems, 
  collectProblem, 
  uncollectProblem, 
  checkFavorite,
  batchCheckFavorite
} from '@/api/oj/problem';
import type { ProblemVO, ProblemQuery } from '@/api/oj/problem/types';
import { useRouter } from 'vue-router';
import { 
  CircleCheckFilled, 
  WarningFilled, 
  CaretRight, 
  MoreFilled, 
  View, 
  Star, 
  Share, 
  Document,
  List
} from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

// 标签页相关
const activeTab = ref<'problemList' | 'myCollection'>('problemList');

// 收藏相关
const collectionList = ref<ProblemVO[]>([]);
const collectionLoading = ref(false);
const collectionTotal = ref(0);
const collectionCount = ref(0);

const queryFormRef = ref<ElFormInstance>();
const collectionFormRef = ref<ElFormInstance>();

const detailDialog = reactive<DialogOption>({
  visible: false
});

const queryParams = ref<ProblemQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  difficulty: undefined,
  problemType: '1', // 查询系统题库
  status: '1' // 查询已发布的题目
});

const collectionQuery = ref({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  difficulty: undefined,
  knowledgeTag: undefined
});

const detailData = ref<ProblemVO>({} as ProblemVO);

/**
 * 根据通过率计算进度条颜色
 * @param rate 通过率百分比
 */
const getPassRateColor = (rate: number | undefined): string => {
  if (!rate) return '#909399';
  if (rate >= 80) return '#67c23a';
  if (rate >= 50) return '#e6a23c';
  return '#f56c6c';
};

/**
 * 获取用户状态对应的样式类名
 * @param userStatus 用户状态
 */
const getUserStatusClass = (userStatus: 'accepted' | 'attempted' | null | undefined): string => {
  switch (userStatus) {
    case 'accepted':
      return 'status-accepted';
    case 'attempted':
      return 'status-attempted';
    default:
      return 'status-not-attempted';
  }
};

/**
 * 获取用户状态对应的文本描述
 * @param userStatus 用户状态
 */
const getUserStatusText = (userStatus: 'accepted' | 'attempted' | null | undefined): string => {
  switch (userStatus) {
    case 'accepted':
      return '🎉 恭喜！您已成功通过此题';
    case 'attempted':
      return '💪 继续努力！您已尝试过此题，可以再次挑战';
    default:
      return '🚀 全新挑战等待您来征服！';
  }
};

/**
 * 获取完成统计数据
 */
const getCompletionStats = () => {
  const stats = {
    accepted: 0,
    attempted: 0,
    notAttempted: 0
  };
  
  problemList.value.forEach(problem => {
    switch (problem.userStatus) {
      case 'accepted':
        stats.accepted++;
        break;
      case 'attempted':
        stats.attempted++;
        break;
      default:
        stats.notAttempted++;
        break;
    }
  });
  
  return stats;
};

/**
 * 获取完成百分比
 */
const getCompletionPercentage = (): number => {
  if (problemList.value.length === 0) return 0;
  const stats = getCompletionStats();
  return Math.round((stats.accepted / problemList.value.length) * 100);
};

/**
 * 获取进度条颜色
 */
const getProgressColor = (): string => {
  const percentage = getCompletionPercentage();
  if (percentage >= 80) return '#67c23a';
  if (percentage >= 50) return '#e6a23c';
  if (percentage >= 20) return '#409eff';
  return '#f56c6c';
};

/**
 * 获取表格行样式类名
 */
const getRowClassName = ({ row }: { row: ProblemVO }): string => {
  switch (row.userStatus) {
    case 'accepted':
      return 'row-accepted';
    case 'attempted':
      return 'row-attempted';
    default:
      return 'row-not-attempted';
  }
};

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listProblem(queryParams.value);
    problemList.value = res.rows;
    total.value = res.total;
    
    // 批量检查收藏状态
    if (problemList.value.length > 0) {
      await batchCheckCollectionStatus();
    }
  } catch (error) {
    proxy?.$modal.msgError('获取题目列表失败');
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

/** 收藏搜索按钮操作 */
const handleCollectionQuery = () => {
  collectionQuery.value.pageNum = 1;
  getCollectionList();
};

/** 收藏重置按钮操作 */
const resetCollectionQuery = () => {
  collectionFormRef.value?.resetFields();
  handleCollectionQuery();
};

/** 查看详情 */
const handleDetail = async (row: ProblemVO) => {
  const res = await getProblemDetail(row.id);
  detailData.value = res.data;
  detailDialog.visible = true;
};

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

/** 收藏题目 */
const handleCollect = async (row: ProblemVO) => {
  try {
    await collectProblem(row.id);
    
    proxy?.$modal.msgSuccess('收藏成功！');
    row.isCollected = true; // 更新状态
    updateCollectionCount(); // 更新收藏数量
  } catch (error) {
    proxy?.$modal.msgError('收藏失败');
  }
};

/** 分享题目 */
const handleShare = (row: ProblemVO) => {
  // 复制题目链接到剪贴板
  const url = `${window.location.origin}/oj/practice/${row.id}`;
  navigator.clipboard.writeText(url).then(() => {
    proxy?.$modal.msgSuccess('题目链接已复制到剪贴板！');
  }).catch(() => {
    proxy?.$modal.msgError('复制失败，请手动复制链接');
  });
};

/** 查看题解 */
const handleViewSolution = (row: ProblemVO) => {
  // TODO: 跳转到题解页面
  router.push({
    path: `/oj/solution/${row.id}`
  });
};

/** 标签页切换 */
const switchTab = (tab: 'problemList' | 'myCollection') => {
  activeTab.value = tab;
  if (tab === 'myCollection') {
    getCollectionList();
  } else {
    // 切换到题库列表时，如果搜索框是关闭的，保持关闭状态
    // 这里可以根据需要调整逻辑
  }
};

/** 获取收藏列表 */
const getCollectionList = async () => {
  collectionLoading.value = true;
  try {
    const res = await listCollectedProblems(collectionQuery.value);
    collectionList.value = res.rows;
    collectionTotal.value = res.total;
  } catch (error) {
    proxy?.$modal.msgError('获取收藏列表失败');
  } finally {
    collectionLoading.value = false;
  }
};

/** 取消收藏 */
const handleUncollect = async (row: ProblemVO) => {
  try {
    await proxy?.$modal.confirm('确定要取消收藏这道题目吗？');
    await uncollectProblem(row.id);
    
    proxy?.$modal.msgSuccess('取消收藏成功！');
    row.isCollected = false; // 更新状态
    
    // 如果当前在收藏页面，刷新收藏列表
    if (activeTab.value === 'myCollection') {
      getCollectionList();
    }
    updateCollectionCount(); // 更新收藏数量
  } catch (error) {
    if (error !== 'cancel') {
      proxy?.$modal.msgError('取消收藏失败');
    }
  }
};

/** 批量检查收藏状态 */
const batchCheckCollectionStatus = async () => {
  try {
    const problemIds = problemList.value.map(item => item.id);
    const res = await batchCheckFavorite(problemIds);
    
    // 更新题目的收藏状态
    problemList.value.forEach(problem => {
      problem.isCollected = res.data[problem.id] || false;
    });
  } catch (error) {
    console.error('批量检查收藏状态失败:', error);
  }
};

/** 更新收藏数量 */
const updateCollectionCount = async () => {
  try {
    // 通过获取收藏列表的总数来计算收藏数量
    const tempQuery = { pageNum: 1, pageSize: 1 };
    const res = await listCollectedProblems(tempQuery);
    collectionCount.value = res.total || 0;
  } catch (error) {
    console.error('获取收藏数量失败:', error);
  }
};

onMounted(() => {
  getList();
  updateCollectionCount();
});
</script>

<style scoped lang="scss">
// 表单样式
.flex-1 {
  flex: 1;
}

.w-full {
  width: 100%;
}

// 卡片头部
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.card-title-section {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  flex: 1;
  
  .progress-info {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    
    .completion-stats {
      display: flex;
      gap: 12px;
      
      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        
        .stat-label {
          font-size: 10px;
          color: #909399;
          font-weight: 500;
        }
        
        .stat-value {
          font-size: 14px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 8px;
          min-width: 20px;
          text-align: center;
          
          &.accepted {
            background: linear-gradient(135deg, #67c23a, #85ce61);
            color: #ffffff;
            box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
          }
          
          &.attempted {
            background: linear-gradient(135deg, #e6a23c, #f0b90b);
            color: #ffffff;
            box-shadow: 0 2px 4px rgba(230, 162, 60, 0.3);
          }
          
          &.not-attempted {
            background: linear-gradient(135deg, #c0c4cc, #d3d4d6);
            color: #ffffff;
            box-shadow: 0 2px 4px rgba(192, 196, 204, 0.3);
          }
        }
      }
    }
    
    .progress-bar-container {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 120px;
      
      .progress-text {
        font-size: 12px;
        font-weight: 600;
        color: #606266;
        white-space: nowrap;
      }
    }
  }
}

.card-icon {
  font-size: 20px;
}

.card-title {
  font-weight: 700;
  font-size: 16px;
  color: #2c3e50;
}

// 标签页导航样式
.tab-navigation {
  display: flex;
  gap: 8px;
  margin-left: 16px;
  
  .tab-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    background: rgba(245, 247, 250, 0.8);
    border: 1px solid #e4e7ed;
    
    .tab-icon {
      font-size: 14px;
      transition: transform 0.3s ease;
    }
    
    .tab-text {
      font-size: 13px;
      font-weight: 600;
      color: #606266;
      transition: color 0.3s ease;
    }
    
    .tab-indicator {
      position: absolute;
      bottom: -2px;
      left: 50%;
      width: 0;
      height: 3px;
      background: linear-gradient(90deg, #409eff, #66b1ff);
      border-radius: 2px;
      transform: translateX(-50%);
      transition: width 0.3s ease;
    }
    
    .collection-badge {
      margin-left: 4px;
    }
    
    &:hover {
      background: rgba(236, 245, 255, 0.8);
      border-color: #c0c4cc;
      transform: translateY(-1px);
      
      .tab-icon {
        transform: scale(1.1);
      }
      
      .tab-text {
        color: #409eff;
      }
    }
    
    &.active {
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      border-color: #409eff;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
      
      .tab-text {
        color: #ffffff;
      }
      
      .tab-indicator {
        width: 80%;
        background: rgba(255, 255, 255, 0.8);
      }
    }
  }
}

// 收藏信息样式
.collection-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

// 空收藏状态样式
.empty-collection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  
  .empty-icon {
    margin-bottom: 24px;
    opacity: 0.6;
    color: #c0c4cc;
    
    .el-icon {
      animation: gentle-float 3s ease-in-out infinite;
    }
  }
  
  .empty-text {
    margin-bottom: 32px;
    
    h3 {
      margin: 0 0 12px 0;
      font-size: 18px;
      font-weight: 600;
      color: #606266;
    }
    
    p {
      margin: 0;
      font-size: 14px;
      color: #909399;
      line-height: 1.6;
      max-width: 400px;
    }
  }
  
  .go-explore-btn {
    padding: 12px 24px;
    border-radius: 20px;
    font-weight: 600;
    background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    border: none;
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
    }
  }
}

@keyframes gentle-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

// 取消收藏菜单项样式
:deep(.uncollect-item) {
  &:hover {
    background: linear-gradient(90deg, #fef0f0 0%, #fde2e2 100%) !important;
    color: #f56c6c !important;
  }
}

// 状态容器样式
.status-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

// 状态徽章基础样式
.status-badge {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  min-width: 80px;
  justify-content: center;
  
  .status-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
  }
  
  .status-text {
    z-index: 2;
    white-space: nowrap;
  }
  
  &:hover {
    transform: translateY(-2px) scale(1.05);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }
}

// 已通过状态样式
.status-accepted {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 50%, #95d475 100%);
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 15px rgba(103, 194, 58, 0.3);
  
  .status-glow {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.3) 50%, transparent 70%);
    animation: shimmer 2s infinite;
    z-index: 1;
  }
  
  &:hover {
    background: linear-gradient(135deg, #529b2e 0%, #67c23a 50%, #85ce61 100%);
    box-shadow: 0 8px 25px rgba(103, 194, 58, 0.4);
    border-color: rgba(255, 255, 255, 0.5);
  }
}

// 已尝试状态样式
.status-attempted {
  background: linear-gradient(135deg, #e6a23c 0%, #f0b90b 50%, #f7d794 100%);
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 15px rgba(230, 162, 60, 0.3);
  
  .status-pulse {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 8px;
    height: 8px;
    background: rgba(255, 255, 255, 0.6);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    animation: pulse 1.5s infinite;
    z-index: 1;
  }
  
  &:hover {
    background: linear-gradient(135deg, #b88230 0%, #e6a23c 50%, #f0b90b 100%);
    box-shadow: 0 8px 25px rgba(230, 162, 60, 0.4);
    border-color: rgba(255, 255, 255, 0.5);
  }
}

// 未尝试状态样式
.status-not-attempted {
  background: linear-gradient(135deg, #f5f7fa 0%, #c6e2ff 50%, #ecf5ff 100%);
  color: #909399;
  border: 2px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(144, 147, 153, 0.1);
  
  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: linear-gradient(135deg, #c0c4cc 0%, #909399 100%);
    position: relative;
    
    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 4px;
      height: 4px;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 50%;
      transform: translate(-50%, -50%);
    }
  }
  
  &:hover {
    background: linear-gradient(135deg, #ecf5ff 0%, #d9ecff 50%, #f0f9ff 100%);
    color: #606266;
    border-color: #c0c4cc;
    box-shadow: 0 4px 12px rgba(144, 147, 153, 0.15);
  }
}

// 动画效果
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes pulse {
  0%, 100% { 
    opacity: 1; 
    transform: translate(-50%, -50%) scale(1);
  }
  50% { 
    opacity: 0.3; 
    transform: translate(-50%, -50%) scale(1.5);
  }
}

// 问题ID样式
.problem-id {
  font-weight: 700;
  color: #409eff;
  font-size: 13px;
}

// 标题容器
.title-container {
  display: flex;
  align-items: center;
  gap: 12px;
  
  .title-status-badge {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3px;
    background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    color: #ffffff;
    box-shadow: 0 2px 6px rgba(103, 194, 58, 0.25);
    animation: gentle-glow 2s ease-in-out infinite alternate;
    
    .badge-text {
      white-space: nowrap;
    }
    
    &.attempted {
      background: linear-gradient(135deg, #e6a23c 0%, #f0b90b 100%);
      box-shadow: 0 2px 6px rgba(230, 162, 60, 0.25);
    }
  }
}

@keyframes gentle-glow {
  0% { box-shadow: 0 2px 6px rgba(103, 194, 58, 0.25); }
  100% { box-shadow: 0 2px 12px rgba(103, 194, 58, 0.4); }
}

// 操作按钮样式
.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  
  .action-btn {
    border-radius: 20px;
    font-weight: 600;
    letter-spacing: 0.5px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    position: relative;
    overflow: hidden;
    
    .btn-icon {
      margin-right: 4px;
      transition: transform 0.3s ease;
    }
    
    .btn-text {
      font-size: 12px;
      white-space: nowrap;
    }
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
      
      .btn-icon {
        transform: scale(1.1);
      }
    }
    
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
      transition: left 0.5s;
    }
    
    &:hover::before {
      left: 100%;
    }
  }
  
  .primary-action {
    padding: 8px 16px;
    min-width: 100px;
    
    &.completed {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(103, 194, 58, 0.3);
      
      &:hover {
        background: linear-gradient(135deg, #529b2e 0%, #67c23a 100%);
        box-shadow: 0 6px 20px rgba(103, 194, 58, 0.4);
      }
    }
    
    &.continue {
      background: linear-gradient(135deg, #e6a23c 0%, #f0b90b 100%);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(230, 162, 60, 0.3);
      
      &:hover {
        background: linear-gradient(135deg, #b88230 0%, #e6a23c 100%);
        box-shadow: 0 6px 20px rgba(230, 162, 60, 0.4);
      }
    }
    
    &.start {
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
      
      &:hover {
        background: linear-gradient(135deg, #337ecc 0%, #409eff 100%);
        box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
      }
    }
  }
  
  .secondary-actions {
    .secondary-action {
      width: 32px;
      height: 32px;
      padding: 0;
      background: linear-gradient(135deg, #f5f7fa 0%, #c6e2ff 100%);
      color: #606266;
      border: 1px solid #e4e7ed;
      
      &:hover {
        background: linear-gradient(135deg, #ecf5ff 0%, #d9ecff 100%);
        color: #409eff;
        border-color: #c0c4cc;
      }
    }
  }
}

// 下拉菜单样式优化
:deep(.el-dropdown-menu) {
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  border: 1px solid #e4e7ed;
  padding: 8px 0;
  
  .el-dropdown-menu__item {
    padding: 8px 16px;
    font-size: 13px;
    transition: all 0.2s ease;
    
    &:hover {
      background: linear-gradient(90deg, #f0f9ff 0%, #e6f7ff 100%);
      color: #409eff;
    }
    
    .el-icon {
      margin-right: 8px;
      font-size: 14px;
    }
  }
}

// 表格行状态样式
:deep(.el-table) {
  .row-accepted {
    background: linear-gradient(90deg, rgba(103, 194, 58, 0.03) 0%, rgba(133, 206, 97, 0.05) 100%) !important;
    border-left: 3px solid #67c23a;
    
    &:hover > td {
      background: linear-gradient(90deg, rgba(103, 194, 58, 0.08) 0%, rgba(133, 206, 97, 0.1) 100%) !important;
    }
  }
  
  .row-attempted {
    background: linear-gradient(90deg, rgba(230, 162, 60, 0.03) 0%, rgba(240, 185, 11, 0.05) 100%) !important;
    border-left: 3px solid #e6a23c;
    
    &:hover > td {
      background: linear-gradient(90deg, rgba(230, 162, 60, 0.08) 0%, rgba(240, 185, 11, 0.1) 100%) !important;
    }
  }
  
  .row-not-attempted {
    background: rgba(245, 247, 250, 0.3) !important;
    border-left: 3px solid transparent;
    
    &:hover > td {
      background: rgba(236, 245, 255, 0.5) !important;
    }
  }
}

// 标题链接
.title-link {
  flex: 1;
  position: relative;
  
  .title-text {
    font-weight: 600;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    
    &::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 0;
      height: 2px;
      background: linear-gradient(90deg, #409eff, #66b1ff);
      transition: width 0.3s ease;
    }
    
    &:hover {
      color: #409eff;
      transform: translateX(2px);
      
      &::after {
        width: 100%;
      }
    }
  }
}

// 统计信息框
.stats-box {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 6px 12px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
}

.stat-item {
  padding: 2px 6px;
  border-radius: 4px;
  
  &.submit {
    color: #409eff;
  }
  
  &.accept {
    color: #67c23a;
  }
}

.stat-sep {
  color: #999;
}

// 通过率文本
.rate-text {
  margin-left: 8px;
  font-weight: 700;
  font-size: 12px;
  color: #2c3e50;
}

// 时间文本
.time-text {
  color: #666;
  font-size: 13px;
}

// 详情内容
.detail-content {
  padding: 12px 0;
}

.description-box,
.code-box,
.sample-box,
.hint-box {
  background-color: #f5f7fa;
  border: 1px solid #e8eef5;
  border-radius: 6px;
  padding: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Courier New', monospace;
  font-size: 12px;
  color: #2c3e50;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
  max-height: 400px;
  overflow-y: auto;
}

// 输入框和选择框美化
:deep(.el-input),
:deep(.el-select) {
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  .el-input__wrapper {
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
    
    &:hover {
      border-color: #409eff;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
    }
    
    &.is-focus {
      box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
    }
  }
}

// 按钮美化
:deep(.el-button) {
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 13px;
  letter-spacing: 0.5px;
  
  &:hover:not(.is-loading):not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  &.el-button--primary {
    background: linear-gradient(135deg, #409eff 0%, #1890ff 100%);
    border: none;
    
    &:hover {
      background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
      box-shadow: 0 4px 16px rgba(64, 158, 255, 0.35);
    }
  }
  
  &.el-button--info {
    color: #909399;
    
    &:hover {
      color: #606266;
    }
  }
}

// 分页样式
:deep(.pagination-container) {
  text-align: right;
  padding: 16px 24px !important;
  background: linear-gradient(90deg, #fafbfc 0%, #ffffff 100%);
  border-top: 1px solid #e8eef5;
  
  .el-pagination {
    button, li {
      border-radius: 6px;
      transition: all 0.2s ease;
      
      &:hover:not(.disabled) {
        color: #409eff;
        background-color: #f0f9ff;
        border-color: #409eff;
      }
      
      &.active {
        background: linear-gradient(135deg, #409eff 0%, #1890ff 100%);
        border-color: #409eff;
        color: #fff;
      }
    }
  }
}

// 对话框美化
:deep(.el-dialog) {
  .el-dialog__header {
    background: linear-gradient(90deg, #f0f9ff 0%, #ffffff 100%);
    border-bottom: 2px solid #e8eef5;
    padding: 16px 20px;
    
    .el-dialog__title {
      font-weight: 700;
      font-size: 16px;
      color: #2c3e50;
    }
  }
}

// Descriptions组件美化
:deep(.el-descriptions) {
  background: transparent;
  
  .el-descriptions__table {
    border-collapse: collapse;
    
    tr {
      background: transparent;
      
      &:nth-child(odd) {
        background-color: #fafbfc;
      }
      
      &:hover {
        background-color: #f0f9ff;
      }
    }
    
    td {
      border: 1px solid #e8eef5;
      padding: 12px 16px;
      font-size: 13px;
      
      &:first-child {
        font-weight: 700;
        background: linear-gradient(90deg, #f0f9ff 0%, transparent 100%);
        color: #2c3e50;
      }
    }
  }
}

// 进度条美化
:deep(.el-progress) {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .el-progress__bar {
    background-image: linear-gradient(90deg, rgba(255,255,255,.3), rgba(255,255,255,.8));
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .stats-box {
    flex-direction: column;
    gap: 4px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 4px;
    
    .primary-action {
      min-width: 80px;
      padding: 6px 12px;
      
      .btn-text {
        font-size: 11px;
      }
    }
    
    .secondary-actions {
      .secondary-action {
        width: 28px;
        height: 28px;
      }
    }
  }
  
  .progress-info {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
    
    .completion-stats {
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .progress-bar-container {
      width: 100%;
      min-width: auto;
    }
  }
  
  :deep(.el-button) {
    font-size: 12px;
    padding: 6px 8px;
  }
}
</style>
