<template>
  <div>
    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button
              type="primary"
              plain
              icon="Plus"
              @click="handleAdd"
            >
              新增
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="success"
              plain
              :disabled="single"
              icon="Edit"
              @click="handleUpdate"
            >
              修改
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="danger"
              plain
              :disabled="multiple"
              icon="Delete"
              @click="handleDelete"
            >
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="warning"
              plain
              icon="Upload"
              :disabled="multiple"
              @click="handleApplyToSystem"
            >
              申请入库
            </el-button>
          </el-col>
          <right-toolbar
            v-model:showSearch="showSearch"
            @queryTable="getList"
          ></right-toolbar>
        </el-row>
      </template>

      <el-table
        v-loading="loading"
        border
        :data="problemList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="题目ID" align="center" width="80">
          <template #default="scope">
            <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
              {{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column
          label="题目标题"
          align="center"
          :show-overflow-tooltip="true"
          width="200"
        >
          <template #default="scope">
            <el-link type="primary" @click="handlePractice(scope.row)" :underline="false">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="难度" align="center" prop="difficulty" width="100">
          <template #default="scope">
            <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
          </template>
        </el-table-column>
        <el-table-column label="知识点" align="center" width="150">
          <template #default="scope">
            <el-tag v-if="scope.row.knowledgeTags && scope.row.knowledgeTags.length > 0" size="small">
              {{ scope.row.knowledgeTags[0] }}
            </el-tag>
            <span v-if="scope.row.knowledgeTags && scope.row.knowledgeTags.length > 1" style="color: #909399; margin-left: 5px;">
              +{{ scope.row.knowledgeTags.length - 1 }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="通过率" align="center" width="100">
          <template #default="scope">
            {{ scope.row.acceptRate ? scope.row.acceptRate + '%' : '0%' }}
          </template>
        </el-table-column>
        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            {{ scope.row.submitCount || 0 }} / {{ scope.row.acceptCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.status === '0'" type="warning">待审核</el-tag>
            <el-tag v-else-if="scope.row.status === '1'" type="success">已通过</el-tag>
            <el-tag v-else-if="scope.row.status === '2'" type="info">未发起审核</el-tag>
            <el-tag v-else type="danger">未知状态</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="160" />

        <el-table-column
          label="操作"
          fixed="right"
          width="250"
          class-name="small-padding fixed-width"
        >
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button
                link
                type="primary"
                icon="View"
                @click="handleDetail(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="测试样例" placement="top">
              <el-button
                link
                type="success"
                icon="Document"
                @click="handleTestCase(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                link
                type="danger"
                icon="Delete"
                @click="handleDelete(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="申请入库" placement="top">
              <el-button
                link
                type="warning"
                icon="Upload"
                :disabled="scope.row.status !== '2'"
                @click="handleApplyToSystem(scope.row)"
              ></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <!-- 添加或修改题目对话框 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="900px"
      append-to-body
      @close="closeDialog"
    >
      <el-form ref="problemFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="题目标题" prop="title">
              <el-input v-model="form.title" placeholder="请输入题目标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="难度" prop="difficulty">
              <el-select v-model="form.difficulty" placeholder="请选择难度">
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
        <el-form-item label="知识点标签" prop="knowledgeTags">
          <div style="display: flex; gap: 10px; align-items: flex-start;">
            <el-select
              v-model="form.knowledgeTags"
              multiple
              filterable
              placeholder="请选择知识点标签"
              style="flex: 1"
            >
              <el-option
                v-for="tag in knowledgeTagOptions"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
            <el-button type="primary" icon="Setting" @click="openTagManageDialog">
              管理标签
            </el-button>
          </div>
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">
            可选择已有标签，点击"管理标签"按钮进行标签的新增和删除
          </div>
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="时间限制(ms)" prop="timeLimit">
              <el-input-number
                v-model="form.timeLimit"
                :min="100"
                :max="10000"
                :step="100"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="内存限制(MB)" prop="memoryLimit">
              <el-input-number v-model="form.memoryLimit" :min="16" :max="512" :step="16" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="题目描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入题目描述"
          />
        </el-form-item>
        <el-form-item label="输入格式" prop="inputFormat">
          <el-input
            v-model="form.inputFormat"
            type="textarea"
            :rows="3"
            placeholder="请输入输入格式说明"
          />
        </el-form-item>
        <el-form-item label="输出格式" prop="outputFormat">
          <el-input
            v-model="form.outputFormat"
            type="textarea"
            :rows="3"
            placeholder="请输入输出格式说明"
          />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="样例输入" prop="sampleInput">
              <el-input
                v-model="form.sampleInput"
                type="textarea"
                :rows="3"
                placeholder="请输入样例输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样例输出" prop="sampleOutput">
              <el-input
                v-model="form.sampleOutput"
                type="textarea"
                :rows="3"
                placeholder="请输入样例输出"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="提示信息" prop="hint">
          <el-input
            v-model="form.hint"
            type="textarea"
            :rows="2"
            placeholder="请输入提示信息"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 题目详情对话框 -->
    <el-dialog v-model="detailDialog.visible" title="题目详情" width="900px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="题目ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="题目标题">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="难度">
          <dict-tag :options="oj_problem_difficulty" :value="detailData.difficulty" />
        </el-descriptions-item>
        <el-descriptions-item label="知识点标签">
          <el-tag
            v-for="(tag, index) in detailData.knowledgeTags"
            :key="index"
            size="small"
            style="margin-right: 5px"
          >
            {{ tag }}
          </el-tag>
          <span v-if="!detailData.knowledgeTags || detailData.knowledgeTags.length === 0">暂无</span>
        </el-descriptions-item>
        <el-descriptions-item label="时间限制">
          {{ detailData.timeLimit }}ms
        </el-descriptions-item>
        <el-descriptions-item label="内存限制">
          {{ detailData.memoryLimit }}MB
        </el-descriptions-item>
        <el-descriptions-item label="提交次数">
          {{ detailData.submitCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="通过次数">
          {{ detailData.acceptCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="通过率" :span="2">
          {{ detailData.acceptRate ? detailData.acceptRate + '%' : '0%' }}
        </el-descriptions-item>
        <el-descriptions-item label="题目描述" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="输入格式" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.inputFormat }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="输出格式" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.outputFormat }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="样例输入">
          <div style="white-space: pre-wrap">{{ detailData.sampleInput }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="样例输出">
          <div style="white-space: pre-wrap">{{ detailData.sampleOutput }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="提示信息" :span="2">
          <div style="white-space: pre-wrap">{{ detailData.hint }}</div>
        </el-descriptions-item>
      </el-descriptions>
      
      <!-- 测试用例列表 -->
      <el-divider>测试用例</el-divider>
      <el-table :data="detailData.testCases" border style="width: 100%">
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="输入数据" prop="inputData" :show-overflow-tooltip="true" />
        <el-table-column label="输出数据" prop="outputData" :show-overflow-tooltip="true" />
        <el-table-column label="是否样例" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.isSample === '1'" type="success">是</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分值" prop="score" align="center" width="80" />
      </el-table>
    </el-dialog>

    <!-- 知识点标签管理对话框 -->
    <el-dialog
      v-model="tagManageDialog.visible"
      title="知识点标签管理"
      width="700px"
      append-to-body
    >
      <!-- 新增标签区域 -->
      <div style="margin-bottom: 20px;">
        <el-row :gutter="10">
          <el-col :span="16">
            <el-input
              v-model="newTagName"
              placeholder="请输入新标签名称"
              clearable
              @keyup.enter="handleAddTag"
            />
          </el-col>
          <el-col :span="8">
            <el-button type="primary" icon="Plus" @click="handleAddTag" style="width: 100%">
              新增标签
            </el-button>
          </el-col>
        </el-row>
      </div>

      <el-divider>现有标签列表</el-divider>

      <el-table
        v-loading="tagManageDialog.loading"
        :data="knowledgeTagList"
        border
        @selection-change="handleTagSelectionChange"
        max-height="400"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="标签名称" prop="tagName" :show-overflow-tooltip="true" />
        <el-table-column label="关联题目数" prop="problemCount" width="120" align="center">
          <template #default="scope">
            <el-tag type="info" size="small">{{ scope.row.problemCount || 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button
              link
              type="danger"
              icon="Delete"
              @click="handleDeleteSingleTag(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="danger"
            icon="Delete"
            :disabled="selectedTagIds.length === 0"
            @click="handleBatchDeleteTags"
          >
            批量删除 ({{ selectedTagIds.length }})
          </el-button>
          <el-button @click="tagManageDialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 测试样例管理对话框 -->
    <el-dialog
      v-model="testCaseDialog.visible"
      :title="`测试样例管理 - ${testCaseDialog.problemTitle}`"
      width="1000px"
      append-to-body
    >
      <el-button
        type="primary"
        icon="Plus"
        @click="handleAddTestCase"
        style="margin-bottom: 10px"
      >
        新增测试样例
      </el-button>
      
      <el-table :data="testCaseList" border>
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="输入数据" prop="inputData" :show-overflow-tooltip="true">
          <template #default="scope">
            <el-input
              v-if="scope.row.editing"
              v-model="scope.row.inputData"
              type="textarea"
              :rows="3"
              placeholder="请输入测试输入数据"
            />
            <div v-else style="white-space: pre-wrap">{{ scope.row.inputData }}</div>
          </template>
        </el-table-column>
        <el-table-column label="输出数据" prop="outputData" :show-overflow-tooltip="true">
          <template #default="scope">
            <el-input
              v-if="scope.row.editing"
              v-model="scope.row.outputData"
              type="textarea"
              :rows="3"
              placeholder="请输入测试输出数据"
            />
            <div v-else style="white-space: pre-wrap">{{ scope.row.outputData }}</div>
          </template>
        </el-table-column>
        <el-table-column label="是否样例" align="center" width="100">
          <template #default="scope">
            <el-switch
              v-if="scope.row.editing"
              v-model="scope.row.isSample"
              active-value="1"
              inactive-value="0"
            />
            <el-tag v-else-if="scope.row.isSample === '1'" type="success">是</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分值" prop="score" align="center" width="100">
          <template #default="scope">
            <el-input-number
              v-if="scope.row.editing"
              v-model="scope.row.score"
              :min="0"
              :max="100"
              controls-position="right"
              style="width: 100%"
            />
            <span v-else>{{ scope.row.score || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" prop="sortOrder" align="center" width="80">
          <template #default="scope">
            <el-input-number
              v-if="scope.row.editing"
              v-model="scope.row.sortOrder"
              :min="0"
              controls-position="right"
              style="width: 100%"
            />
            <span v-else>{{ scope.row.sortOrder || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="scope">
            <template v-if="scope.row.editing">
              <el-button link type="primary" @click="saveTestCase(scope.row)">保存</el-button>
              <el-button link type="info" @click="cancelEditTestCase(scope.row)">取消</el-button>
            </template>
            <template v-else>
              <el-button link type="primary" @click="editTestCase(scope.row)">编辑</el-button>
              <el-button link type="danger" @click="deleteTestCase(scope.row)">删除</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="testCaseDialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { listProblem, getProblemDetail, addProblem, updateProblem, delProblem, auditProblem, applyToSystem } from '@/api/oj/problem';
import type { ProblemVO, ProblemForm, ProblemQuery } from '@/api/oj/problem/types';
import { listByProblemId, addTestCase, updateTestCase, delTestCase } from '@/api/oj/testCase';
import type { TestCaseVO, TestCaseForm } from '@/api/oj/testCase/types';
import { getAllKnowledgeTags, addKnowledgeTag, delKnowledgeTag } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { useRouter } from 'vue-router';

// 接收父组件传递的搜索参数
const props = defineProps<{
  searchParams: {
    title?: string;
    difficulty?: string;
  };
}>();

const emit = defineEmits<{
  (e: 'update:showSearch', value: boolean): void;
}>();

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 监听 showSearch 变化，通知父组件
watch(showSearch, (val) => {
  emit('update:showSearch', val);
});

// 知识点标签列表
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() => 
  knowledgeTagList.value.map(tag => tag.tagName)
);

// 标签管理对话框
const tagManageDialog = reactive({
  visible: false,
  loading: false
});
const newTagName = ref('');
const selectedTagIds = ref<number[]>([]);

const problemFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailDialog = reactive<DialogOption>({
  visible: false
});

const testCaseDialog = reactive<{
  visible: boolean;
  problemId: number | undefined;
  problemTitle: string;
}>({
  visible: false,
  problemId: undefined,
  problemTitle: ''
});

const testCaseList = ref<any[]>([]);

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
  knowledgeTags: [],
  timeLimit: 1000,
  memoryLimit: 128,
  problemType: '2', // 个人题库
  status: '2', // 默认状态为2（已拒绝/未发起审核）
  remark: ''
};

const data = reactive<PageData<ProblemForm, ProblemQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: undefined,
    difficulty: undefined,
    problemType: '2', // 只查询个人题库
    status: '2', // 只查询已拒绝/未发起审核的题目
    label: true // 标识为教师，返回该教师的个人题库列表
  },
  rules: {
    title: [{ required: true, message: '题目标题不能为空', trigger: 'blur' }],
    difficulty: [{ required: true, message: '难度不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const detailData = ref<ProblemVO>({} as ProblemVO);

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  // 合并父组件传递的搜索参数
  const params = {
    ...queryParams.value,
    title: props.searchParams.title,
    difficulty: props.searchParams.difficulty
  };
  const res = await listProblem(params);
  problemList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  problemFormRef.value?.resetFields();
};


/** 多选框选中数据 */
const handleSelectionChange = (selection: ProblemVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加题目';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ProblemVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getProblemDetail(_id);
  Object.assign(form.value, res.data);
  
  // 确保 knowledgeTags 是数组
  if (!Array.isArray(form.value.knowledgeTags)) {
    form.value.knowledgeTags = [];
  }
  
  dialog.visible = true;
  dialog.title = '修改题目';
};

/** 查看详情 */
const handleDetail = async (row: ProblemVO) => {
  const res = await getProblemDetail(row.id);
  detailData.value = res.data;
  detailDialog.visible = true;
};

/** 提交按钮 */
const submitForm = () => {
  problemFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateProblem(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addProblem(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ProblemVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除题目编号为"' + _ids + '"的数据项？');
  await delProblem(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 申请入系统题库 */
const handleApplyToSystem = async (row?: ProblemVO) => {
  const _ids = Array.isArray(row) ? row.map((item: any) => item.id) : (row?.id ? [row.id] : ids.value);
  
  if (_ids.length === 0) {
    proxy?.$modal.msgWarning('请选择要申请入库的题目');
    return;
  }

  // 检查选中的题目状态，只有状态为2（已拒绝/未发起审核）的题目才能申请
  const selectedProblems = problemList.value.filter(problem => _ids.includes(problem.id));
  const invalidProblems = selectedProblems.filter(problem => problem.status !== '2');
  
  if (invalidProblems.length > 0) {
    proxy?.$modal.msgWarning('只有状态为"未发起审核"的题目才能申请入库');
    return;
  }
  
  await proxy?.$modal.confirm(`是否确认将选中的 ${_ids.length} 道题目申请加入系统题库？申请后状态将变更为"待审核"。`);
  
  try {
    // 调用专门的申请入库API
    await applyToSystem(_ids);
    proxy?.$modal.msgSuccess('申请成功，状态已更新为待审核');
    await getList();
  } catch (error) {
    console.error('申请失败', error);
    proxy?.$modal.msgError('申请失败，请重试');
  }
};

const closeDialog = () => {
  dialog.visible = false;
  reset();
};

/** 打开测试样例管理 */
const handleTestCase = async (row: ProblemVO) => {
  testCaseDialog.problemId = row.id;
  testCaseDialog.problemTitle = row.title;
  await loadTestCases();
  testCaseDialog.visible = true;
};

/** 加载测试样例列表 */
const loadTestCases = async () => {
  if (!testCaseDialog.problemId) return;
  const res = await listByProblemId(testCaseDialog.problemId);
  testCaseList.value = res.data.map((item: any) => ({
    ...item,
    editing: false,
    _original: { ...item }
  }));
};

/** 新增测试样例 */
const handleAddTestCase = () => {
  const maxSortOrder = testCaseList.value.length > 0
    ? Math.max(...testCaseList.value.map(item => item.sortOrder || 0))
    : 0;
  
  testCaseList.value.push({
    id: undefined,
    problemId: testCaseDialog.problemId,
    inputData: '',
    outputData: '',
    isSample: '0',
    score: 10,
    sortOrder: maxSortOrder + 1,
    editing: true,
    _original: null
  });
};

/** 编辑测试样例 */
const editTestCase = (row: any) => {
  row._original = { ...row };
  row.editing = true;
};

/** 取消编辑 */
const cancelEditTestCase = (row: any) => {
  if (row.id) {
    // 已存在的记录，恢复原始数据
    Object.assign(row, row._original);
    row.editing = false;
  } else {
    // 新增的记录，直接删除
    const index = testCaseList.value.indexOf(row);
    if (index > -1) {
      testCaseList.value.splice(index, 1);
    }
  }
};

/** 保存测试样例 */
const saveTestCase = async (row: any) => {
  if (!row.inputData || !row.outputData) {
    proxy?.$modal.msgWarning('输入数据和输出数据不能为空');
    return;
  }

  const data: TestCaseForm = {
    id: row.id,
    problemId: testCaseDialog.problemId,
    inputData: row.inputData,
    outputData: row.outputData,
    isSample: row.isSample,
    score: row.score,
    sortOrder: row.sortOrder
  };

  try {
    if (row.id) {
      await updateTestCase(data);
      proxy?.$modal.msgSuccess('修改成功');
    } else {
      const res = await addTestCase(data);
      proxy?.$modal.msgSuccess('新增成功');
      row.id = res.data;
    }
    row.editing = false;
    await loadTestCases();
  } catch (error) {
    console.error('保存失败', error);
  }
};

/** 删除测试样例 */
const deleteTestCase = async (row: any) => {
  await proxy?.$modal.confirm('是否确认删除该测试样例？');
  try {
    await delTestCase([row.id]);
    proxy?.$modal.msgSuccess('删除成功');
    await loadTestCases();
  } catch (error) {
    console.error('删除失败', error);
  }
};

/** 跳转到练习页面 */
const handlePractice = (row: ProblemVO) => {
  router.push({
    path: `/oj/practice/${row.id}`
  });
};

/** 加载知识点标签列表 */
const loadKnowledgeTags = async () => {
  try {
    const res = await getAllKnowledgeTags();
    knowledgeTagList.value = res.data || [];
  } catch (error) {
    console.error('加载知识点标签失败', error);
  }
};

/** 打开标签管理对话框 */
const openTagManageDialog = () => {
  tagManageDialog.visible = true;
  selectedTagIds.value = [];
  loadKnowledgeTags();
};

/** 新增标签 */
const handleAddTag = async () => {
  if (!newTagName.value || !newTagName.value.trim()) {
    proxy?.$modal.msgWarning('请输入标签名称');
    return;
  }

  const tagName = newTagName.value.trim();

  // 检查是否已存在
  if (knowledgeTagList.value.some(tag => tag.tagName === tagName)) {
    proxy?.$modal.msgWarning('该标签已存在');
    return;
  }

  try {
    tagManageDialog.loading = true;
    await addKnowledgeTag({
      tagName: tagName,
      status: '0'
    });
    proxy?.$modal.msgSuccess('新增标签成功');
    newTagName.value = '';
    await loadKnowledgeTags();
  } catch (error) {
    console.error('新增标签失败', error);
    proxy?.$modal.msgError('新增标签失败');
  } finally {
    tagManageDialog.loading = false;
  }
};

/** 删除单个标签 */
const handleDeleteSingleTag = async (row: KnowledgeTagVO) => {
  if (row.problemCount && row.problemCount > 0) {
    await proxy?.$modal.confirm(
      `该标签已关联 ${row.problemCount} 道题目，删除后将解除关联，是否确认删除？`
    );
  } else {
    await proxy?.$modal.confirm(`是否确认删除标签"${row.tagName}"？`);
  }

  try {
    tagManageDialog.loading = true;
    await delKnowledgeTag([row.id]);
    proxy?.$modal.msgSuccess('删除成功');
    await loadKnowledgeTags();
  } catch (error) {
    console.error('删除失败', error);
    proxy?.$modal.msgError('删除失败');
  } finally {
    tagManageDialog.loading = false;
  }
};

/** 批量删除标签 */
const handleBatchDeleteTags = async () => {
  if (selectedTagIds.value.length === 0) {
    proxy?.$modal.msgWarning('请选择要删除的标签');
    return;
  }

  // 检查是否有关联题目
  const selectedTags = knowledgeTagList.value.filter(tag => 
    selectedTagIds.value.includes(tag.id)
  );
  const totalProblems = selectedTags.reduce((sum, tag) => sum + (tag.problemCount || 0), 0);

  let confirmMsg = `是否确认删除选中的 ${selectedTagIds.value.length} 个标签？`;
  if (totalProblems > 0) {
    confirmMsg += `\n这些标签共关联 ${totalProblems} 道题目，删除后将解除关联。`;
  }

  await proxy?.$modal.confirm(confirmMsg);

  try {
    tagManageDialog.loading = true;
    await delKnowledgeTag(selectedTagIds.value);
    proxy?.$modal.msgSuccess('批量删除成功');
    selectedTagIds.value = [];
    await loadKnowledgeTags();
  } catch (error) {
    console.error('批量删除失败', error);
    proxy?.$modal.msgError('批量删除失败');
  } finally {
    tagManageDialog.loading = false;
  }
};

/** 标签选择变化 */
const handleTagSelectionChange = (selection: KnowledgeTagVO[]) => {
  selectedTagIds.value = selection.map(item => item.id);
};

onMounted(() => {
  getList();
  loadKnowledgeTags();
});
</script>

