<template>
  <div class="navbar">
    <hamburger id="hamburger-container" :is-active="appStore.sidebar.opened" class="hamburger-container" @toggle-click="toggleSideBar" />
    <breadcrumb v-if="!settingsStore.topNav" id="breadcrumb-container" class="breadcrumb-container" />
    <top-nav v-if="settingsStore.topNav" id="topmenu-container" class="topmenu-container" />

    <div class="right-menu flex align-center">
      <template v-if="appStore.device !== 'mobile'">
        <!-- 搜索功能 -->
        <search-menu ref="searchMenuRef" />
        <el-tooltip content="搜索" effect="dark" placement="bottom">
          <div class="right-menu-item icon-button hover-effect" @click="openSearchMenu">
            <svg-icon icon-class="search" />
          </div>
        </el-tooltip>

        <!-- 消息通知 -->
        <el-tooltip content="消息通知" effect="dark" placement="bottom">
          <div class="right-menu-item icon-button hover-effect notification-button">
            <el-popover placement="bottom" trigger="click" transition="el-zoom-in-top" :width="320" :persistent="false">
              <template #reference>
                <el-badge :value="newNotice > 0 ? newNotice : ''" :max="99" :hidden="newNotice === 0">
                  <svg-icon icon-class="message" />
                </el-badge>
              </template>
              <template #default>
                <notice></notice>
              </template>
            </el-popover>
          </div>
        </el-tooltip>

        <!-- 全屏功能 -->
        <el-tooltip content="全屏" effect="dark" placement="bottom">
          <screenfull class="right-menu-item icon-button hover-effect" />
        </el-tooltip>
      </template>

      <!-- 用户个人中心 -->
      <div class="avatar-container">
        <el-dropdown class="avatar-dropdown" trigger="click" @command="handleCommand">
          <div class="avatar-wrapper hover-effect">
            <img :src="userStore.avatar" class="user-avatar" alt="用户头像" />
            <el-icon class="avatar-arrow"><caret-bottom /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <router-link to="/user/profile">
                <el-dropdown-item>
                  <el-icon><user /></el-icon>
                  <span>个人中心</span>
                </el-dropdown-item>
              </router-link>
              <el-dropdown-item v-if="settingsStore.showSettings" command="setLayout">
                <el-icon><setting /></el-icon>
                <span>布局设置</span>
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><switch-button /></el-icon>
                <span>退出登录</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SearchMenu from './TopBar/search.vue';
import { useAppStore } from '@/store/modules/app';
import { useUserStore } from '@/store/modules/user';
import { useSettingsStore } from '@/store/modules/settings';
import { useNoticeStore } from '@/store/modules/notice';
import notice from './notice/index.vue';
import router from '@/router';
import { ElMessageBoxOptions } from 'element-plus/es/components/message-box/src/message-box.type';

const appStore = useAppStore();
const userStore = useUserStore();
const settingsStore = useSettingsStore();
const noticeStore = storeToRefs(useNoticeStore());
const newNotice = ref(<number>0);

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 搜索菜单
const searchMenuRef = ref<InstanceType<typeof SearchMenu>>();

const openSearchMenu = () => {
  searchMenuRef.value?.openSearch();
};

const toggleSideBar = () => {
  appStore.toggleSideBar(false);
};

const logout = async () => {
  await ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  } as ElMessageBoxOptions);
  userStore.logout().then(() => {
    router.replace({
      path: '/login',
      query: {
        redirect: encodeURIComponent(router.currentRoute.value.fullPath || '/')
      }
    });
    proxy?.$tab.closeAllPage();
  });
};

const emits = defineEmits(['setLayout']);
const setLayout = () => {
  emits('setLayout');
};
// 定义Command方法对象 通过key直接调用方法
const commandMap: { [key: string]: any } = {
  setLayout,
  logout
};
const handleCommand = (command: string) => {
  // 判断是否存在该方法
  if (commandMap[command]) {
    commandMap[command]();
  }
};
//用深度监听 消息
watch(
  () => noticeStore.state.value.notices,
  (newVal) => {
    newNotice.value = newVal.filter((item: any) => !item.read).length;
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
@use '@/assets/styles/custom-header.scss' as *;

// ==========================================
// 现代化简约Header样式 - 完全自定义
// ==========================================

// 徽章样式优化
:deep(.el-badge__content.is-fixed) {
  top: 8px;
  right: 16px;
  height: 18px;
  line-height: 18px;
  padding: 0 6px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
}

// 工具类
.flex {
  display: flex;
  align-items: center;
}

.align-center {
  align-items: center;
}

// ==========================================
// 主Header容器
// ==========================================
.navbar {
  height: var(--custom-header-height);
  background: var(--custom-header-bg);
  box-shadow: var(--custom-header-shadow);
  border-bottom: 1px solid var(--custom-header-border);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  transition: $transition-base;
  z-index: 10;

  // ==========================================
  // 左侧区域
  // ==========================================
  .hamburger-container {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 100%;
    cursor: pointer;
    transition: $transition-fast;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 1px;
      height: 24px;
      background: var(--custom-header-border);
      opacity: 0.6;
    }

    &:hover {
      background: var(--custom-icon-hover-bg);
    }

    &:active {
      transform: scale(0.95);
    }
  }

  // 面包屑容器
  .breadcrumb-container {
    flex: 1;
    margin-left: 16px;
    overflow: hidden;
  }

  // 顶部菜单容器
  .topmenu-container {
    flex: 1;
    margin-left: 16px;
    overflow: hidden;
  }

// ==========================================
// 右侧菜单区域
// ==========================================
.right-menu {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 0;
  padding-right: 20px;

  &:focus {
    outline: none;
  }

  // ==========================================
  // 统一图标按钮样式
  // ==========================================
  .icon-button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    margin: 0 2px;
    border-radius: 10px;
    cursor: pointer;
    position: relative;
    transition: $transition-fast;
    color: var(--custom-text-secondary);

    // 统一图标尺寸
    :deep(.svg-icon) {
      width: 20px;
      height: 20px;
      font-size: 20px;
      transition: $transition-fast;
    }

    // hover效果 - 统一交互反馈
    &.hover-effect {
      &:hover {
        background: var(--custom-icon-hover-bg);
        color: var(--custom-primary);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);

        :deep(.svg-icon) {
          transform: scale(1.1);
        }
      }

      // active按下效果
      &:active {
        transform: translateY(0) scale(0.95);
        box-shadow: 0 2px 6px rgba(24, 144, 255, 0.1);
      }

      // focus焦点效果
      &:focus-visible {
        outline: 2px solid var(--custom-primary);
        outline-offset: 2px;
      }
    }
  }

  // 通知按钮特殊样式
  .notification-button {
    position: relative;

    // 徽章位置优化
    :deep(.el-badge) {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    :deep(.el-badge__content) {
      top: 6px;
      right: 6px;
      height: 16px;
      line-height: 16px;
      padding: 0 5px;
      border-radius: 8px;
      font-size: 10px;
      font-weight: 600;
      min-width: 16px;
      border: 2px solid var(--custom-header-bg);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    // 有新消息时的呼吸动画
    &:has(.el-badge__content:not([hidden])) {
      &::before {
        content: '';
        position: absolute;
        top: 6px;
        right: 6px;
        width: 8px;
        height: 8px;
        background: var(--el-color-danger);
        border-radius: 50%;
        animation: pulse 2s ease-in-out infinite;
      }
    }
  }

  // 菜单项通用样式（兼容旧代码）
  .right-menu-item {
    &:not(.icon-button) {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: var(--custom-text-secondary);
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: $transition-fast;

        &:hover {
          background: var(--custom-icon-hover-bg);
          color: var(--custom-primary);
        }
      }
    }
  }

  // ==========================================
  // 用户头像区域
  // ==========================================
  .avatar-container {
    display: flex;
    align-items: center;
    height: 100%;
    margin-left: 8px;
    padding-left: 16px;
    border-left: 1px solid var(--custom-header-border);

    .avatar-dropdown {
      height: 100%;
      display: flex;
      align-items: center;
    }

    .avatar-wrapper {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 14px;
      border-radius: 24px;
      cursor: pointer;
      transition: $transition-fast;
      position: relative;
      min-height: 44px;

      // hover效果
      &.hover-effect:hover {
        background: var(--custom-icon-hover-bg);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }

      // active效果
      &.hover-effect:active {
        transform: translateY(0) scale(0.98);
      }

      // 头像
      .user-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid transparent;
        transition: $transition-fast;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      // 下拉箭头
      .avatar-arrow {
        font-size: 14px;
        color: var(--custom-text-secondary);
        transition: $transition-fast;
      }

      // hover时的效果
      &:hover {
        .user-avatar {
          border-color: var(--custom-primary);
          box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1),
                      0 4px 12px rgba(0, 0, 0, 0.15);
          transform: scale(1.05);
        }

        .avatar-arrow {
          color: var(--custom-primary);
          transform: rotate(180deg);
        }
      }
    }
  }
}

// ==========================================
// 下拉菜单样式优化
// ==========================================
:deep(.el-dropdown-menu) {
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--custom-header-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  margin-top: 8px;
  min-width: 160px;

  .el-dropdown-menu__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 16px;
    border-radius: 8px;
    font-size: 14px;
    transition: $transition-fast;
    margin-bottom: 2px;
    color: var(--custom-text-primary);

    // 图标样式统一
    .el-icon {
      font-size: 16px;
      color: var(--custom-text-secondary);
      transition: $transition-fast;
    }

    &:last-child {
      margin-bottom: 0;
    }

    // hover效果
    &:hover {
      background: var(--custom-icon-hover-bg);
      color: var(--custom-primary);
      transform: translateX(2px);

      .el-icon {
        color: var(--custom-primary);
        transform: scale(1.1);
      }
    }

    // active效果
    &:active {
      transform: translateX(0) scale(0.98);
    }

    // 分割线
    &.is-divided {
      margin-top: 6px;
      border-top: 1px solid var(--custom-header-border);
      padding-top: 12px;
    }
  }

  // router-link样式重置
  a {
    text-decoration: none;
    display: block;

    .el-dropdown-menu__item {
      color: var(--custom-text-primary);
    }
  }
}

// ==========================================
// 响应式适配
// ==========================================
@media (max-width: 768px) {
  .navbar {
    .right-menu {
      gap: 0;
      padding-right: 12px;

      .icon-button {
        width: 38px;
        height: 38px;
        margin: 0 1px;
      }
    }

    .avatar-container {
      padding-left: 12px;
      margin-left: 8px;

      .avatar-wrapper {
        padding: 4px 10px;
        gap: 6px;

        .user-avatar {
          width: 32px;
          height: 32px;
        }
      }
    }
  }
}

// ==========================================
// 动画效果
// ==========================================
// 呼吸动画（通知徽章）
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.2);
  }
}

// Header进入动画
@keyframes slideInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
}
</style>
