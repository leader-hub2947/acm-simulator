<template>
  <div class="test-case-editor">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span>测试用例</span>
          <el-button type="primary" size="small" icon="Plus" @click="addTestCase">
            添加测试用例
          </el-button>
        </div>
      </template>

      <el-empty v-if="testCases.length === 0" description="暂无测试用例，请添加" />

      <div v-for="(testCase, index) in testCases" :key="index" class="test-case-item mb-4">
        <el-card shadow="never" :body-style="{ padding: '15px' }">
          <template #header>
            <div class="flex justify-between items-center">
              <span>测试用例 {{ index + 1 }}</span>
              <div>
                <el-button
                  v-if="index > 0"
                  link
                  type="primary"
                  icon="Top"
                  @click="moveUp(index)"
                >
                  上移
                </el-button>
                <el-button
                  v-if="index < testCases.length - 1"
                  link
                  type="primary"
                  icon="Bottom"
                  @click="moveDown(index)"
                >
                  下移
                </el-button>
                <el-button link type="danger" icon="Delete" @click="removeTestCase(index)">
                  删除
                </el-button>
              </div>
            </div>
          </template>

          <el-form label-width="100px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="输入数据">
                  <el-input
                    v-model="testCase.inputData"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入测试用例的输入数据"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="输出数据">
                  <el-input
                    v-model="testCase.outputData"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入测试用例的预期输出数据"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="是否为样例">
                  <el-switch
                    v-model="testCase.isSample"
                    active-value="1"
                    inactive-value="0"
                  />
                  <span class="ml-2 text-gray-500 text-sm">
                    样例会在题目页面展示给用户
                  </span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="分值">
                  <el-input-number
                    v-model="testCase.score"
                    :min="1"
                    :max="100"
                    :step="1"
                  />
                  <span class="ml-2 text-gray-500 text-sm">该测试用例的得分</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import type { TestCaseForm } from '@/api/oj/problem/types';

interface Props {
  modelValue: TestCaseForm[];
}

interface Emits {
  (e: 'update:modelValue', value: TestCaseForm[]): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const testCases = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value)
});

/** 添加测试用例 */
const addTestCase = () => {
  const newTestCase: TestCaseForm = {
    inputData: '',
    outputData: '',
    isSample: '0',
    score: 10,
    sortOrder: testCases.value.length + 1
  };
  testCases.value = [...testCases.value, newTestCase];
};

/** 删除测试用例 */
const removeTestCase = (index: number) => {
  testCases.value = testCases.value.filter((_, i) => i !== index);
  // 重新调整排序
  testCases.value.forEach((item, idx) => {
    item.sortOrder = idx + 1;
  });
};

/** 上移测试用例 */
const moveUp = (index: number) => {
  if (index > 0) {
    const temp = testCases.value[index];
    testCases.value[index] = testCases.value[index - 1];
    testCases.value[index - 1] = temp;
    // 重新调整排序
    testCases.value.forEach((item, idx) => {
      item.sortOrder = idx + 1;
    });
    testCases.value = [...testCases.value];
  }
};

/** 下移测试用例 */
const moveDown = (index: number) => {
  if (index < testCases.value.length - 1) {
    const temp = testCases.value[index];
    testCases.value[index] = testCases.value[index + 1];
    testCases.value[index + 1] = temp;
    // 重新调整排序
    testCases.value.forEach((item, idx) => {
      item.sortOrder = idx + 1;
    });
    testCases.value = [...testCases.value];
  }
};
</script>

<style scoped lang="scss">
.test-case-editor {
  .test-case-item {
    :deep(.el-card__header) {
      padding: 10px 15px;
      background-color: #f5f7fa;
    }
  }
}
</style>

