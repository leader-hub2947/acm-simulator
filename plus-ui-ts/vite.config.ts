import { defineConfig, loadEnv } from 'vite';
import createPlugins from './vite/plugins';
import autoprefixer from 'autoprefixer'; // css自动添加兼容性前缀
import path from 'path';

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: env.VITE_APP_CONTEXT_PATH,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // https://cn.vitejs.dev/config/#resolve-extensions
    plugins: createPlugins(env, command === 'build'),
    server: {
      host: '0.0.0.0', // 监听所有地址
      port: Number(env.VITE_APP_PORT),
      strictPort: false,
      open: false, // 通过 natapp 访问时关闭自动打开浏览器
      cors: true, // 允许跨域
      // 允许的主机名列表
      allowedHosts: [
        'localhost',
        '127.0.0.1',
        'h2978a62.natappfree.cc',
        '.natappfree.cc', // 支持所有 natappfree.cc 的子域名
        '19991089761.gnway.cc',
        '.gnway.cc', // 支持所有 gnway.cc 的子域名
        'sj.frp.one', // 支持所有 frp.one 的子域名
      ],
      // HMR 热更新配置 - 通过内网穿透访问时需要配置
      hmr: {
        protocol: 'wss', // 使用 HTTPS，WebSocket 需要使用 WSS
        host: '19991089761.gnway.cc',
        clientPort: 443, // HTTPS 端口
      },
      proxy: {
        [env.VITE_APP_BASE_API]: {
          target: 'http://localhost:8080',
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(new RegExp('^' + env.VITE_APP_BASE_API), '')
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          // additionalData: '@use "@/assets/styles/variables.module.scss as *";'
          // javascriptEnabled: true
          api: 'modern-compiler'
        }
      },
      postcss: {
        plugins: [
          // 浏览器兼容性
          autoprefixer(),
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                atRule.remove();
              }
            }
          }
        ]
      }
    },
    // 预编译
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        '@vueuse/core',
        'echarts',
        'vue-i18n',
        '@vueup/vue-quill',
        'image-conversion',
        'element-plus/es/components/**/css',
        'monaco-editor'
      ]
    }
  };
});
