<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :inline="true" :model="queryParams" label-width="68px">
            <el-form-item label="标题" prop="title">
              <el-input v-model="queryParams.title" clearable placeholder="请输入帖子标题" style="width: 240px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="是否置顶" prop="isTop">
              <el-select v-model="queryParams.isTop" clearable placeholder="请选择" style="width: 240px">
                <el-option label="是" value="1" />
                <el-option label="否" value="0" />
              </el-select>
            </el-form-item>
            <el-form-item label="是否精华" prop="isEssence">
              <el-select v-model="queryParams.isEssence" clearable placeholder="请选择" style="width: 240px">
                <el-option label="是" value="1" />
                <el-option label="否" value="0" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button v-hasPermi="['forum:post:add']" icon="Plus" plain type="primary" @click="handleAdd">发帖</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['forum:post:remove']" :disabled="multiple" icon="Delete" plain type="danger" @click="handleDelete()">删除</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="postList" @selection-change="handleSelectionChange">
        <el-table-column align="center" type="selection" width="55" />
        <el-table-column align="center" label="帖子标题" prop="title" show-overflow-tooltip>
          <template #default="scope">
            <el-link type="primary" @click="handleDetail(scope.row)">
              <el-tag v-if="scope.row.isTop === '1'" class="mr-2" effect="dark" size="small" type="danger">置顶</el-tag>
              <el-tag v-if="scope.row.isEssence === '1'" class="mr-2" effect="dark" size="small" type="warning">精华</el-tag>
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column align="center" label="发帖人" prop="nickName" width="120" />
        <el-table-column align="center" label="浏览" prop="viewCount" width="80" />
        <el-table-column align="center" label="点赞" prop="likeCount" width="80" />
        <el-table-column align="center" label="回复" prop="replyCount" width="80" />
        <el-table-column align="center" label="发帖时间" prop="createTime" width="180" />
        <el-table-column align="center" class-name="small-padding fixed-width" label="操作" width="250">
          <template #default="scope">
            <el-tooltip content="置顶" placement="top" v-if="scope.row.isTop === '0'">
              <el-button v-hasPermi="['forum:post:top']" circle icon="Top" plain type="warning" @click="handleTop(scope.row)" />
            </el-tooltip>
            <el-tooltip content="取消置顶" placement="top" v-else>
              <el-button v-hasPermi="['forum:post:top']" circle icon="Bottom" plain type="info" @click="handleTop(scope.row)" />
            </el-tooltip>

            <el-tooltip content="精华" placement="top" v-if="scope.row.isEssence === '0'">
              <el-button v-hasPermi="['forum:post:essence']" circle icon="Star" plain type="warning" @click="handleEssence(scope.row)" />
            </el-tooltip>
            <el-tooltip content="取消精华" placement="top" v-else>
              <el-button v-hasPermi="['forum:post:essence']" circle icon="StarFilled" plain type="info" @click="handleEssence(scope.row)" />
            </el-tooltip>

            <el-tooltip content="编辑" placement="top">
              <el-button v-hasPermi="['forum:post:edit']" circle icon="Edit" plain type="primary" @click="handleUpdate(scope.row)" />
            </el-tooltip>

            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['forum:post:remove']" circle icon="Delete" plain type="danger" @click="handleDelete(scope.row)" />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <!-- 发帖/编辑对话框 -->
    <el-dialog v-model="open" :title="title" append-to-body width="800px" @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="帖子标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入帖子标题" />
        </el-form-item>
        <el-form-item label="帖子内容" prop="content">
          <editor v-model="form.content" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="多个标签用逗号分隔" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup name="ForumPost">
import { ref, reactive, getCurrentInstance } from 'vue';
import { useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import type { ElFormInstance, FormRules } from 'element-plus';
import { listForumPost, getForumPost, delForumPost, addForumPost, updateForumPost, setPostTop, setPostEssence } from '@/api/forum/post';
import type { ForumPostVO, ForumPostQuery, ForumPostForm } from '@/api/forum/types';

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const postList = ref<ForumPostVO[]>([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref('');

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const queryParams = ref<ForumPostQuery>({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  isTop: undefined,
  isEssence: undefined,
  status: undefined
});

const form = ref<ForumPostForm>({
  title: '',
  content: '',
  tags: ''
});

const rules = reactive<FormRules>({
  title: [{ required: true, message: '帖子标题不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '帖子内容不能为空', trigger: 'blur' }]
});

/** 查询论坛帖子列表 */
const getList = async () => {
  loading.value = true;
  const res = await listForumPost(queryParams.value);
  postList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  open.value = false;
  reset();
};

/** 表单重置 */
const reset = () => {
  form.value = {
    title: '',
    content: '',
    tags: ''
  };
  formRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: ForumPostVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  open.value = true;
  title.value = '发布帖子';
};

/** 查看详情 */
const handleDetail = (row: ForumPostVO) => {
  router.push({ path: '/forum/post-detail', query: { id: row.id } });
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ForumPostVO) => {
  reset();
  const postId = row?.id || ids.value[0];
  const res = await getForumPost(postId);
  Object.assign(form.value, res.data);
  open.value = true;
  title.value = '修改帖子';
};

/** 提交按钮 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateForumPost(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addForumPost(form.value);
        proxy?.$modal.msgSuccess('发布成功');
      }
      open.value = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ForumPostVO) => {
  const postIds = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除帖子编号为"' + postIds + '"的数据项？');
  await delForumPost(postIds);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/** 置顶操作 */
const handleTop = async (row: ForumPostVO) => {
  const isTop = row.isTop === '1' ? '0' : '1';
  await setPostTop(row.id, isTop);
  proxy?.$modal.msgSuccess(isTop === '1' ? '置顶成功' : '取消置顶成功');
  await getList();
};

/** 精华操作 */
const handleEssence = async (row: ForumPostVO) => {
  const isEssence = row.isEssence === '1' ? '0' : '1';
  await setPostEssence(row.id, isEssence);
  proxy?.$modal.msgSuccess(isEssence === '1' ? '设置精华成功' : '取消精华成功');
  await getList();
};

onMounted(() => {
  getList();
});
</script>

