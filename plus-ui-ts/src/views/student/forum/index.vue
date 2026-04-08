<template>
  <div class="student-forum-container">
    <!-- 顶部搜索栏 -->
    <div class="forum-header">
      <el-card shadow="hover" class="search-card">
        <div class="search-wrapper">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索帖子标题、内容..."
            class="search-input"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button type="success" icon="Plus" @click="handleCreatePost">发布新帖</el-button>
        </div>
        
        <!-- 筛选标签 -->
        <div class="filter-tags" v-if="selectedTags.length > 0">
          <span class="filter-label">已选标签：</span>
          <el-tag
            v-for="tag in selectedTags"
            :key="tag"
            closable
            type="primary"
            @close="removeTag(tag)"
            class="filter-tag"
          >
            {{ tag }}
          </el-tag>
          <el-button text type="primary" @click="clearTags">清空</el-button>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <div class="forum-content">
      <!-- 左侧帖子列表 -->
      <div class="post-list-section">
        <!-- 帖子筛选标签 -->
        <el-card shadow="hover" class="filter-card">
          <el-radio-group v-model="filterType" @change="handleFilterChange">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="top">置顶</el-radio-button>
            <el-radio-button label="essence">精华</el-radio-button>
            <el-radio-button label="hot">热门</el-radio-button>
          </el-radio-group>
        </el-card>

        <!-- 帖子列表 -->
        <div v-loading="loading" class="post-list" :class="{ 'is-loading': loading }">
          <transition name="fade">
            <el-empty 
              v-if="!loading && postList.length === 0" 
              description="暂无帖子，快来发布第一个帖子吧！" 
              :image-size="120"
            >
              <el-button type="primary" @click="handleCreatePost">发布新帖</el-button>
            </el-empty>
          </transition>
          
          <transition-group name="post-list" tag="div" class="post-list-wrapper">
            <el-card
              v-for="(post, index) in postList"
              :key="post.id"
              shadow="hover"
              class="post-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
              @click="handlePostDetail(post)"
            >
            <!-- 帖子头部 -->
            <div class="post-header">
              <div class="user-info">
                <el-avatar :src="post.avatar || defaultAvatar" :size="42" />
                <div class="user-detail">
                  <span class="user-name">{{ post.nickName }}</span>
                  <span class="post-time">{{ formatTime(post.createTime) }}</span>
                </div>
              </div>
              
              <!-- 状态标签 -->
              <div class="post-tags">
                <el-tag v-if="post.isTop === '1'" type="danger" effect="dark" size="small">
                  <el-icon><Top /></el-icon> 置顶
                </el-tag>
                <el-tag v-if="post.isEssence === '1'" type="warning" effect="dark" size="small">
                  <el-icon><Star /></el-icon> 精华
                </el-tag>
                <el-tag v-if="isHotPost(post)" type="success" effect="plain" size="small">
                  <el-icon><Sunny /></el-icon> 热门
                </el-tag>
              </div>
            </div>

            <!-- 帖子标题 -->
            <h3 class="post-title">{{ post.title }}</h3>

            <!-- 帖子内容预览 -->
            <div class="post-content-preview" v-html="getContentPreview(post.content)"></div>

            <!-- 帖子标签 -->
            <div class="post-topic-tags" v-if="post.tags">
              <el-tag
                v-for="tag in parsePostTags(post.tags)"
                :key="tag"
                size="small"
                type="info"
                effect="plain"
                @click.stop="filterByTag(tag)"
              >
                # {{ tag }}
              </el-tag>
            </div>

            <!-- 帖子底部互动数据 -->
            <div class="post-footer">
              <div class="post-stats">
                <el-tooltip content="浏览次数" placement="top">
                  <span class="stat-item view-item">
                    <el-icon><View /></el-icon>
                    <span class="stat-number">{{ formatNumber(post.viewCount) }}</span>
                  </span>
                </el-tooltip>
                
                <el-tooltip :content="post.isLiked ? '取消点赞' : '点赞'" placement="top">
                  <span class="stat-item like-item" :class="{ liked: post.isLiked }" @click.stop="handleLike(post)">
                    <el-icon>
                      <StarFilled v-if="post.isLiked" />
                      <Star v-else />
                    </el-icon>
                    <span class="stat-number">{{ formatNumber(post.likeCount) }}</span>
                  </span>
                </el-tooltip>
                
                <el-tooltip content="评论数" placement="top">
                  <span class="stat-item comment-item">
                    <el-icon><ChatDotRound /></el-icon>
                    <span class="stat-number">{{ formatNumber(post.replyCount) }}</span>
                  </span>
                </el-tooltip>
              </div>
            </div>
          </el-card>
          </transition-group>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper" v-if="total > 0">
          <el-pagination
            v-model:current-page="queryParams.pageNum"
            v-model:page-size="queryParams.pageSize"
            :total="total"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 右侧边栏 -->
      <div class="sidebar-section">
        <!-- 热门话题榜单 -->
        <el-card shadow="hover" class="sidebar-card hot-topics-card">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <span>热门话题</span>
            </div>
          </template>
          <div v-loading="hotTopicsLoading" class="hot-topics-list">
            <transition-group name="list" tag="div">
              <div
                v-for="(topic, index) in hotTopics"
                :key="topic.id"
                class="hot-topic-item"
                @click="handlePostDetail(topic)"
              >
                <span class="topic-rank" :class="'rank-' + (index + 1)">
                  <span v-if="index < 3">{{ ['🥇', '🥈', '🥉'][index] }}</span>
                  <span v-else>{{ index + 1 }}</span>
                </span>
                <div class="topic-info">
                  <div class="topic-title">{{ topic.title }}</div>
                  <div class="topic-stats">
                    <span>
                      <el-icon><Star /></el-icon>
                      {{ formatNumber(topic.likeCount) }}
                    </span>
                    <span>
                      <el-icon><ChatDotRound /></el-icon>
                      {{ formatNumber(topic.replyCount) }}
                    </span>
                  </div>
                </div>
              </div>
            </transition-group>
            <el-empty v-if="!hotTopicsLoading && hotTopics.length === 0" description="暂无热门话题" :image-size="60" />
          </div>
        </el-card>

        <!-- 知识点标签云 -->
        <el-card shadow="hover" class="sidebar-card tags-cloud-card">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><PriceTag /></el-icon>
              <span>知识点标签</span>
            </div>
          </template>
          <div v-loading="tagsLoading" class="tags-cloud">
            <el-tag
              v-for="tag in tagCloud"
              :key="tag.name"
              :type="getTagType(tag.count)"
              effect="plain"
              class="cloud-tag"
              :style="{ fontSize: getTagSize(tag.count) }"
              @click="filterByTag(tag.name)"
            >
              {{ tag.name }} ({{ tag.count }})
            </el-tag>
            <el-empty v-if="!tagsLoading && tagCloud.length === 0" description="暂无标签" :image-size="60" />
          </div>
        </el-card>

        <!-- 发帖统计 -->
        <el-card shadow="hover" class="sidebar-card stats-card">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><DataAnalysis /></el-icon>
              <span>论坛统计</span>
            </div>
          </template>
          <div class="forum-stats">
            <div class="stat-row">
              <span class="stat-label">总帖子数</span>
              <span class="stat-value">{{ total }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">今日发帖</span>
              <span class="stat-value">{{ todayPostCount }}</span>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 发帖对话框 -->
    <el-dialog
      v-model="postDialogVisible"
      :title="isEditMode ? '编辑帖子' : '发布新帖'"
      width="800px"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form ref="postFormRef" :model="postForm" :rules="postRules" label-width="100px">
        <el-form-item label="帖子标题" prop="title">
          <el-input
            v-model="postForm.title"
            placeholder="请输入帖子标题（5-100字）"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="帖子内容" prop="content">
          <editor v-model="postForm.content" :min-height="300" />
        </el-form-item>
        
        <el-form-item label="标签">
          <el-select
            v-model="postForm.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="请选择或输入标签（最多5个）"
            style="width: 100%"
          >
            <el-option
              v-for="tag in commonTags"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
          <div class="form-tip">可选择常用标签或输入自定义标签</div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="postDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitPost" :loading="submitting">
            {{ isEditMode ? '保存' : '发布' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="StudentForum">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import {
  Search,
  Plus,
  Top,
  Star,
  StarFilled,
  Sunny,
  View,
  ChatDotRound,
  TrendCharts,
  PriceTag,
  DataAnalysis
} from '@element-plus/icons-vue';
import { listForumPost, addForumPost, updateForumPost, togglePostLike, getHotPosts, getTagCloud, getTodayPostCount } from '@/api/forum/post';
import type { ForumPostVO, ForumPostQuery, ForumPostForm } from '@/api/forum/types';

const router = useRouter();

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png';

// 数据状态
const loading = ref(false);
const hotTopicsLoading = ref(false);
const tagsLoading = ref(false);
const submitting = ref(false);

const postList = ref<ForumPostVO[]>([]);
const hotTopics = ref<ForumPostVO[]>([]);
const tagCloud = ref<{ name: string; count: number }[]>([]);
const total = ref(0);
const todayPostCount = ref(0);

// 搜索和筛选
const searchKeyword = ref('');
const filterType = ref('all');
const selectedTags = ref<string[]>([]);

// 查询参数
const queryParams = ref<ForumPostQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  isTop: undefined,
  isEssence: undefined,
  tags: undefined
});

// 发帖对话框
const postDialogVisible = ref(false);
const isEditMode = ref(false);
const postFormRef = ref<FormInstance>();
const postForm = ref<ForumPostForm>({
  title: '',
  content: '',
  tags: ''
});

// 常用标签
const commonTags = ref([
  'Python',
  'Java',
  'C++',
  '算法',
  '数据结构',
  '数据库',
  '前端开发',
  '后端开发',
  '面试经验',
  '学习心得',
  '项目分享'
]);

// 表单验证规则
const postRules = reactive<FormRules>({
  title: [
    { required: true, message: '请输入帖子标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在 5 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入帖子内容', trigger: 'blur' }
  ]
});

/** 查询帖子列表 */
const getPostList = async () => {
  loading.value = true;
  try {
    const res = await listForumPost(queryParams.value);
    postList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取帖子列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/** 获取热门话题 */
const getHotTopics = async () => {
  hotTopicsLoading.value = true;
  try {
    // 调用后端热门帖子接口
    const res = await getHotPosts(10);
    hotTopics.value = res.data || [];
  } catch (error) {
    console.error('获取热门话题失败:', error);
  } finally {
    hotTopicsLoading.value = false;
  }
};

/** 获取标签云数据 */
const getTagCloudData = async () => {
  tagsLoading.value = true;
  try {
    // 调用后端标签云接口
    const res = await getTagCloud(20);
    tagCloud.value = res.data || [];
  } catch (error) {
    console.error('获取标签云失败:', error);
    // 降级方案：从帖子列表中统计标签
    try {
      const res = await listForumPost({ pageNum: 1, pageSize: 100 });
      const tagMap = new Map<string, number>();
      
      res.rows.forEach(post => {
        if (post.tags) {
          const tags = parsePostTags(post.tags);
          tags.forEach(tag => {
            tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
          });
        }
      });
      
      tagCloud.value = Array.from(tagMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
    } catch (fallbackError) {
      console.error('降级方案也失败:', fallbackError);
    }
  } finally {
    tagsLoading.value = false;
  }
};

/** 搜索帖子 */
const handleSearch = () => {
  queryParams.value.pageNum = 1;
  queryParams.value.title = searchKeyword.value || undefined;
  getPostList();
};

/** 筛选类型改变 */
const handleFilterChange = () => {
  queryParams.value.pageNum = 1;
  
  switch (filterType.value) {
    case 'top':
      queryParams.value.isTop = '1';
      queryParams.value.isEssence = undefined;
      break;
    case 'essence':
      queryParams.value.isTop = undefined;
      queryParams.value.isEssence = '1';
      break;
    case 'hot':
      // TODO: 后端需要支持按热度排序
      queryParams.value.isTop = undefined;
      queryParams.value.isEssence = undefined;
      break;
    default:
      queryParams.value.isTop = undefined;
      queryParams.value.isEssence = undefined;
  }
  
  getPostList();
};

/** 按标签筛选 */
const filterByTag = (tag: string) => {
  if (!selectedTags.value.includes(tag)) {
    selectedTags.value.push(tag);
    queryParams.value.pageNum = 1;
    queryParams.value.tags = selectedTags.value.join(',');
    getPostList();
  }
};

/** 移除标签 */
const removeTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag);
  if (index > -1) {
    selectedTags.value.splice(index, 1);
    queryParams.value.tags = selectedTags.value.length > 0 ? selectedTags.value.join(',') : undefined;
    getPostList();
  }
};

/** 清空标签 */
const clearTags = () => {
  selectedTags.value = [];
  queryParams.value.tags = undefined;
  getPostList();
};

/** 发布新帖 */
const handleCreatePost = () => {
  isEditMode.value = false;
  postForm.value = {
    title: '',
    content: '',
    tags: ''
  };
  postDialogVisible.value = true;
};

/** 提交帖子 */
const handleSubmitPost = async () => {
  if (!postFormRef.value) return;
  
  await postFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        // 处理标签
        const formData = {
          ...postForm.value,
          tags: Array.isArray(postForm.value.tags) 
            ? JSON.stringify(postForm.value.tags) 
            : postForm.value.tags
        };
        
        if (isEditMode.value) {
          await updateForumPost(formData);
          ElMessage.success('帖子更新成功');
        } else {
          await addForumPost(formData);
          ElMessage.success('帖子发布成功');
        }
        
        postDialogVisible.value = false;
        getPostList();
        getHotTopics();
        getTagCloudData();
        getTodayCount();
      } catch (error) {
        console.error('提交帖子失败:', error);
      } finally {
        submitting.value = false;
      }
    }
  });
};

/** 关闭对话框 */
const handleDialogClose = () => {
  postFormRef.value?.resetFields();
};

/** 查看帖子详情 */
const handlePostDetail = (post: ForumPostVO) => {
  router.push({ path: '/forum/post-detail', query: { id: post.id } });
};

/** 点赞/取消点赞 */
const handleLike = async (post: ForumPostVO) => {
  try {
    await togglePostLike(post.id);
    post.isLiked = !post.isLiked;
    post.likeCount += post.isLiked ? 1 : -1;
    ElMessage.success(post.isLiked ? '点赞成功' : '取消点赞');
  } catch (error) {
    console.error('点赞操作失败:', error);
  }
};

/** 分页大小改变 */
const handleSizeChange = (size: number) => {
  queryParams.value.pageSize = size;
  getPostList();
};

/** 当前页改变 */
const handleCurrentChange = (page: number) => {
  queryParams.value.pageNum = page;
  getPostList();
};

/** 判断是否为热门帖子 */
const isHotPost = (post: ForumPostVO): boolean => {
  return post.likeCount + post.replyCount >= 50;
};

/** 解析帖子标签 */
const parsePostTags = (tags: string): string[] => {
  try {
    return JSON.parse(tags);
  } catch {
    return tags ? tags.split(',').filter(t => t.trim()) : [];
  }
};

/** 获取内容预览 */
const getContentPreview = (content: string): string => {
  const div = document.createElement('div');
  div.innerHTML = content;
  const text = div.textContent || div.innerText || '';
  return text.length > 150 ? text.substring(0, 150) + '...' : text;
};

/** 格式化时间 */
const formatTime = (time: string): string => {
  const now = new Date().getTime();
  const postTime = new Date(time).getTime();
  const diff = now - postTime;
  
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  
  if (diff < minute) {
    return '刚刚';
  } else if (diff < hour) {
    return Math.floor(diff / minute) + '分钟前';
  } else if (diff < day) {
    return Math.floor(diff / hour) + '小时前';
  } else if (diff < 7 * day) {
    return Math.floor(diff / day) + '天前';
  } else {
    return time.substring(0, 10);
  }
};

/** 获取标签类型 */
const getTagType = (count: number): string => {
  if (count >= 20) return 'danger';
  if (count >= 10) return 'warning';
  if (count >= 5) return 'success';
  return 'info';
};

/** 获取标签大小 */
const getTagSize = (count: number): string => {
  if (count >= 20) return '16px';
  if (count >= 10) return '14px';
  return '12px';
};

/** 格式化数字 */
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

/** 获取今日发帖数 */
const getTodayCount = async () => {
  try {
    const res = await getTodayPostCount();
    todayPostCount.value = res.data || 0;
  } catch (error) {
    console.error('获取今日发帖数失败:', error);
    todayPostCount.value = 0;
  }
};

onMounted(() => {
  getPostList();
  getHotTopics();
  getTagCloudData();
  getTodayCount();
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/student-forum.scss';
</style>

