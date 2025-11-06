<template>
  <div class="comment-item">
    <div class="comment-main">
      <div class="comment-avatar">
        <el-avatar :size="40">{{ comment.nickName?.charAt(0) }}</el-avatar>
      </div>
      <div class="comment-body">
        <div class="comment-header">
          <span class="author">{{ comment.nickName }}</span>
          <span v-if="comment.replyToNickName" class="reply-to">
            回复 <span class="reply-target">@{{ comment.replyToNickName }}</span>
          </span>
          <span class="time">{{ comment.createTime }}</span>
        </div>
        <div class="comment-content">{{ comment.content }}</div>
        <div class="comment-actions">
          <el-button
            v-hasPermi="['forum:comment:like']"
            :type="comment.isLiked ? 'primary' : 'default'"
            link
            size="small"
            @click="handleLike"
          >
            <el-icon><Star /></el-icon>
            {{ comment.likeCount }}
          </el-button>
          <el-button v-hasPermi="['forum:comment:add']" link size="small" @click="handleReply">
            <el-icon><ChatDotRound /></el-icon>
            回复
          </el-button>
          <el-button
            v-hasPermi="['forum:comment:remove']"
            v-if="isAuthor"
            link
            size="small"
            type="danger"
            @click="handleDelete"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </div>
      </div>
    </div>

    <!-- 子评论 -->
    <div v-if="comment.children && comment.children.length > 0" class="comment-children">
      <comment-item
        v-for="child in comment.children"
        :key="child.id"
        :comment="child"
        @delete="$emit('delete', child)"
        @like="$emit('like', child)"
        @reply="$emit('reply', child)"
      />
    </div>
  </div>
</template>

<script lang="ts" setup name="CommentItem">
import { computed } from 'vue';
import type { ForumCommentVO } from '@/api/forum/types';
import { useUserStore } from '@/store/modules/user';

interface Props {
  comment: ForumCommentVO;
}

const props = defineProps<Props>();
const emit = defineEmits(['like', 'reply', 'delete']);

const userStore = useUserStore();

const isAuthor = computed(() => {
  return props.comment.userId === userStore.userId;
});

const handleLike = () => {
  emit('like', props.comment);
};

const handleReply = () => {
  emit('reply', props.comment);
};

const handleDelete = () => {
  emit('delete', props.comment);
};
</script>

<style scoped lang="scss">
.comment-item {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  .comment-main {
    display: flex;
    gap: 12px;

    .comment-avatar {
      flex-shrink: 0;
    }

    .comment-body {
      flex: 1;
      min-width: 0;

      .comment-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        font-size: 14px;

        .author {
          color: #303133;
          font-weight: 500;
        }

        .reply-to {
          color: #909399;
          font-size: 13px;

          .reply-target {
            color: var(--el-color-primary);
          }
        }

        .time {
          margin-left: auto;
          color: #c0c4cc;
          font-size: 12px;
        }
      }

      .comment-content {
        margin-bottom: 8px;
        color: #606266;
        font-size: 14px;
        line-height: 1.6;
        word-break: break-word;
      }

      .comment-actions {
        display: flex;
        gap: 16px;

        .el-button {
          padding: 0;
          color: #909399;

          &:hover {
            color: var(--el-color-primary);
          }

          &.is-type-primary {
            color: var(--el-color-primary);
          }

          &.is-type-danger {
            &:hover {
              color: var(--el-color-danger);
            }
          }
        }
      }
    }
  }

  .comment-children {
    margin-top: 12px;
    margin-left: 52px;
    padding-left: 20px;
    border-left: 2px solid #f0f0f0;

    .comment-item {
      padding: 12px 0;

      &:first-child {
        padding-top: 0;
      }
    }
  }
}
</style>

