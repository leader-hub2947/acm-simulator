<template>
  <div class="p-2">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>{{ formTitle }}</span>
        </div>
      </template>

      <el-form ref="examFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="考试标题" prop="title">
              <el-input v-model="form.title" clearable maxlength="200" placeholder="请输入考试标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考试类型" prop="examType">
              <el-select v-model="form.examType" clearable placeholder="请选择考试类型" style="width: 100%">
                <el-option label="练习" value="1" />
                <el-option label="考试" value="2" />
                <el-option label="竞赛" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="form.startTime"
                clearable
                format="YYYY-MM-DD HH:mm:ss"
                placeholder="选择开始时间"
                style="width: 100%"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-date-picker
                v-model="form.endTime"
                clearable
                format="YYYY-MM-DD HH:mm:ss"
                placeholder="选择结束时间"
                style="width: 100%"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="考试时长" prop="duration">
              <el-input-number v-model="form.duration" :min="1" :max="1440" controls-position="right" placeholder="请输入考试时长" style="width: 100%" />
              <span class="ml-2">分钟</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总分" prop="totalScore">
              <el-input-number v-model="form.totalScore" :min="0" :max="10000" controls-position="right" placeholder="请输入总分" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="及格分数" prop="passScore">
              <el-input-number v-model="form.passScore" :min="0" :max="10000" controls-position="right" placeholder="请输入及格分数" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否公开" prop="isPublic">
              <el-radio-group v-model="form.isPublic">
                <el-radio label="1">是</el-radio>
                <el-radio label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="允许查看答案" prop="allowViewAnswer">
              <el-radio-group v-model="form.allowViewAnswer">
                <el-radio label="1">是</el-radio>
                <el-radio label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="考试说明" prop="description">
          <el-input v-model="form.description" :rows="4" maxlength="500" placeholder="请输入考试说明" show-word-limit type="textarea" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" :rows="3" maxlength="500" placeholder="请输入备注" show-word-limit type="textarea" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm">保存</el-button>
          <el-button @click="cancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script lang="ts" setup name="ExamCreate">
import { addExam, getExam, updateExam } from '@/api/oj/exam';
import type { ExamForm } from '@/api/oj/exam/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const examFormRef = ref<ElFormInstance>();
const formTitle = ref<string>('新增考试');

const form = ref<ExamForm>({
  title: '',
  examType: '2',
  duration: 120,
  totalScore: 100,
  passScore: 60,
  isPublic: '1',
  allowViewAnswer: '1'
});

const rules = reactive<FormRules>({
  title: [{ required: true, message: '考试标题不能为空', trigger: 'blur' }],
  examType: [{ required: true, message: '考试类型不能为空', trigger: 'change' }],
  startTime: [{ required: true, message: '开始时间不能为空', trigger: 'blur' }],
  endTime: [{ required: true, message: '结束时间不能为空', trigger: 'blur' }],
  duration: [{ required: true, message: '考试时长不能为空', trigger: 'blur' }],
  totalScore: [{ required: true, message: '总分不能为空', trigger: 'blur' }],
  passScore: [{ required: true, message: '及格分数不能为空', trigger: 'blur' }]
});

/** 取消按钮 */
const cancel = () => {
  router.push('/exam');
};

/** 提交按钮 */
const submitForm = () => {
  examFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateExam(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addExam(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      router.push('/exam');
    }
  });
};

/** 初始化 */
onMounted(async () => {
  const examId = route.params.id;
  if (examId) {
    formTitle.value = '编辑考试';
    const res = await getExam(examId as string);
    form.value = res.data;
  }
});
</script>

