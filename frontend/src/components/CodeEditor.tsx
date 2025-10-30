import React, { useState } from 'react';
import { Card, Select, Button, Space, message, Tabs, Spin } from 'antd';
import {
  PlayCircleOutlined,
  DownloadOutlined,
  CopyOutlined,
  SaveOutlined,
} from '@ant-design/icons';

// 首先引入ace基础模块
import 'ace-builds';
import 'ace-builds/webpack-resolver';
// 引入自动补全功能
import 'ace-builds/src-min-noconflict/ext-language_tools';
import 'ace-builds/src-min-noconflict/ext-searchbox';
// 引入Ace编辑器的语言模式
import 'ace-builds/src-min-noconflict/mode-c_cpp';
import 'ace-builds/src-min-noconflict/mode-java';
import 'ace-builds/src-min-noconflict/mode-python';
import 'ace-builds/src-min-noconflict/mode-javascript';
// 引入Ace编辑器主题
import 'ace-builds/src-min-noconflict/theme-monokai';
import 'ace-builds/src-min-noconflict/theme-github';
import 'ace-builds/src-min-noconflict/theme-tomorrow';
import 'ace-builds/src-min-noconflict/theme-twilight';

// 使用require导入AceEditor，解决TypeScript类型问题
const AceEditor = require('react-ace').default;

const { Option } = Select;
const { TabPane } = Tabs;

interface CodeEditorProps {
  initialCode?: string;
  language?: string;
  theme?: string;
  readOnly?: boolean;
  onRun?: (code: string, language: string) => void;
  onSave?: (code: string, language: string) => void;
}

// 语言选项
const languages = [
  { value: 'c_cpp', label: 'C/C++' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
];

// 主题选项
const themes = [
  { value: 'monokai', label: '深色主题 (Monokai)' },
  { value: 'github', label: '浅色主题 (Github)' },
  { value: 'tomorrow', label: '标准主题 (Tomorrow)' },
  { value: 'twilight', label: '暮光主题 (Twilight)' },
];

// 默认代码模板
const defaultCode = {
  c_cpp: '#include <iostream>\n\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}',
  java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}',
  python: 'def main():\n    print("Hello, World!")\n\nif __name__ == "__main__":\n    main()',
  javascript: 'function main() {\n    console.log("Hello, World!");\n}\n\nmain();',
};

const CodeEditor: React.FC<CodeEditorProps> = ({
  initialCode,
  language = 'c_cpp',
  theme = 'monokai',
  readOnly = false,
  onRun,
  onSave,
}) => {
  // 状态
  const [code, setCode] = useState<string>(initialCode || defaultCode[language as keyof typeof defaultCode]);
  const [currentLanguage, setCurrentLanguage] = useState<string>(language);
  const [currentTheme, setCurrentTheme] = useState<string>(theme);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [output, setOutput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('editor');

  // 处理代码变更
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
  };

  // 处理语言变更
  const handleLanguageChange = (value: string) => {
    setCurrentLanguage(value);
    // 如果当前代码是空的或者是默认代码，则切换到新语言的默认代码
    if (!code || Object.values(defaultCode).includes(code)) {
      setCode(defaultCode[value as keyof typeof defaultCode]);
    }
  };

  // 处理主题变更
  const handleThemeChange = (value: string) => {
    setCurrentTheme(value);
  };

  // 处理运行代码
  const handleRunCode = () => {
    setIsRunning(true);
    setActiveTab('output');

    // 模拟运行代码
    setTimeout(() => {
      setOutput(`[执行时间: ${new Date().toLocaleTimeString()}]\n运行结果: Hello, World!\n\n执行耗时: 0.12s\n内存占用: 4.2MB`);
      setIsRunning(false);
      
      if (onRun) {
        onRun(code, currentLanguage);
      }
    }, 1500);
  };

  // 处理保存代码
  const handleSaveCode = () => {
    if (onSave) {
      onSave(code, currentLanguage);
    }
    message.success('代码保存成功');
  };

  // 处理复制代码
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    message.success('代码已复制到剪贴板');
  };

  // 处理下载代码
  const handleDownloadCode = () => {
    const element = document.createElement('a');
    
    // 根据语言设置文件扩展名
    let extension = '';
    switch (currentLanguage) {
      case 'c_cpp':
        extension = '.cpp';
        break;
      case 'java':
        extension = '.java';
        break;
      case 'python':
        extension = '.py';
        break;
      case 'javascript':
        extension = '.js';
        break;
      default:
        extension = '.txt';
    }
    
    const file = new Blob([code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code${extension}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    message.success('代码已下载');
  };

  return (
    <Card>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Select
            value={currentLanguage}
            style={{ width: 120 }}
            onChange={handleLanguageChange}
            disabled={readOnly}
          >
            {languages.map(lang => (
              <Option key={lang.value} value={lang.value}>{lang.label}</Option>
            ))}
          </Select>
          <Select
            value={currentTheme}
            style={{ width: 160 }}
            onChange={handleThemeChange}
          >
            {themes.map(themeOption => (
              <Option key={themeOption.value} value={themeOption.value}>{themeOption.label}</Option>
            ))}
          </Select>
        </Space>
        <Space>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleRunCode}
            loading={isRunning}
            disabled={readOnly}
          >
            运行
          </Button>
          {!readOnly && (
            <Button
              icon={<SaveOutlined />}
              onClick={handleSaveCode}
            >
              保存
            </Button>
          )}
          <Button
            icon={<CopyOutlined />}
            onClick={handleCopyCode}
          >
            复制
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleDownloadCode}
          >
            下载
          </Button>
        </Space>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="编辑器" key="editor">
          <AceEditor
            mode={currentLanguage}
            theme={currentTheme}
            onChange={handleCodeChange}
            name="code-editor"
            value={code}
            readOnly={readOnly}
            editorProps={{ $blockScrolling: true }}
            fontSize={14}
            width="100%"
            height="500px"
            showPrintMargin={true}
            showGutter={true}
            highlightActiveLine={true}
            setOptions={{
              enableBasicAutocompletion: true,
              enableLiveAutocompletion: true,
              enableSnippets: true,
              showLineNumbers: true,
              tabSize: 4,
            }}
          />
        </TabPane>
        <TabPane tab="输出" key="output">
          <div 
            style={{ 
              height: '500px', 
              width: '100%',
              backgroundColor: '#1e1e1e', 
              color: '#fff',
              padding: '12px',
              fontFamily: 'monospace',
              overflowY: 'auto'
            }}
          >
            {isRunning ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Spin tip="代码运行中..." />
              </div>
            ) : (
              <pre>{output}</pre>
            )}
          </div>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default CodeEditor; 