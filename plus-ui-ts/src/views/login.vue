<template>
  <div class="login-container">
    <!-- 左侧装饰区域 -->
    <div class="login-left">
      <div class="login-decoration">
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
        <div class="decoration-circle circle-3"></div>
        <div class="welcome-text">
          <h1 class="welcome-title">{{ title }}</h1>
          <p class="welcome-subtitle">欢迎使用在线编程学习平台</p>
          <div class="feature-list">
            <div class="feature-item">
              <svg-icon icon-class="code" class="feature-icon" />
              <span>在线编程练习</span>
            </div>
            <div class="feature-item">
              <svg-icon icon-class="education" class="feature-icon" />
              <span>智能学习评估</span>
            </div>
            <div class="feature-item">
              <svg-icon icon-class="chart" class="feature-icon" />
              <span>学习进度追踪</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧登录表单 -->
    <div class="login-right">
      <div class="login-form-wrapper">
        <div class="form-header">
          <h2 class="form-title">登录</h2>
          <p class="form-subtitle">请输入您的账号信息</p>
          <lang-select class="lang-selector" />
        </div>

        <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
          <el-form-item prop="username">
            <el-input 
              v-model="loginForm.username" 
              type="text" 
              size="large" 
              auto-complete="off" 
              :placeholder="proxy.$t('login.username')"
              class="modern-input"
            >
              <template #prefix>
                <svg-icon icon-class="user" class="input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              size="large"
              auto-complete="off"
              :placeholder="proxy.$t('login.password')"
              class="modern-input"
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <svg-icon icon-class="password" class="input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item v-if="captchaEnabled" prop="code">
            <div class="code-input-wrapper">
              <el-input
                v-model="loginForm.code"
                size="large"
                auto-complete="off"
                :placeholder="proxy.$t('login.code')"
                class="modern-input code-input"
                @keyup.enter="handleLogin"
              >
                <template #prefix>
                  <svg-icon icon-class="validCode" class="input-icon" />
                </template>
              </el-input>
              <div class="code-image-wrapper" @click="getCode">
                <img :src="codeUrl" class="code-image" alt="验证码" />
                <div class="code-refresh-hint">点击刷新</div>
              </div>
            </div>
          </el-form-item>

          <div class="form-options">
            <el-checkbox v-model="loginForm.rememberMe" class="remember-checkbox">
              {{ proxy.$t('login.rememberPassword') }}
            </el-checkbox>
            <router-link v-if="register" class="forgot-link" :to="'/register'">
              {{ proxy.$t('login.switchRegisterPage') }}
            </router-link>
          </div>

          <el-form-item class="login-button-item">
            <el-button 
              :loading="loading" 
              size="large" 
              type="primary" 
              class="login-button"
              @click.prevent="handleLogin"
            >
              <span v-if="!loading">{{ proxy.$t('login.login') }}</span>
              <span v-else>{{ proxy.$t('login.logging') }}</span>
            </el-button>
          </el-form-item>

          <div class="social-login">
            <div class="divider">
              <span class="divider-text">其他登录方式</span>
            </div>
            <div class="social-buttons">
              <el-tooltip :content="proxy.$t('login.social.wechat')" placement="top">
                <el-button circle class="social-btn" @click="doSocialLogin('wechat')">
                  <svg-icon icon-class="wechat" />
                </el-button>
              </el-tooltip>
              <el-tooltip :content="proxy.$t('login.social.gitee')" placement="top">
                <el-button circle class="social-btn" @click="doSocialLogin('gitee')">
                  <svg-icon icon-class="gitee" />
                </el-button>
              </el-tooltip>
              <el-tooltip :content="proxy.$t('login.social.github')" placement="top">
                <el-button circle class="social-btn" @click="doSocialLogin('github')">
                  <svg-icon icon-class="github" />
                </el-button>
              </el-tooltip>
            </div>
          </div>
        </el-form>
      </div>

      <!-- 底部版权信息 -->
      <div class="login-footer">
        <span>Copyright © 2018-2025 疯狂的狮子Li All Rights Reserved.</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getCodeImg } from '@/api/login';
import { authBinding } from '@/api/system/social/auth';
import { useUserStore } from '@/store/modules/user';
import { LoginData } from '@/api/types';
import { to } from 'await-to-js';
import { HttpStatus } from '@/enums/RespEnum';
import { useI18n } from 'vue-i18n';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const title = import.meta.env.VITE_APP_TITLE;
const userStore = useUserStore();
const router = useRouter();
const { t } = useI18n();

// 固定租户ID为 000000
const loginForm = ref<LoginData>({
  tenantId: '000000',
  username: 'admin',
  password: 'admin123',
  rememberMe: false,
  code: '',
  uuid: ''
} as LoginData);

const loginRules: ElFormRules = {
  username: [{ required: true, trigger: 'blur', message: t('login.rule.username.required') }],
  password: [{ required: true, trigger: 'blur', message: t('login.rule.password.required') }],
  code: [{ required: true, trigger: 'change', message: t('login.rule.code.required') }]
};

const codeUrl = ref('');
const loading = ref(false);
// 验证码开关
const captchaEnabled = ref(true);
// 注册开关
const register = ref(false);
const redirect = ref('/');
const loginRef = ref<ElFormInstance>();

watch(
  () => router.currentRoute.value,
  (newRoute: any) => {
    redirect.value = newRoute.query && newRoute.query.redirect && decodeURIComponent(newRoute.query.redirect);
  },
  { immediate: true }
);

const handleLogin = () => {
  loginRef.value?.validate(async (valid: boolean, fields: any) => {
    if (valid) {
      loading.value = true;
      // 勾选了需要记住密码设置在 localStorage 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        localStorage.setItem('username', String(loginForm.value.username));
        localStorage.setItem('password', String(loginForm.value.password));
        localStorage.setItem('rememberMe', String(loginForm.value.rememberMe));
      } else {
        // 否则移除
        localStorage.removeItem('username');
        localStorage.removeItem('password');
        localStorage.removeItem('rememberMe');
      }
      // 调用action的登录方法
      const [err] = await to(userStore.login(loginForm.value));
      if (!err) {
        const redirectUrl = redirect.value || '/';
        await router.push(redirectUrl);
        loading.value = false;
      } else {
        loading.value = false;
        // 重新获取验证码
        if (captchaEnabled.value) {
          await getCode();
        }
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};

/**
 * 获取验证码
 */
const getCode = async () => {
  const res = await getCodeImg();
  const { data } = res;
  captchaEnabled.value = data.captchaEnabled === undefined ? true : data.captchaEnabled;
  if (captchaEnabled.value) {
    codeUrl.value = 'data:image/gif;base64,' + data.img;
    loginForm.value.uuid = data.uuid;
  }
};

const getLoginData = () => {
  const username = localStorage.getItem('username');
  const password = localStorage.getItem('password');
  const rememberMe = localStorage.getItem('rememberMe');
  loginForm.value = {
    tenantId: '000000', // 固定租户ID
    username: username === null ? String(loginForm.value.username) : username,
    password: password === null ? String(loginForm.value.password) : String(password),
    rememberMe: rememberMe === null ? false : Boolean(rememberMe)
  } as LoginData;
};

/**
 * 第三方登录
 * @param type
 */
const doSocialLogin = (type: string) => {
  authBinding(type, '000000').then((res: any) => {
    if (res.code === HttpStatus.SUCCESS) {
      // 获取授权地址跳转
      window.location.href = res.data;
    } else {
      ElMessage.error(res.msg);
    }
  });
};

onMounted(() => {
  getCode();
  getLoginData();
});
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

// 左侧装饰区域
.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  position: relative;
  overflow: hidden;

  @media (max-width: 1024px) {
    display: none;
  }

  .login-decoration {
    position: relative;
    z-index: 2;
    color: #ffffff;
    max-width: 600px;

    .decoration-circle {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      animation: float 6s ease-in-out infinite;

      &.circle-1 {
        width: 300px;
        height: 300px;
        top: -100px;
        left: -100px;
        animation-delay: 0s;
      }

      &.circle-2 {
        width: 200px;
        height: 200px;
        bottom: -50px;
        right: -50px;
        animation-delay: 2s;
      }

      &.circle-3 {
        width: 150px;
        height: 150px;
        top: 50%;
        right: 10%;
        animation-delay: 4s;
      }
    }

    .welcome-text {
      position: relative;
      z-index: 3;

      .welcome-title {
        font-size: 48px;
        font-weight: 700;
        margin-bottom: 16px;
        line-height: 1.2;
        text-shadow: 0 2px 20px rgba(0, 0, 0, 0.2);
      }

      .welcome-subtitle {
        font-size: 20px;
        margin-bottom: 48px;
        opacity: 0.95;
        font-weight: 300;
      }

      .feature-list {
        display: flex;
        flex-direction: column;
        gap: 24px;

        .feature-item {
          display: flex;
          align-items: center;
          gap: 16px;
          font-size: 16px;
          padding: 16px 24px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;

          &:hover {
            background: rgba(255, 255, 255, 0.15);
            transform: translateX(8px);
          }

          .feature-icon {
            font-size: 24px;
            color: #ffffff;
          }
        }
      }
    }
  }
}

// 右侧登录表单区域
.login-right {
  width: 480px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: -10px 0 50px rgba(0, 0, 0, 0.1);
  position: relative;

  @media (max-width: 1024px) {
    width: 100%;
  }

  .login-form-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px 48px 24px;
    overflow-y: auto;

    @media (max-width: 768px) {
      padding: 32px 24px 16px;
    }

    .form-header {
      margin-bottom: 40px;
      position: relative;

      .form-title {
        font-size: 32px;
        font-weight: 700;
        color: #1a1a1a;
        margin-bottom: 8px;
      }

      .form-subtitle {
        font-size: 14px;
        color: #8c8c8c;
        margin-bottom: 0;
      }

      .lang-selector {
        position: absolute;
        top: 0;
        right: 0;

        :deep(.lang-select--style) {
          color: #8c8c8c;
          font-size: 14px;
        }
      }
    }

    .login-form {
      .modern-input {
        :deep(.el-input__wrapper) {
          border-radius: 12px;
          padding: 12px 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 0.3s ease;

          &:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          }

          &.is-focus {
            box-shadow: 0 4px 16px rgba(102, 126, 234, 0.2);
          }
        }

        .input-icon {
          font-size: 18px;
          color: #8c8c8c;
        }
      }

      .code-input-wrapper {
        display: flex;
        gap: 12px;
        align-items: flex-start;

        .code-input {
          flex: 1;
        }

        .code-image-wrapper {
          width: 120px;
          height: 48px;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          position: relative;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 0.3s ease;

          &:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
            transform: translateY(-2px);

            .code-refresh-hint {
              opacity: 1;
            }
          }

          .code-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }

          .code-refresh-hint {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(0, 0, 0, 0.7);
            color: #ffffff;
            font-size: 12px;
            text-align: center;
            padding: 4px;
            opacity: 0;
            transition: opacity 0.3s ease;
          }
        }
      }

      .form-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;

        .remember-checkbox {
          :deep(.el-checkbox__label) {
            color: #595959;
            font-size: 14px;
          }
        }

        .forgot-link {
          color: #667eea;
          font-size: 14px;
          text-decoration: none;
          transition: all 0.3s ease;

          &:hover {
            color: #764ba2;
            text-decoration: underline;
          }
        }
      }

      .login-button-item {
        margin-bottom: 24px;

        .login-button {
          width: 100%;
          height: 48px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
          }

          &:active {
            transform: translateY(0);
          }
        }
      }

      .social-login {
        .divider {
          display: flex;
          align-items: center;
          margin-bottom: 24px;

          &::before,
          &::after {
            content: '';
            flex: 1;
            height: 1px;
            background: #e8e8e8;
          }

          .divider-text {
            padding: 0 16px;
            color: #8c8c8c;
            font-size: 13px;
          }
        }

        .social-buttons {
          display: flex;
          justify-content: center;
          gap: 16px;

          .social-btn {
            width: 44px;
            height: 44px;
            border-radius: 50%;
          border: 1px solid #e8e8e8;
            background: #ffffff;
            transition: all 0.3s ease;

            :deep(.svg-icon) {
              font-size: 20px;
            }

            &:hover {
              transform: translateY(-4px);
              box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
              border-color: #667eea;
            }
          }
        }
      }
    }
  }

  .login-footer {
    padding: 20px;
    text-align: center;
    color: #8c8c8c;
    font-size: 12px;
    border-top: 1px solid #f0f0f0;
  }
}

// 动画
@keyframes float {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .login-right {
    .login-form-wrapper {
      .form-header {
        .form-title {
          font-size: 28px;
        }
      }

      .login-form {
        .code-input-wrapper {
          .code-image-wrapper {
            width: 100px;
            height: 44px;
          }
        }
      }
    }
  }
}
</style>
