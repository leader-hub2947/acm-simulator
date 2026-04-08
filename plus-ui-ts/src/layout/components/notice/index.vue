<template>
  <div v-loading="state.loading" class="layout-navbars-breadcrumb-user-news">
    <div class="head-box">
      <div class="head-box-title">通知公告</div>
      <div class="head-box-btn" @click="readAll">全部已读</div>
    </div>
    <div v-loading="state.loading" class="content-box">
      <template v-if="newsList.length > 0">
        <div v-for="(v, k) in newsList" :key="k" class="content-box-item" @click="onNewsClick(k)">
          <div class="item-conten">
            <div>{{ v.message }}</div>
            <div class="content-box-msg"></div>
            <div class="content-box-time">{{ v.time }}</div>
          </div>
          <!-- 已读/未读 -->
          <span v-if="v.read" class="el-tag el-tag--success el-tag--mini read">已读</span>
          <span v-else class="el-tag el-tag--danger el-tag--mini read">未读</span>
        </div>
      </template>
      <el-empty v-else :description="'消息为空'"></el-empty>
    </div>
    <div v-if="newsList.length > 0" class="foot-box" @click="onGoToGiteeClick">前往gitee</div>
  </div>
</template>

<script setup lang="ts" name="layoutBreadcrumbUserNews">
import { useNoticeStore } from '@/store/modules/notice';

const noticeStore = useNoticeStore();
const { readAll } = useNoticeStore();

// 定义变量内容
const state = reactive({
  loading: false
});
const newsList = ref([]) as any;

/**
 * 初始化数据
 * @returns
 */
const getTableData = async () => {
  state.loading = true;
  newsList.value = noticeStore.state.notices;
  state.loading = false;
};

//点击消息，写入已读
const onNewsClick = (item: any) => {
  newsList.value[item].read = true;
  //并且写入pinia
  noticeStore.state.notices = newsList.value;
};

// 前往通知中心点击
const onGoToGiteeClick = () => {
  window.open('https://gitee.com/dromara/RuoYi-Vue-Plus/tree/5.X/');
};

onMounted(() => {
  nextTick(() => {
    getTableData();
  });
});
</script>

<style lang="scss" scoped>
// ==========================================
// 现代化通知弹窗样式
// ==========================================

.layout-navbars-breadcrumb-user-news {
  // 头部区域
  .head-box {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 48px;
    padding: 0 16px;
    border-bottom: 1px solid var(--custom-header-border, #e8e8e8);
    background: var(--custom-icon-hover-bg, #f5f5f5);
    border-radius: 8px 8px 0 0;

    .head-box-title {
      color: var(--custom-text-primary, #262626);
      font-size: 15px;
      font-weight: 600;
    }

    .head-box-btn {
      color: var(--custom-primary, #1890ff);
      font-size: 13px;
      cursor: pointer;
      padding: 4px 12px;
      border-radius: 6px;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        background: var(--custom-primary, #1890ff);
        color: #ffffff;
      }
    }
  }

  // 内容区域
  .content-box {
    max-height: 320px;
    overflow-y: auto;
    font-size: 13px;
    padding: 8px;

    // 滚动条样式
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--custom-text-disabled, #bfbfbf);
      border-radius: 3px;

      &:hover {
        background: var(--custom-text-secondary, #595959);
      }
    }

    // 通知项
    .content-box-item {
      padding: 12px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      margin-bottom: 4px;

      &:hover {
        background: var(--custom-icon-hover-bg, #f5f5f5);
      }

      &:last-of-type {
        margin-bottom: 0;
      }

      .item-conten {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;

        > div:first-child {
          color: var(--custom-text-primary, #262626);
          font-weight: 500;
          line-height: 1.4;
          word-break: break-all;
        }
      }

      .content-box-msg {
        color: var(--custom-text-secondary, #595959);
        font-size: 12px;
        line-height: 1.4;
      }

      .content-box-time {
        color: var(--custom-text-disabled, #bfbfbf);
        font-size: 12px;
      }

      // 已读/未读标签
      .read {
        flex-shrink: 0;
        height: 22px;
        line-height: 22px;
        padding: 0 8px;
        border-radius: 11px;
        font-size: 11px;
        font-weight: 500;
        border: none;
      }
    }
  }

  // 底部区域
  .foot-box {
    height: 44px;
    color: var(--custom-primary, #1890ff);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid var(--custom-header-border, #e8e8e8);
    border-radius: 0 0 8px 8px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: var(--custom-icon-hover-bg, #f5f5f5);
    }
  }

  // 空状态样式
  :deep(.el-empty) {
    padding: 40px 0;

    .el-empty__description p {
      font-size: 13px;
      color: var(--custom-text-secondary, #595959);
    }
  }
}
</style>
