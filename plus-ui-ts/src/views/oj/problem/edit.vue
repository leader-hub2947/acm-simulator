<template>
  <div class="app-container p-4">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-bold">{{ title }}</span>
          <el-button icon="Back" @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form ref="problemFormRef" :model="form" :rules="rules" label-width="120px">
        <el-tabs v-model="activeTab" type="card">
          <!-- 基本信息 -->
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="题目标题" prop="title">
                  <el-input v-model="form.title" placeholder="请输入题目标题" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="难度" prop="difficulty">
                  <el-select v-model="form.difficulty" placeholder="请选择难度" class="w-full">
                    <el-option
                      v-for="dict in oj_problem_difficulty"
                      :key="dict.value"
                      :label="dict.label"
                      :value="parseInt(dict.value)"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="所属章节" prop="chapter">
                  <el-input v-model="form.chapter" placeholder="请输入所属章节" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="知识点标签" prop="knowledgeTags">
                  <el-input
                    v-model="form.knowledgeTags"
                    placeholder="多个标签用逗号分隔"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="时间限制" prop="timeLimit">
                  <el-input-number
                    v-model="form.timeLimit"
                    :min="100"
                    :max="10000"
                    :step="100"
                    class="w-full"
                  />
                  <span class="ml-2 text-gray-500 text-sm">毫秒(ms)</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="内存限制" prop="memoryLimit">
                  <el-input-number
                    v-model="form.memoryLimit"
                    :min="16"
                    :max="512"
                    :step="16"
                    class="w-full"
                  />
                  <span class="ml-2 text-gray-500 text-sm">MB</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="题目类型" prop="problemType">
              <el-radio-group v-model="form.problemType">
                <el-radio label="1">系统题库</el-radio>
                <el-radio label="2">个人题库</el-radio>
              </el-radio-group>
              <div class="text-gray-500 text-sm mt-1">
                个人题库的题目需要管理员审核后才能转为系统题库
              </div>
            </el-form-item>
          </el-tab-pane>

          <!-- 题目描述 -->
          <el-tab-pane label="题目描述" name="description">
            <el-form-item label="题目描述" prop="description">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="8"
                placeholder="请输入题目描述"
              />
            </el-form-item>

            <el-form-item label="输入格式" prop="inputFormat">
              <el-input
                v-model="form.inputFormat"
                type="textarea"
                :rows="4"
                placeholder="请输入输入格式说明"
              />
            </el-form-item>

            <el-form-item label="输出格式" prop="outputFormat">
              <el-input
                v-model="form.outputFormat"
                type="textarea"
                :rows="4"
                placeholder="请输入输出格式说明"
              />
            </el-form-item>

            <el-form-item label="提示信息" prop="hint">
              <el-input
                v-model="form.hint"
                type="textarea"
                :rows="3"
                placeholder="请输入提示信息"
              />
            </el-form-item>
          </el-tab-pane>

          <!-- 样例 -->
          <el-tab-pane label="样例数据" name="sample">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="样例输入" prop="sampleInput">
                  <el-input
                    v-model="form.sampleInput"
                    type="textarea"
                    :rows="8"
                    placeholder="请输入样例输入"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="样例输出" prop="sampleOutput">
                  <el-input
                    v-model="form.sampleOutput"
                    type="textarea"
                    :rows="8"
                    placeholder="请输入样例输出"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-alert
              type="info"
              title="样例说明"
              :closable="false"
              class="mb-4"
            >
              样例数据会在题目页面展示给用户参考。建议至少提供一组样例数据。
            </el-alert>
          </el-tab-pane>

          <!-- 测试用例 -->
          <el-tab-pane label="测试用例" name="testCase">
            <el-alert
              type="warning"
              title="测试用例说明"
              :closable="false"
              class="mb-4"
            >
              测试用例用于自动判题。请确保输入输出数据正确，否则会影响判题结果。
            </el-alert>
            <TestCaseEditor v-model="form.testCases" />
          </el-tab-pane>
        </el-tabs>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm">保存</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup name="ProblemEdit" lang="ts">
import { getProblemDetail, addProblem, updateProblem } from '@/api/oj/problem';
import type { ProblemForm } from '@/api/oj/problem/types';
import TestCaseEditor from './components/TestCaseEditor.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const route = useRoute();
const router = useRouter();

const problemFormRef = ref<ElFormInstance>();
const activeTab = ref('basic');
const title = ref('');

const initFormData: ProblemForm = {
  id: undefined,
  title: '',
  description: '',
  inputFormat: '',
  outputFormat: '',
  sampleInput: '',
  sampleOutput: '',
  hint: '',
  difficulty: 1,
  chapter: '',
  knowledgeTags: '',
  timeLimit: 1000,
  memoryLimit: 128,
  problemType: '2',
  remark: '',
  testCases: []
};

const form = ref<ProblemForm>({ ...initFormData });

const rules = reactive({
  title: [{ required: true, message: '题目标题不能为空', trigger: 'blur' }],
  difficulty: [{ required: true, message: '难度不能为空', trigger: 'change' }],
  description: [{ required: true, message: '题目描述不能为空', trigger: 'blur' }]
});

/** 获取题目详情 */
const getProblem = async (id: string | number) => {
  const res = await getProblemDetail(id);
  Object.assign(form.value, res.data);
  if (!form.value.testCases) {
    form.value.testCases = [];
  }
};

/** 提交表单 */
const submitForm = () => {
  problemFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (form.value.id) {
          await updateProblem(form.value);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await addProblem(form.value);
          proxy?.$modal.msgSuccess('新增成功');
        }
        handleBack();
      } catch (error) {
        console.error('保存失败：', error);
      }
    }
  });
};

/** 返回列表 */
const handleBack = () => {
  router.push('/oj/problem');
};

onMounted(() => {
  const problemId = route.params.id;
  if (problemId && problemId !== 'add') {
    title.value = '修改题目';
    getProblem(problemId as string);
  } else {
    title.value = '添加题目';
  }
});
</script>

<style scoped lang="scss">
:deep(.el-tabs__content) {
  padding: 20px 0;
}
</style>

