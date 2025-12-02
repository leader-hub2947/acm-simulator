<template>
  <div class="modern-practice-container">
    <!-- 顶部导航栏 -->
    <div class="practice-header">
      <div class="header-left">
        <el-button text icon="ArrowLeft" @click="handleBack">返回</el-button>
        <el-divider direction="vertical" />
        <div class="problem-title-wrapper">
          <h1 class="problem-title">{{ problemDetail.title || '加载中...' }}</h1>
          <div class="problem-meta">
            <el-tag
              v-if="problemDetail.difficulty"
              :type="getDifficultyType(problemDetail.difficulty)"
              size="small"
              effect="dark"
              class="difficulty-tag"
            >
              {{ getDifficultyLabel(problemDetail.difficulty) }}
            </el-tag>
            <el-tag
              v-for="(tag, index) in problemDetail.knowledgeTags"
              :key="index"
              type="info"
              size="small"
              effect="plain"
            >
              {{ tag }}
            </el-tag>
          </div>
        </div>
      </div>
      <div class="header-right">
        <el-statistic title="通过率" :value="problemDetail.acceptRate || 0" suffix="%" />
        <el-divider direction="vertical" />
        <el-statistic title="通过/提交" :value="`${problemDetail.acceptCount || 0}/${problemDetail.submitCount || 0}`" />
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="practice-main">
      <!-- 左侧题目描述 -->
      <div class="left-panel">
        <el-tabs v-model="activeTab" class="problem-tabs">
          <el-tab-pane name="description">
            <template #label>
              <span class="tab-label"><el-icon><Document /></el-icon> 题目描述</span>
            </template>
            <div class="tab-content">
              <el-empty v-if="!problemDetail.id" description="加载中..." />
              <div v-else class="problem-content">
                <!-- 题目限制信息 -->
                <div class="problem-limits">
                  <div class="limit-item">
                    <el-icon class="limit-icon"><Timer /></el-icon>
                    <span class="limit-label">时间限制</span>
                    <span class="limit-value">{{ problemDetail.timeLimit }}ms</span>
                  </div>
                  <div class="limit-item">
                    <el-icon class="limit-icon"><Cpu /></el-icon>
                    <span class="limit-label">内存限制</span>
                    <span class="limit-value">{{ problemDetail.memoryLimit }}MB</span>
                  </div>
                </div>

                <!-- 题目描述 -->
                <div class="content-section">
                  <h3 class="section-title">题目描述</h3>
                  <div class="section-body">
                    <p class="pre-wrap">{{ problemDetail.description }}</p>
                  </div>
                </div>

                <!-- 输入格式 -->
                <div v-if="problemDetail.inputFormat" class="content-section">
                  <h3 class="section-title">输入格式</h3>
                  <div class="section-body">
                    <p class="pre-wrap">{{ problemDetail.inputFormat }}</p>
                  </div>
                </div>

                <!-- 输出格式 -->
                <div v-if="problemDetail.outputFormat" class="content-section">
                  <h3 class="section-title">输出格式</h3>
                  <div class="section-body">
                    <p class="pre-wrap">{{ problemDetail.outputFormat }}</p>
                  </div>
                </div>

                <!-- 样例 -->
                <div v-if="problemDetail.sampleInput" class="content-section">
                  <h3 class="section-title">样例</h3>
                  <div class="section-body">
                    <div class="sample-container">
                      <div class="sample-box">
                        <div class="sample-header">
                          <el-icon><Download /></el-icon>
                          <span>输入</span>
                        </div>
                        <pre class="sample-content">{{ problemDetail.sampleInput }}</pre>
                      </div>
                      <div class="sample-box">
                        <div class="sample-header">
                          <el-icon><Upload /></el-icon>
                          <span>输出</span>
                        </div>
                        <pre class="sample-content">{{ problemDetail.sampleOutput }}</pre>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 提示 -->
                <div v-if="problemDetail.hint" class="content-section">
                  <h3 class="section-title">提示</h3>
                  <div class="section-body">
                    <el-alert type="info" :closable="false" show-icon>
                      <p class="pre-wrap">{{ problemDetail.hint }}</p>
                    </el-alert>
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane name="submissions">
            <template #label>
              <span class="tab-label"><el-icon><List /></el-icon> 提交记录</span>
            </template>
            <div class="tab-content">
              <SubmissionList v-if="problemId" :problem-id="problemId" />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 右侧代码编辑区 -->
      <div class="right-panel">
        <div class="editor-wrapper">
          <!-- 代码编辑器 -->
          <div class="editor-section">
            <MonacoEditor
              ref="monacoEditorRef"
              v-model="submission.code"
              :language="submission.language"
              :language-options="languageOptions"
              :saving="saving"
              :submitting="submitting"
              theme="vs"
              height="calc(100vh - 240px)"
              @language-change="handleLanguageChange"
              @reset="handleReset"
              @save="handleSave"
              @submit="handleSubmit"
            />
          </div>

          <!-- 判题结果 -->
          <transition name="slide-up">
            <div v-if="judgeResult" class="result-section">
              <div class="result-header">
                <span class="result-title">
                  <el-icon><Checked /></el-icon>
                  判题结果
                </span>
                <el-button text icon="Close" @click="judgeResult = null" />
              </div>

              <div class="result-body">
                <el-alert
                  :title="getStatusLabel(judgeResult.status)"
                  :type="getStatusType(judgeResult.status)"
                  :closable="false"
                  show-icon
                  class="result-alert"
                >
                  <template v-if="judgeResult.status === '2'">
                    <div class="result-stats">
                      <div class="stat-item">
                        <el-icon class="stat-icon success"><Select /></el-icon>
                        <div class="stat-content">
                          <span class="stat-label">通过测试</span>
                          <span class="stat-value">{{ judgeResult.passedCases }}/{{ judgeResult.totalCases }}</span>
                        </div>
                      </div>
                      <div class="stat-item">
                        <el-icon class="stat-icon"><Timer /></el-icon>
                        <div class="stat-content">
                          <span class="stat-label">运行时间</span>
                          <span class="stat-value">{{ judgeResult.runTime }}ms</span>
                        </div>
                      </div>
                      <div class="stat-item">
                        <el-icon class="stat-icon"><Cpu /></el-icon>
                        <div class="stat-content">
                          <span class="stat-label">内存消耗</span>
                          <span class="stat-value">{{ judgeResult.runMemory }}KB</span>
                        </div>
                      </div>
                      <div class="stat-item">
                        <el-icon class="stat-icon"><TrophyBase /></el-icon>
                        <div class="stat-content">
                          <span class="stat-label">得分</span>
                          <span class="stat-value">{{ judgeResult.score }}</span>
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <div class="result-error">
                      <p v-if="judgeResult.errorMessage" class="error-message">
                        <strong>错误信息：</strong>{{ judgeResult.errorMessage }}
                      </p>
                      <p class="error-cases">
                        <strong>通过测试用例：</strong>{{ judgeResult.passedCases }}/{{ judgeResult.totalCases }}
                      </p>
                    </div>
                  </template>
                </el-alert>

                <!-- 测试用例详情 -->
                <div v-if="judgeResult.testCaseResults && judgeResult.testCaseResults.length > 0" class="test-cases">
                  <div class="test-cases-header">
                    <span class="test-cases-title">测试用例详情</span>
                  </div>
                  <el-collapse accordion class="test-cases-collapse">
                    <el-collapse-item
                      v-for="(testCase, index) in judgeResult.testCaseResults"
                      :key="index"
                      :name="index"
                    >
                      <template #title>
                        <div class="test-case-title">
                          <el-icon :class="['case-icon', testCase.status === '2' ? 'success' : 'error']">
                            <component :is="testCase.status === '2' ? 'CircleCheck' : 'CircleClose'" />
                          </el-icon>
                          <span class="case-name">测试用例 {{ index + 1 }}</span>
                          <el-tag :type="testCase.status === '2' ? 'success' : 'danger'" size="small" effect="dark">
                            {{ getStatusLabel(testCase.status) }}
                          </el-tag>
                          <span v-if="testCase.runTime" class="case-time">{{ testCase.runTime }}ms</span>
                        </div>
                      </template>
                      <div class="test-case-detail">
                        <div v-if="testCase.status !== '2'">
                          <div class="case-data">
                            <div class="case-data-label">输入</div>
                            <pre class="case-data-content">{{ testCase.inputData }}</pre>
                          </div>
                          <div class="case-data">
                            <div class="case-data-label">期望输出</div>
                            <pre class="case-data-content">{{ testCase.expectedOutput }}</pre>
                          </div>
                          <div class="case-data">
                            <div class="case-data-label">实际输出</div>
                            <pre class="case-data-content error">{{ testCase.actualOutput }}</pre>
                          </div>
                          <div v-if="testCase.errorMessage" class="case-error">
                            <el-icon><WarningFilled /></el-icon>
                            <span>{{ testCase.errorMessage }}</span>
                          </div>
                        </div>
                        <div v-else class="case-passed">
                          <el-icon class="passed-icon"><CircleCheck /></el-icon>
                          <span>测试用例通过</span>
                        </div>
                      </div>
                    </el-collapse-item>
                  </el-collapse>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="Practice">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  Document,
  List,
  Timer,
  Cpu,
  Download,
  Upload,
  Checked,
  Select,
  TrophyBase,
  CircleCheck,
  CircleClose,
  WarningFilled,
  ArrowLeft,
  Close
} from '@element-plus/icons-vue';
import { getPracticeProblemDetail, submitPracticeCode, getSubmissionResult, saveDraft, getLatestCode } from '@/api/oj/practice';
import { ProblemVO } from '@/api/oj/problem/types';
import { SubmissionForm, LANGUAGE_OPTIONS, JUDGE_STATUS_MAP } from '@/api/oj/practice/types';
import SubmissionList from './components/SubmissionList.vue';
import MonacoEditor from '@/components/MonacoEditor.vue';

const route = useRoute();
const router = useRouter();

// 使用 ref 获取路由参数
const problemId = ref<number>(0);
const monacoEditorRef = ref();

const activeTab = ref('description');
const problemDetail = ref<ProblemVO>({} as ProblemVO);
const submission = ref<SubmissionForm>({
  problemId: 0,
  language: 'java',
  code: ''
});
const submitting = ref(false);
const saving = ref(false);
const judgeResult = ref<any>(null);
const languageOptions = LANGUAGE_OPTIONS;

// 代码模板
const codeTemplates: Record<string, string> = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // 在此处编写您的代码
        
    }
}`,
  python: `# 在此处编写您的代码
import sys

def main():
    pass

if __name__ == "__main__":
    main()`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    // 在此处编写您的代码
    
    return 0;
}`,
  c: `#include <stdio.h>

int main() {
    // 在此处编写您的代码
    
    return 0;
}`
};

// 返回上一级
const handleBack = () => {
  router.back();
};

// 获取题目详情
const getProblemDetail = async () => {
  if (!problemId.value || problemId.value === 0) {
    ElMessage.error('题目ID无效');
    return;
  }
  
  try {
    const res = await getPracticeProblemDetail(problemId.value);
    problemDetail.value = res.data;
    submission.value.problemId = problemId.value;
    
    // 获取最近的代码
    await loadLatestCode();
  } catch (error) {
    ElMessage.error('获取题目详情失败');
    console.error(error);
  }
};

// 加载最近的代码
const loadLatestCode = async () => {
  if (!problemId.value || !submission.value.language) {
    return;
  }
  
  try {
    const res = await getLatestCode(problemId.value, submission.value.language);
    
    if (res.data && typeof res.data === 'string' && res.data.trim().length > 0) {
      submission.value.code = res.data;
    } else {
      submission.value.code = codeTemplates[submission.value.language] || '';
    }
  } catch (error) {
    submission.value.code = codeTemplates[submission.value.language] || '';
  }
};

// 保存代码
const handleSave = async () => {
  if (!problemId.value || problemId.value === 0) {
    ElMessage.error('题目ID无效，无法保存');
    return;
  }
  
  if (!submission.value.code.trim()) {
    ElMessage.warning('请输入代码');
    return;
  }

  saving.value = true;

  try {
    submission.value.problemId = problemId.value;
    await saveDraft(submission.value);
    ElMessage.success('代码已保存');
  } catch (error) {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

// 提交代码
const handleSubmit = async () => {
  if (!problemId.value || problemId.value === 0) {
    ElMessage.error('题目ID无效，无法提交');
    return;
  }
  
  if (!submission.value.code.trim()) {
    ElMessage.warning('请输入代码');
    return;
  }

  submitting.value = true;
  judgeResult.value = null;

  try {
    submission.value.problemId = problemId.value;
    const res = await submitPracticeCode(submission.value);
    const submissionId = res.data;

    ElMessage.success('提交成功，正在判题...');

    // 轮询获取判题结果
    pollJudgeResult(submissionId);
  } catch (error) {
    ElMessage.error('提交失败');
    console.error(error);
    submitting.value = false;
  }
};

// 轮询判题结果
const pollJudgeResult = async (submissionId: number) => {
  const maxAttempts = 30;
  let attempts = 0;

  const poll = async () => {
    try {
      const res = await getSubmissionResult(submissionId);
      const result = res.data;

      if (result.status === '0' || result.status === '1') {
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000);
        } else {
          ElMessage.warning('判题超时，请稍后查看提交记录');
          submitting.value = false;
        }
      } else {
        judgeResult.value = {
          status: result.status,
          errorMessage: result.errorMessage,
          runTime: result.runTime,
          runMemory: result.runMemory,
          passedCases: result.passedCases,
          totalCases: result.totalCases,
          score: result.score,
          testCaseResults: result.judgeDetail ? JSON.parse(result.judgeDetail) : []
        };
        submitting.value = false;
        
        if (result.status === '2') {
          ElMessage.success('恭喜！代码通过所有测试用例');
        } else {
          ElMessage.error('代码未通过测试');
        }
      }
    } catch (error) {
      ElMessage.error('获取判题结果失败');
      submitting.value = false;
    }
  };

  poll();
};

// 语言改变时加载对应语言的最近代码
const handleLanguageChange = async (newLang: string) => {
  submission.value.language = newLang;
  judgeResult.value = null;
  await loadLatestCode();
};

// 重置代码
const handleReset = () => {
  submission.value.code = codeTemplates[submission.value.language] || '';
};

// 监听语言变化
watch(() => submission.value.language, async (newLang) => {
  if (newLang) {
    judgeResult.value = null;
  }
});

// 获取难度标签
const getDifficultyLabel = (difficulty: number) => {
  const map: Record<number, string> = {
    1: '简单',
    2: '中等',
    3: '困难'
  };
  return map[difficulty] || '';
};

// 获取难度类型
const getDifficultyType = (difficulty: number) => {
  const map: Record<number, any> = {
    1: 'success',
    2: 'warning',
    3: 'danger'
  };
  return map[difficulty] || 'info';
};

// 获取状态标签
const getStatusLabel = (status: string) => {
  return JUDGE_STATUS_MAP[status]?.label || '未知';
};

// 获取状态类型
const getStatusType = (status: string): 'success' | 'warning' | 'info' | 'error' => {
  const typeMap: Record<string, 'success' | 'warning' | 'info' | 'error'> = {
    '0': 'info',
    '1': 'info',
    '2': 'success',
    '3': 'error',
    '4': 'error',
    '5': 'error',
    '6': 'error',
    '7': 'error',
    '8': 'error'
  };
  return typeMap[status] || 'info';
};

// 初始化
onMounted(() => {
  const id = route.params.id;
  
  if (!id || id === 'undefined' || id === 'null') {
    ElMessage.error('题目ID无效');
    router.push('/oj/problem');
    return;
  }
  
  problemId.value = Number(id);
  
  if (isNaN(problemId.value) || problemId.value === 0) {
    ElMessage.error('题目ID无效');
    router.push('/oj/problem');
    return;
  }
  
  getProblemDetail();
});
</script>

<style scoped lang="scss">
.modern-practice-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f7fa;
  overflow: hidden;

  // 顶部导航栏
  .practice-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    background: #ffffff;
    border-bottom: 1px solid #e4e7ed;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    z-index: 10;

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
      min-width: 0;

      .problem-title-wrapper {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;

        .problem-title {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #303133;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .problem-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;

          .difficulty-tag {
            font-weight: 600;
          }
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;

      :deep(.el-statistic) {
        .el-statistic__head {
          font-size: 12px;
          color: #909399;
        }
        .el-statistic__content {
          font-size: 18px;
          font-weight: 600;
          color: #409eff;
        }
      }
    }
  }

  // 主内容区
  .practice-main {
    display: flex;
    flex: 1;
    gap: 16px;
    padding: 16px;
    overflow: hidden;

    // 左侧面板
    .left-panel {
      width: 40%;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      overflow: hidden;

      .problem-tabs {
        display: flex;
        flex-direction: column;
        height: 100%;

        :deep(.el-tabs__header) {
          margin: 0;
          padding: 0 20px;
          background: #fafafa;
          border-bottom: 1px solid #e4e7ed;
          flex-shrink: 0;
        }

        :deep(.el-tabs__content) {
          flex: 1;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        :deep(.el-tab-pane) {
          height: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .tab-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .tab-content {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 20px;

          &::-webkit-scrollbar {
            width: 6px;
          }

          &::-webkit-scrollbar-thumb {
            background: #dcdfe6;
            border-radius: 3px;

            &:hover {
              background: #c0c4cc;
            }
          }
        }
      }

      .problem-content {
        // 限制信息
        .problem-limits {
          display: flex;
          gap: 16px;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 8px;
          margin-bottom: 24px;

          .limit-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            color: #ffffff;

            .limit-icon {
              font-size: 24px;
              opacity: 0.9;
            }

            .limit-label {
              font-size: 12px;
              opacity: 0.8;
            }

            .limit-value {
              font-size: 16px;
              font-weight: 600;
            }
          }
        }

        // 内容区块
        .content-section {
          margin-bottom: 24px;

          .section-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0 0 12px 0;
            padding-left: 12px;
            border-left: 4px solid #409eff;
          }

          .section-body {
            .pre-wrap {
              white-space: pre-wrap;
              line-height: 1.8;
              color: #606266;
              font-size: 14px;
            }

            // 样例容器
            .sample-container {
              display: flex;
              gap: 16px;

              .sample-box {
                flex: 1;
                border: 1px solid #e4e7ed;
                border-radius: 8px;
                overflow: hidden;
                background: #fafafa;

                .sample-header {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  padding: 10px 14px;
                  background: #f5f7fa;
                  border-bottom: 1px solid #e4e7ed;
                  font-weight: 600;
                  font-size: 13px;
                  color: #606266;
                }

                .sample-content {
                  padding: 14px;
                  margin: 0;
                  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                  font-size: 13px;
                  line-height: 1.6;
                  color: #303133;
                  overflow-x: auto;

                  &::-webkit-scrollbar {
                    height: 6px;
                  }

                  &::-webkit-scrollbar-thumb {
                    background: #dcdfe6;
                    border-radius: 3px;
                  }
                }
              }
            }
          }
        }
      }
    }

    // 右侧面板
    .right-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .editor-wrapper {
        display: flex;
        flex-direction: column;
        height: 100%;
        gap: 16px;

        .editor-section {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          overflow: hidden;
        }

        // 判题结果
        .result-section {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          max-height: 50vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;

          .result-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            background: #fafafa;
            border-bottom: 1px solid #e4e7ed;

            .result-title {
              display: flex;
              align-items: center;
              gap: 8px;
              font-size: 14px;
              font-weight: 600;
              color: #303133;
            }
          }

          .result-body {
            flex: 1;
            overflow-y: auto;
            padding: 16px;

            &::-webkit-scrollbar {
              width: 6px;
            }

            &::-webkit-scrollbar-thumb {
              background: #dcdfe6;
              border-radius: 3px;

              &:hover {
                background: #c0c4cc;
              }
            }

            .result-alert {
              border-radius: 8px;

              :deep(.el-alert__content) {
                width: 100%;
              }
            }

            // 结果统计
            .result-stats {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
              gap: 16px;
              margin-top: 16px;

              .stat-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                background: #f5f7fa;
                border-radius: 8px;

                .stat-icon {
                  font-size: 24px;
                  color: #909399;

                  &.success {
                    color: #67c23a;
                  }
                }

                .stat-content {
                  display: flex;
                  flex-direction: column;
                  gap: 4px;

                  .stat-label {
                    font-size: 12px;
                    color: #909399;
                  }

                  .stat-value {
                    font-size: 16px;
                    font-weight: 600;
                    color: #303133;
                  }
                }
              }
            }

            // 错误信息
            .result-error {
              margin-top: 12px;

              .error-message,
              .error-cases {
                margin: 8px 0;
                font-size: 14px;
                line-height: 1.6;
                color: #606266;
              }
            }

            // 测试用例
            .test-cases {
              margin-top: 20px;

              .test-cases-header {
                margin-bottom: 12px;

                .test-cases-title {
                  font-size: 14px;
                  font-weight: 600;
                  color: #303133;
                }
              }

              .test-cases-collapse {
                border: 1px solid #e4e7ed;
                border-radius: 8px;

                :deep(.el-collapse-item__header) {
                  padding: 0 16px;
                  height: 48px;
                  background: #fafafa;
                  border: none;

                  &:hover {
                    background: #f5f7fa;
                  }
                }

                :deep(.el-collapse-item__content) {
                  padding: 16px;
                  background: #ffffff;
                }

                .test-case-title {
                  display: flex;
                  align-items: center;
                  gap: 12px;
                  width: 100%;

                  .case-icon {
                    font-size: 18px;

                    &.success {
                      color: #67c23a;
                    }

                    &.error {
                      color: #f56c6c;
                    }
                  }

                  .case-name {
                    font-weight: 500;
                    color: #303133;
                  }

                  .case-time {
                    margin-left: auto;
                    font-size: 12px;
                    color: #909399;
                  }
                }

                .test-case-detail {
                  .case-data {
                    margin-bottom: 16px;

                    .case-data-label {
                      font-size: 13px;
                      font-weight: 600;
                      color: #606266;
                      margin-bottom: 8px;
                    }

                    .case-data-content {
                      padding: 12px;
                      background: #f5f7fa;
                      border: 1px solid #e4e7ed;
                      border-radius: 6px;
                      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                      font-size: 13px;
                      line-height: 1.6;
                      color: #303133;
                      margin: 0;
                      overflow-x: auto;

                      &.error {
                        background: #fef0f0;
                        border-color: #fbc4c4;
                        color: #f56c6c;
                      }

                      &::-webkit-scrollbar {
                        height: 6px;
                      }

                      &::-webkit-scrollbar-thumb {
                        background: #dcdfe6;
                        border-radius: 3px;
                      }
                    }
                  }

                  .case-error {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 12px;
                    background: #fef0f0;
                    border: 1px solid #fbc4c4;
                    border-radius: 6px;
                    color: #f56c6c;
                    font-size: 13px;
                  }

                  .case-passed {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 24px;
                    color: #67c23a;
                    font-size: 14px;
                    font-weight: 500;

                    .passed-icon {
                      font-size: 24px;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

// 动画效果
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(20px);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}
</style>
