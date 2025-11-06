<template>
  <div class="p-2">
    <el-card v-loading="loading" shadow="hover">
      <!-- 帖子标题和信息 -->
      <template #header>
        <div class="post-header">
          <h2>
            <el-tag v-if="post.isTop === '1'" class="mr-2" effect="dark" size="small" type="danger">置顶</el-tag>
            <el-tag v-if="post.isEssence === '1'" class="mr-2" effect="dark" size="small" type="warning">精华</el-tag>
            {{ post.title }}
          </h2>
          <div class="post-meta">
            <span>作者：{{ post.nickName }}</span>
            <el-divider direction="vertical" />
            <span>发布时间：{{ post.createTime }}</span>
            <el-divider direction="vertical" />
            <span><el-icon><View /></el-icon> {{ post.viewCount }}</span>
            <el-divider direction="vertical" />
            <span><el-icon><ChatDotRound /></el-icon> {{ post.replyCount }}</span>
          </div>
        </div>
      </template>

      <!-- 帖子内容 -->
      <div class="post-content" v-html="post.content"></div>

      <!-- 点赞和操作按钮 -->
      <div class="post-actions">
        <el-button v-hasPermi="['forum:post:like']" :type="post.isLiked ? 'danger' : 'default'" @click="handleLike">
          <el-icon><StarFilled v-if="post.isLiked" /><Star v-else /></el-icon>
          {{ post.isLiked ? '已点赞' : '点赞' }} ({{ post.likeCount }})
        </el-button>
        <el-button v-hasPermi="['forum:post:edit']" v-if="isAuthor" icon="Edit" @click="handleEdit">编辑</el-button>
        <el-button icon="Back" @click="handleBack">返回列表</el-button>
      </div>
    </el-card>

    <!-- 评论区 -->
    <el-card class="mt-4" shadow="hover">
      <template #header>
        <h3>评论 ({{ total }})</h3>
      </template>

      <!-- 发表评论 -->
      <div v-hasPermi="['forum:comment:add']" class="comment-editor mb-4">
        <el-input
          v-model="commentContent"
          :autosize="{ minRows: 3, maxRows: 6 }"
          placeholder="发表你的看法..."
          type="textarea"
        />
        <el-button class="mt-2" type="primary" @click="handleAddComment">发表评论</el-button>
      </div>

      <!-- 评论列表 -->
      <div v-loading="commentLoading">
        <comment-item
          v-for="comment in commentList"
          :key="comment.id"
          :comment="comment"
          @like="handleCommentLike"
          @reply="handleReply"
          @delete="handleDeleteComment"
        />

        <el-empty v-if="commentList.length === 0" description="暂无评论" />

        <pagination
          v-show="total > 0"
          v-model:limit="commentQuery.pageSize"
          v-model:page="commentQuery.pageNum"
          :total="total"
          @pagination="getCommentList"
        />
      </div>
    </el-card>

    <!-- 回复评论对话框 -->
    <el-dialog v-model="replyDialogVisible" title="回复评论" width="600px">
      <el-input
        v-model="replyContent"
        :autosize="{ minRows: 4, maxRows: 8 }"
        placeholder="输入你的回复..."
        type="textarea"
      />
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="PostDetail">
import { ref, reactive, computed, getCurrentInstance, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import { getForumPost, togglePostLike } from '@/api/forum/post';
import { listCommentByPostId, addForumComment, delForumComment, toggleCommentLike } from '@/api/forum/comment';
import type { ForumPostVO } from '@/api/forum/types';
import type { ForumCommentVO, ForumCommentForm } from '@/api/forum/types';
import CommentItem from './components/CommentItem.vue';
import { useUserStore } from '@/store/modules/user';

const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const loading = ref(true);
const commentLoading = ref(false);
const post = ref<ForumPostVO>({} as ForumPostVO);
const commentList = ref<ForumCommentVO[]>([]);
const total = ref(0);
const commentContent = ref('');
const replyDialogVisible = ref(false);
const replyContent = ref('');
const currentReplyComment = ref<ForumCommentVO | null>(null);

const commentQuery = reactive({
  pageNum: 1,
  pageSize: 10
});

const isAuthor = computed(() => {
  const userStore = useUserStore();
  return post.value.userId === userStore.userId;
});

/** 获取帖子详情 */
const getPostDetail = async () => {
  loading.value = true;
  const postId = route.query.id as string;
  const res = await getForumPost(postId);
  post.value = res.data;
  loading.value = false;
};

/** 获取评论列表 */
const getCommentList = async () => {
  commentLoading.value = true;
  const postId = route.query.id as string;
  const res = await listCommentByPostId(postId, commentQuery);
  commentList.value = res.rows;
  total.value = res.total;
  commentLoading.value = false;
};

/** 点赞帖子 */
const handleLike = async () => {
  await togglePostLike(post.value.id);
  post.value.isLiked = !post.value.isLiked;
  post.value.likeCount += post.value.isLiked ? 1 : -1;
  proxy?.$modal.msgSuccess(post.value.isLiked ? '点赞成功' : '取消点赞成功');
};

/** 发表评论 */
const handleAddComment = async () => {
  if (!commentContent.value.trim()) {
    proxy?.$modal.msgWarning('请输入评论内容');
    return;
  }

  const commentForm: ForumCommentForm = {
    postId: route.query.id as any,
    content: commentContent.value,
    parentId: 0
  };

  await addForumComment(commentForm);
  proxy?.$modal.msgSuccess('评论成功');
  commentContent.value = '';
  await getCommentList();
  await getPostDetail();
};

/** 点赞评论 */
const handleCommentLike = async (comment: ForumCommentVO) => {
  await toggleCommentLike(comment.id);
  comment.isLiked = !comment.isLiked;
  comment.likeCount += comment.isLiked ? 1 : -1;
};

/** 回复评论 */
const handleReply = (comment: ForumCommentVO) => {
  currentReplyComment.value = comment;
  replyContent.value = '';
  replyDialogVisible.value = true;
};

/** 提交回复 */
const submitReply = async () => {
  if (!replyContent.value.trim()) {
    proxy?.$modal.msgWarning('请输入回复内容');
    return;
  }

  const commentForm: ForumCommentForm = {
    postId: route.query.id as any,
    content: replyContent.value,
    parentId: currentReplyComment.value!.id as any,
    replyToUserId: currentReplyComment.value!.userId
  };

  await addForumComment(commentForm);
  proxy?.$modal.msgSuccess('回复成功');
  replyDialogVisible.value = false;
  await getCommentList();
  await getPostDetail();
};

/** 删除评论 */
const handleDeleteComment = async (comment: ForumCommentVO) => {
  await proxy?.$modal.confirm('是否确认删除该评论？');
  await delForumComment(comment.id);
  proxy?.$modal.msgSuccess('删除成功');
  await getCommentList();
  await getPostDetail();
};

/** 编辑帖子 */
const handleEdit = () => {
  router.push({ path: '/forum/index' });
};

/** 返回列表 */
const handleBack = () => {
  router.back();
};

onMounted(() => {
  getPostDetail();
  getCommentList();
});
</script>

<style scoped lang="scss">
.post-header {
  h2 {
    margin: 0 0 10px 0;
    font-size: 24px;
  }

  .post-meta {
    color: #909399;
    font-size: 14px;

    span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
  }
}

.post-content {
  min-height: 200px;
  padding: 20px 0;
  line-height: 1.8;
  font-size: 16px;
}

.post-actions {
  padding-top: 20px;
  border-top: 1px solid #ebeef5;

  .el-button {
    margin-right: 10px;
  }
}

.comment-editor {
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}
</style>

