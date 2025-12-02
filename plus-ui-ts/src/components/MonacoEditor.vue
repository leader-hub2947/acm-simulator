<template>
  <div class="monaco-editor-wrapper">
    <div class="editor-toolbar">
      <div class="toolbar-left">
        <span class="language-label">语言:</span>
        <el-select
          v-model="selectedLanguage"
          size="small"
          style="width: 120px"
          @change="handleLanguageChange"
        >
          <el-option v-for="lang in languageOptions" :key="lang.value" :label="lang.label" :value="lang.value" />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-tooltip content="缩小" placement="top">
          <el-button link size="small" icon="Minus" @click="decreaseFont" />
        </el-tooltip>
        <span class="font-size-display">{{ fontSize }}px</span>
        <el-tooltip content="放大" placement="top">
          <el-button link size="small" icon="Plus" @click="increaseFont" />
        </el-tooltip>
        <el-divider direction="vertical" />
        <el-tooltip content="代码格式化" placement="top">
          <el-button link size="small" icon="Document" @click="formatCode" />
        </el-tooltip>
        <el-divider direction="vertical" />
        <el-button size="small" @click="handleReset" icon="Refresh">重置</el-button>
        <el-button size="small" @click="handleSave" :loading="saving" icon="Document">保存</el-button>
        <el-button size="small" type="primary" @click="handleSubmit" :loading="submitting" icon="Position">
          提交代码
        </el-button>
      </div>
    </div>
    <div ref="editorContainer" class="editor-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import * as monaco from 'monaco-editor';
import { ElMessage } from 'element-plus';

interface Props {
  modelValue: string;
  language?: string;
  theme?: 'vs' | 'vs-dark' | 'hc-black';
  readOnly?: boolean;
  height?: string;
  options?: any;
  languageOptions?: Array<{ label: string; value: string }>;
  saving?: boolean;
  submitting?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'reset'): void;
  (e: 'save'): void;
  (e: 'submit'): void;
  (e: 'languageChange', lang: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  language: 'java',
  theme: 'vs',
  readOnly: false,
  height: '600px',
  languageOptions: () => [
    { label: 'Java', value: 'java' },
    { label: 'Python', value: 'python' },
    { label: 'C++', value: 'cpp' },
    { label: 'C', value: 'c' }
  ],
  saving: false,
  submitting: false
});

const emit = defineEmits<Emits>();

const editorContainer = ref<HTMLElement>();
let editor: monaco.editor.IStandaloneCodeEditor;

const selectedLanguage = ref(props.language);
const fontSize = ref(14);

// 初始化编辑器
onMounted(() => {
  if (!editorContainer.value) return;

  editor = monaco.editor.create(editorContainer.value, {
    value: props.modelValue,
    language: selectedLanguage.value,
    theme: props.theme,
    automaticLayout: true,
    readOnly: props.readOnly,
    fontSize: fontSize.value,
    fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
    lineNumbersMinChars: 4,
    minimap: {
      enabled: true,
      maxColumn: 80
    },
    scrollBeyondLastLine: false,
    smoothScrolling: true,
    cursorSmoothCaretAnimation: 'on',
    contextmenu: true,
    wordWrap: 'on',
    folding: true,
    foldingStrategy: 'indentation',
    showFoldingControls: 'mouseover',
    renderLineHighlight: 'all',
    formatOnPaste: true,
    formatOnType: true,
    ...props.options
  });

  // 设置编辑器高度
  if (editorContainer.value.parentElement) {
    editorContainer.value.parentElement.style.height = props.height;
  }

  // 监听编辑器内容变化
  editor.onDidChangeModelContent(() => {
    const value = editor.getValue();
    emit('update:modelValue', value);
    emit('change', value);
  });
});

// 语言切换
const handleLanguageChange = (lang: string) => {
  if (editor) {
    const model = editor.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, lang);
    }
  }
  emit('languageChange', lang);
};

// 增加字体大小
const increaseFont = () => {
  if (fontSize.value < 24) {
    fontSize.value++;
    if (editor) {
      editor.updateOptions({ fontSize: fontSize.value });
    }
  }
};

// 减小字体大小
const decreaseFont = () => {
  if (fontSize.value > 8) {
    fontSize.value--;
    if (editor) {
      editor.updateOptions({ fontSize: fontSize.value });
    }
  }
};

// 格式化代码
const formatCode = () => {
  if (editor) {
    editor.getAction('editor.action.formatDocument')?.run();
    ElMessage.success('代码已格式化');
  }
};

// 重置代码
const handleReset = () => {
  emit('reset');
};

// 保存代码
const handleSave = () => {
  emit('save');
};

// 提交代码
const handleSubmit = () => {
  emit('submit');
};

// 获取编辑器内容
const getCode = () => {
  return editor?.getValue() || '';
};

// 设置编辑器内容
const setCode = (code: string) => {
  if (editor) {
    editor.setValue(code);
  }
};

// 监听modelValue变化
watch(
  () => props.modelValue,
  (newValue) => {
    if (editor && newValue !== editor.getValue()) {
      editor.setValue(newValue);
    }
  }
);

// 监听language变化
watch(
  () => props.language,
  (newLang) => {
    selectedLanguage.value = newLang;
    handleLanguageChange(newLang);
  }
);

// 暴露方法给父组件
defineExpose({
  getCode,
  setCode,
  editor
});
</script>

<style scoped lang="scss">
.monaco-editor-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  overflow: hidden;

  .editor-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 20px;
    background: linear-gradient(to right, #fafbfc, #f6f8fa);
    border-bottom: 2px solid #e1e4e8;
    gap: 12px;
    flex-wrap: wrap;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

    .toolbar-left,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .language-label {
      font-size: 13px;
      color: #606266;
      font-weight: 600;
      letter-spacing: 0.3px;
    }

    .font-size-display {
      font-size: 12px;
      color: #606266;
      min-width: 40px;
      text-align: center;
      font-weight: 500;
      padding: 2px 8px;
      background: #ffffff;
      border-radius: 4px;
      border: 1px solid #e4e7ed;
    }

    :deep(.el-select) {
      .el-input__wrapper {
        box-shadow: 0 0 0 1px #dcdfe6 inset;
        transition: all 0.2s;

        &:hover {
          box-shadow: 0 0 0 1px #c0c4cc inset;
        }
      }
    }

    :deep(.el-button) {
      transition: all 0.2s;

      &.is-link {
        padding: 8px;
        
        &:hover {
          background: rgba(64, 158, 255, 0.1);
          color: #409eff;
        }
      }

      &:not(.is-link) {
        font-weight: 500;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        &:active {
          transform: translateY(0);
        }
      }

      &.el-button--primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;

        &:hover {
          background: linear-gradient(135deg, #5568d3 0%, #653a8b 100%);
        }
      }
    }

    :deep(.el-divider--vertical) {
      height: 20px;
      background: #e4e7ed;
    }
  }

  .editor-container {
    flex: 1;
    overflow: hidden;
    position: relative;

    :deep(.monaco-editor) {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace !important;
      
      .margin {
        background: #fafbfc !important;
      }

      .line-numbers {
        color: #959da5 !important;
      }

      .current-line {
        border: none !important;
        background: rgba(64, 158, 255, 0.05) !important;
      }

      .selected-text {
        background: rgba(64, 158, 255, 0.2) !important;
      }
    }
  }
}
</style>
