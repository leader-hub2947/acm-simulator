/**
 * Monaco Editor 初始化配置
 * 用于加载 Monaco Editor 的 workers
 */
import * as monaco from 'monaco-editor';

// 设置 Monaco Editor 的 workers 位置
// 使用 CDN 或本地文件
export function initMonacoEditor() {
  const monacoEditorModule = (window as any).MonacoEnvironment;
  
  if (!monacoEditorModule) {
    (window as any).MonacoEnvironment = {
      getWorkerUrl: (_moduleId: string, _label: string) => {
        // 从 node_modules 中加载 workers
        return new URL('monaco-editor/esm/vs/base/worker/workerMain.js', import.meta.url).href;
      }
    };
  }
}

export default monaco;
