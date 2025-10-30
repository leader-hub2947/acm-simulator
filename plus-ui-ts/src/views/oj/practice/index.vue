<template>
  <div class="practice-container">
    <!-- 题目描述区域 -->
    <div class="problem-panel">
      <el-card shadow="hover">
        <template #header>
          <div class="problem-header">
            <h2>{{ problemDetail.title }}</h2>
            <div class="problem-tags">
              <el-tag v-if="problemDetail.difficulty" :type="getDifficultyType(problemDetail.difficulty)" size="small">
                {{ getDifficultyLabel(problemDetail.difficulty) }}
              </el-tag>
              <el-tag
                v-for="(tag, index) in problemDetail.knowledgeTags"
                :key="index"
                type="info"
                size="small"
                style="margin-left: 5px"
              >
                {{ tag }}
              </el-tag>
            </div>
          </div>
        </template>

        <el-tabs v-model="activeTab">
          <el-tab-pane label="题目描述" name="description">
            <el-empty v-if="!problemDetail.id" description="加载中..." />
            <div class="problem-content" v-else>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="时间限制">
                  {{ problemDetail.timeLimit }}ms
                </el-descriptions-item>
                <el-descriptions-item label="内存限制">
                  {{ problemDetail.memoryLimit }}MB
                </el-descriptions-item>
                <el-descriptions-item label="通过率" :span="2">
                  {{ problemDetail.acceptRate || 0 }}% ({{ problemDetail.acceptCount || 0 }}/{{ problemDetail.submitCount || 0 }})
                </el-descriptions-item>
              </el-descriptions>

              <div class="section">
                <h3>题目描述</h3>
                <p class="pre-wrap">{{ problemDetail.description }}</p>
              </div>

              <div class="section" v-if="problemDetail.inputFormat">
                <h3>输入格式</h3>
                <p class="pre-wrap">{{ problemDetail.inputFormat }}</p>
              </div>

              <div class="section" v-if="problemDetail.outputFormat">
                <h3>输出格式</h3>
                <p class="pre-wrap">{{ problemDetail.outputFormat }}</p>
              </div>

              <div class="section" v-if="problemDetail.sampleInput">
                <h3>样例</h3>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <div class="sample-box">
                      <div class="sample-label">输入</div>
                      <pre>{{ problemDetail.sampleInput }}</pre>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="sample-box">
                      <div class="sample-label">输出</div>
                      <pre>{{ problemDetail.sampleOutput }}</pre>
                    </div>
                  </el-col>
                </el-row>
              </div>

              <div class="section" v-if="problemDetail.hint">
                <h3>提示</h3>
                <p class="pre-wrap">{{ problemDetail.hint }}</p>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="提交记录" name="submissions">
            <SubmissionList v-if="problemId" :problem-id="problemId" />
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>

    <!-- 代码编辑区域 -->
    <div class="editor-panel">
      <el-card shadow="hover">
        <template #header>
          <div class="editor-header">
            <el-select
              v-model="submission.language"
              placeholder="选择语言"
              style="width: 120px"
            >
              <el-option
                v-for="item in languageOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <div class="editor-actions">
              <el-button @click="handleReset" icon="Refresh">重置</el-button>
              <el-button @click="handleSave" :loading="saving" icon="Document">保存</el-button>
              <el-button type="primary" @click="handleSubmit" :loading="submitting" icon="Position">
                提交代码
              </el-button>
            </div>
          </div>
        </template>

        <!-- 代码编辑器 -->
        <div class="code-editor-wrapper">
          <el-input
            v-model="submission.code"
            type="textarea"
            :rows="20"
            placeholder="请输入您的代码..."
            class="code-editor"
            :autosize="{ minRows: 20, maxRows: 30 }"
          />
        </div>

        <!-- 判题结果 -->
        <div v-if="judgeResult" class="judge-result">
          <el-divider>判题结果</el-divider>
          <el-alert
            :title="getStatusLabel(judgeResult.status)"
            :type="getStatusType(judgeResult.status)"
            :closable="false"
          >
            <template v-if="judgeResult.status === '2'">
              <div class="result-info">
                <span>通过测试用例: {{ judgeResult.passedCases }}/{{ judgeResult.totalCases }}</span>
                <span>运行时间: {{ judgeResult.runTime }}ms</span>
                <span>内存消耗: {{ judgeResult.runMemory }}KB</span>
                <span>得分: {{ judgeResult.score }}</span>
              </div>
            </template>
            <template v-else>
              <div class="result-error">
                <p v-if="judgeResult.errorMessage">错误信息: {{ judgeResult.errorMessage }}</p>
                <p>通过测试用例: {{ judgeResult.passedCases }}/{{ judgeResult.totalCases }}</p>
              </div>
            </template>
          </el-alert>

          <!-- 测试用例详情 -->
          <div v-if="judgeResult.testCaseResults && judgeResult.testCaseResults.length > 0" class="test-cases">
            <h4>测试用例详情</h4>
            <el-collapse>
              <el-collapse-item
                v-for="(testCase, index) in judgeResult.testCaseResults"
                :key="index"
                :name="index"
              >
                <template #title>
                  <div class="test-case-title">
                    <span>测试用例 {{ index + 1 }}</span>
                    <el-tag :type="testCase.status === '2' ? 'success' : 'danger'" size="small">
                      {{ getStatusLabel(testCase.status) }}
                    </el-tag>
                    <span v-if="testCase.runTime" class="test-case-time">{{ testCase.runTime }}ms</span>
                  </div>
                </template>
                <div class="test-case-detail">
                  <div v-if="testCase.status !== '2'">
                    <p><strong>输入:</strong></p>
                    <pre>{{ testCase.inputData }}</pre>
                    <p><strong>期望输出:</strong></p>
                    <pre>{{ testCase.expectedOutput }}</pre>
                    <p><strong>实际输出:</strong></p>
                    <pre>{{ testCase.actualOutput }}</pre>
                    <p v-if="testCase.errorMessage"><strong>错误信息:</strong> {{ testCase.errorMessage }}</p>
                  </div>
                  <div v-else>
                    <p>✓ 通过</p>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts" name="Practice">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getPracticeProblemDetail, submitPracticeCode, getSubmissionResult, saveDraft, getLatestCode } from '@/api/oj/practice';
import { ProblemVO } from '@/api/oj/problem/types';
import { SubmissionForm, LANGUAGE_OPTIONS, JUDGE_STATUS_MAP } from '@/api/oj/practice/types';
import SubmissionList from './components/SubmissionList.vue';

const route = useRoute();
const router = useRouter();

// 使用 ref 获取路由参数（不能在 computed 中使用副作用）
const problemId = ref<number>(0);

const activeTab = ref('description');
const problemDetail = ref<ProblemVO>({} as ProblemVO);
const submission = ref<SubmissionForm>({
  problemId: 0, // 初始化为0，在获取题目详情后更新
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

// 获取题目详情
const getProblemDetail = async () => {
  if (!problemId.value || problemId.value === 0) {
    ElMessage.error('题目ID无效');
    return;
  }
  
  try {
    const res = await getPracticeProblemDetail(problemId.value);
    problemDetail.value = res.data;
    // 更新提交表单的题目ID
    submission.value.problemId = problemId.value;
    
    // 获取最近的代码（草稿或最后提交）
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
    
    // 检查返回的代码是否有效
    if (res.data && typeof res.data === 'string' && res.data.trim().length > 0) {
      submission.value.code = res.data;
    } else {
      // 没有保存的代码，使用默认模板
      submission.value.code = codeTemplates[submission.value.language] || '';
    }
  } catch (error) {
    // 如果获取失败，使用默认模板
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
    // 确保题目ID正确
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
  const maxAttempts = 30; // 最多轮询30次
  let attempts = 0;

  const poll = async () => {
    try {
      const res = await getSubmissionResult(submissionId);
      const result = res.data;

      // 如果还在判题中，继续轮询
      if (result.status === '0' || result.status === '1') {
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000); // 1秒后再次查询
        } else {
          ElMessage.warning('判题超时，请稍后查看提交记录');
          submitting.value = false;
        }
      } else {
        // 判题完成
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

// 重置代码
const handleReset = () => {
  submission.value.code = codeTemplates[submission.value.language] || '';
};

// 语言改变时加载对应语言的最近代码
watch(() => submission.value.language, async (newLang) => {
  // 清空判题结果
  judgeResult.value = null;
  
  // 加载该语言的最近代码
  await loadLatestCode();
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
const getStatusType = (status: string) => {
  return JUDGE_STATUS_MAP[status]?.type || 'info';
};

// 初始化
onMounted(() => {
  // 从路由参数获取题目ID
  const id = route.params.id;
  
  // 验证路由参数
  if (!id || id === 'undefined' || id === 'null') {
    ElMessage.error('题目ID无效');
    router.push('/oj/problem');
    return;
  }
  
  // 设置题目ID
  problemId.value = Number(id);
  
  // 验证数字是否有效
  if (isNaN(problemId.value) || problemId.value === 0) {
    ElMessage.error('题目ID无效');
    router.push('/oj/problem');
    return;
  }
  
  // 获取题目详情（会自动加载最近的代码）
  getProblemDetail();
});
</script>

<style scoped lang="scss">
.practice-container {
  display: flex;
  gap: 10px;
  padding: 10px;
  height: calc(100vh - 100px);

  .problem-panel {
    flex: 1;
    overflow-y: auto;
  }

  .editor-panel {
    flex: 1;
    overflow-y: auto;
  }

  .problem-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h2 {
      margin: 0;
      font-size: 20px;
    }

    .problem-tags {
      display: flex;
      gap: 5px;
    }
  }

  .problem-content {
    .section {
      margin: 20px 0;

      h3 {
        font-size: 16px;
        margin-bottom: 10px;
        color: #409eff;
      }

      .pre-wrap {
        white-space: pre-wrap;
        line-height: 1.6;
      }

      .sample-box {
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        overflow: hidden;

        .sample-label {
          background: #f5f7fa;
          padding: 8px 12px;
          font-weight: bold;
        }

        pre {
          padding: 12px;
          margin: 0;
          background: #fafafa;
          overflow-x: auto;
        }
      }
    }
  }

  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .editor-actions {
      display: flex;
      gap: 10px;
    }
  }

  .code-editor-wrapper {
    .code-editor {
      :deep(textarea) {
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.5;
      }
    }
  }

  .judge-result {
    margin-top: 20px;

    .result-info {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-top: 10px;
    }

    .result-error {
      margin-top: 10px;
    }

    .test-cases {
      margin-top: 20px;

      h4 {
        margin-bottom: 10px;
      }

      .test-case-title {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;

        .test-case-time {
          margin-left: auto;
          color: #909399;
          font-size: 12px;
        }
      }

      .test-case-detail {
        padding: 10px;

        pre {
          background: #f5f7fa;
          padding: 10px;
          border-radius: 4px;
          overflow-x: auto;
        }
      }
    }
  }
}
</style>

