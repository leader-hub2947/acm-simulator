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
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;

  .editor-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f5f7fa;
    border-bottom: 1px solid #dcdfe6;
    gap: 10px;
    flex-wrap: wrap;

    .toolbar-left,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .language-label {
      font-size: 13px;
      color: #606266;
      font-weight: 500;
    }

    .font-size-display {
      font-size: 12px;
      color: #606266;
      min-width: 35px;
      text-align: center;
    }
  }

  .editor-container {
    flex: 1;
    overflow: hidden;

    :deep(.monaco-editor) {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace !important;
    }
  }
}
</style>
