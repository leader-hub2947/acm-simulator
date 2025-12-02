<template>
  <div>
    <el-card shadow="hover" class="personal-problem-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <div class="header-title">
              <el-icon class="title-icon"><Folder /></el-icon>
              <span class="title-text">个人题库管理</span>
              <el-tag type="info" size="small" class="count-tag">
                共 {{ total }} 道题目
              </el-tag>
            </div>
            <p class="header-desc">管理您创建的题目，支持批量操作和快速编辑</p>
          </div>
          <div class="header-actions">
            <el-tooltip content="刷新数据" placement="top">
              <el-button type="text" icon="Refresh" @click="getList" class="action-btn" />
            </el-tooltip>
            <el-tooltip content="切换视图" placement="top">
              <el-button 
                type="text" 
                :icon="viewMode === 'table' ? 'Grid' : 'List'" 
                @click="toggleViewMode" 
                class="action-btn" 
              />
            </el-tooltip>
          </div>
        </div>
        
        <div class="toolbar-section">
          <div class="action-buttons">
            <el-button
              type="primary"
              icon="Plus"
              @click="handleAdd"
              class="primary-btn"
            >
              <span>新增题目</span>
            </el-button>
            <el-button
              type="success"
              :disabled="single"
              icon="Edit"
              @click="handleUpdate"
              class="success-btn"
            >
              <span>编辑题目</span>
            </el-button>
            <el-button
              type="danger"
              :disabled="multiple"
              icon="Delete"
              @click="handleDelete"
              class="danger-btn"
            >
              <span>删除题目</span>
            </el-button>
            <el-button
              type="warning"
              :disabled="multiple"
              icon="Upload"
              @click="handleApplyToSystem"
              class="warning-btn"
            >
              <span>申请入库</span>
            </el-button>
          </div>
          
          <div class="filter-section">
            <el-select 
              v-model="filterStatus" 
              placeholder="筛选状态" 
              clearable 
              size="small"
              @change="handleFilterChange"
              class="filter-select"
            >
              <el-option label="全部状态" value="" />
              <el-option label="未发起审核" value="2" />
              <el-option label="待审核" value="0" />
              <el-option label="已通过" value="1" />
            </el-select>
            
            <el-select 
              v-model="sortBy" 
              placeholder="排序方式" 
              size="small"
              @change="handleSortChange"
              class="sort-select"
            >
              <el-option label="创建时间" value="createTime" />
              <el-option label="更新时间" value="updateTime" />
              <el-option label="题目难度" value="difficulty" />
              <el-option label="通过率" value="acceptRate" />
            </el-select>
            
            <el-button-group class="view-toggle">
              <el-button 
                :type="viewMode === 'table' ? 'primary' : ''" 
                icon="List" 
                @click="viewMode = 'table'"
                size="small"
              />
              <el-button 
                :type="viewMode === 'grid' ? 'primary' : ''" 
                icon="Grid" 
                @click="viewMode = 'grid'"
                size="small"
              />
            </el-button-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'" class="table-view">
        <el-table
          v-loading="loading"
          :data="problemList"
          @selection-change="handleSelectionChange"
          class="enhanced-table"
          :row-class-name="getRowClassName"
          @row-click="handleRowClick"
        >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="题号" align="center" width="100">
          <template #default="scope">
            <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false">
              #{{ scope.row.id }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="题目标题" :show-overflow-tooltip="true" min-width="250">
          <template #default="scope">
            <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="难度" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
          </template>
        </el-table-column>
        <el-table-column label="知识点" align="center" width="200">
          <template #default="scope">
            <el-space wrap>
              <el-tag
                v-for="(tag, index) in scope.row.knowledgeTags"
                :key="index"
                size="small"
                type="info"
              >
                {{ tag }}
              </el-tag>
              <span v-if="!scope.row.knowledgeTags || scope.row.knowledgeTags.length === 0" style="color: #909399;">
                暂无
              </span>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="通过率" align="center" width="120">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.acceptRate || 0"
              :color="getProgressColor(scope.row.acceptRate || 0)"
              :stroke-width="8"
              :show-text="true"
              :format="() => `${scope.row.acceptRate || 0}%`"
            />
          </template>
        </el-table-column>
        <el-table-column label="提交/通过" align="center" width="120">
          <template #default="scope">
            <span style="color: #909399;">{{ scope.row.submitCount || 0 }}</span>
            /
            <span style="color: #67c23a; font-weight: bold;">{{ scope.row.acceptCount || 0 }}</span>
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
          class-name="small-padding fixed-width operation-column"
        >
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button
                link
                type="primary"
                icon="View"
                @click.stop="handleDetail(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button
                link
                type="primary"
                icon="Edit"
                @click.stop="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="测试样例" placement="top">
              <el-button
                link
                type="success"
                icon="Document"
                @click.stop="handleTestCase(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                link
                type="danger"
                icon="Delete"
                @click.stop="handleDelete(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="申请入库" placement="top">
              <el-button
                link
                type="warning"
                icon="Upload"
                :disabled="scope.row.status !== '2'"
                @click.stop="handleApplyToSystem(scope.row)"
              ></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
        </el-table>
      </div>

      <!-- 网格视图 -->
      <div v-else class="grid-view">
        <div v-loading="loading" class="problem-grid">
          <div 
            v-for="problem in problemList" 
            :key="problem.id" 
            class="problem-card-item"
            @click="handleCardClick(problem)"
          >
            <div class="card-header">
              <div class="problem-id">#{{ problem.id }}</div>
              <div class="problem-status">
                <el-tag v-if="problem.status === '0'" type="warning" size="small">待审核</el-tag>
                <el-tag v-else-if="problem.status === '1'" type="success" size="small">已通过</el-tag>
                <el-tag v-else type="info" size="small">未发起审核</el-tag>
              </div>
            </div>
            
            <div class="card-content">
              <h3 class="problem-title" :title="problem.title">{{ problem.title }}</h3>
              
              <div class="problem-meta">
                <div class="meta-item">
                  <el-icon><Trophy /></el-icon>
                  <dict-tag :options="oj_problem_difficulty" :value="problem.difficulty" />
                </div>
                
                <div class="meta-item" v-if="problem.knowledgeTags && problem.knowledgeTags.length > 0">
                  <el-icon><Collection /></el-icon>
                  <el-tag size="small" class="knowledge-tag">
                    {{ problem.knowledgeTags[0] }}
                  </el-tag>
                  <span v-if="problem.knowledgeTags.length > 1" class="more-tags">
                    +{{ problem.knowledgeTags.length - 1 }}
                  </span>
                </div>
              </div>
              
              <div class="problem-stats">
                <div class="stat-item">
                  <span class="stat-label">通过率</span>
                  <div class="progress-wrapper">
                    <el-progress 
                      :percentage="problem.acceptRate || 0" 
                      :stroke-width="6"
                      :show-text="false"
                      :color="getProgressColor(problem.acceptRate)"
                    />
                    <span class="progress-text">{{ problem.acceptRate || 0 }}%</span>
                  </div>
                </div>
                
                <div class="stat-item">
                  <span class="stat-label">提交/通过</span>
                  <span class="stat-value">
                    {{ problem.submitCount || 0 }} / {{ problem.acceptCount || 0 }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="card-actions">
              <el-button-group>
                <el-tooltip content="查看详情" placement="top">
                  <el-button size="small" icon="View" @click.stop="handleDetail(problem)" />
                </el-tooltip>
                <el-tooltip content="编辑题目" placement="top">
                  <el-button size="small" icon="Edit" @click.stop="handleUpdate(problem)" />
                </el-tooltip>
                <el-tooltip content="测试样例" placement="top">
                  <el-button size="small" icon="Document" @click.stop="handleTestCase(problem)" />
                </el-tooltip>
                <el-tooltip content="删除题目" placement="top">
                  <el-button size="small" icon="Delete" type="danger" @click.stop="handleDelete(problem)" />
                </el-tooltip>
              </el-button-group>
              
              <el-button 
                v-if="problem.status === '2'"
                size="small" 
                type="warning" 
                @click.stop="handleApplyToSystem(problem)"
                class="apply-btn"
              >
                申请入库
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="!loading && problemList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><DocumentAdd /></el-icon>
          <p class="empty-text">暂无题目数据</p>
          <el-button type="primary" icon="Plus" @click="handleAdd">创建第一道题目</el-button>
        </div>
      </div>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
        class="pagination-wrapper"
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
      <el-table :data="detailData.testCases" border :style="{ width: '100%' }">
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
import { ref, reactive, computed, watch, onMounted, getCurrentInstance, toRefs, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import type { ComponentInternalInstance } from 'vue';
import type { ElFormInstance } from 'element-plus';
import { listProblem, getProblemDetail, addProblem, updateProblem, delProblem, auditProblem, applyToSystem } from '@/api/oj/problem';
import type { ProblemVO, ProblemForm, ProblemQuery } from '@/api/oj/problem/types';
import { listByProblemId, addTestCase, updateTestCase, delTestCase } from '@/api/oj/testCase';
import type { TestCaseVO, TestCaseForm } from '@/api/oj/testCase/types';
import { getAllKnowledgeTags, addKnowledgeTag, delKnowledgeTag } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { Folder, Trophy, Collection, DocumentAdd, Grid, List } from '@element-plus/icons-vue';

// 类型定义
interface DialogOption {
  visible: boolean;
  title?: string;
}

interface PageData<T, Q> {
  form: T;
  queryParams: Q;
  rules: any;
}

// 接收父组件传递的搜索参数
const props = defineProps<{
  searchParams: {
    title?: string;
    difficulty?: string;
  };
}>();

const emit = defineEmits<{
  (e: 'update:showSearch', value: boolean): void;
  (e: 'update:count', value: number): void;
}>();

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

// 安全地获取字典数据
const oj_problem_difficulty = computed(() => {
  return proxy?.useDict('oj_problem_difficulty')?.oj_problem_difficulty || [];
});

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 新增状态
const viewMode = ref<'table' | 'grid'>('table');
const filterStatus = ref('');
const sortBy = ref('createTime');

// 监听 showSearch 变化，通知父组件
watch(showSearch, (val) => {
  emit('update:showSearch', val);
});

// 知识点标签列表
const knowledgeTagList = ref<KnowledgeTagVO[]>([]);
const knowledgeTagOptions = computed(() => 
  knowledgeTagList.value?.map(tag => tag?.tagName).filter(Boolean) || []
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
  try {
    // 合并父组件传递的搜索参数
    const params = {
      ...queryParams.value,
      title: props.searchParams.title,
      difficulty: props.searchParams.difficulty ? parseInt(props.searchParams.difficulty) : undefined,
      status: filterStatus.value || undefined,
      orderByColumn: sortBy.value,
      isAsc: 'desc'
    };
    const res = await listProblem(params);
    problemList.value = res.rows;
    total.value = res.total;
    
    // 通知父组件更新计数
    emit('update:count', total.value);
  } catch (error) {
    console.error('获取题目列表失败', error);
    proxy?.$modal.msgError('获取题目列表失败');
  } finally {
    loading.value = false;
  }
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
const handleUpdate = async (row?: ProblemVO | MouseEvent) => {
  let selectedRow: ProblemVO | undefined;
  if (row instanceof MouseEvent || !row) {
    selectedRow = undefined;
  } else {
    selectedRow = row as ProblemVO;
  }
  reset();
  const _id = selectedRow?.id || ids.value[0];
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
const handleDelete = async (row?: ProblemVO | MouseEvent) => {
  let selectedRow: ProblemVO | undefined;
  if (row instanceof MouseEvent || !row) {
    selectedRow = undefined;
  } else {
    selectedRow = row as ProblemVO;
  }
  const _ids = selectedRow?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除题目编号为"' + _ids + '"的数据项？');
  await delProblem(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 申请入系统题库 */
const handleApplyToSystem = async (row?: ProblemVO | MouseEvent) => {
  let selectedRow: ProblemVO | undefined;
  if (row instanceof MouseEvent || !row) {
    selectedRow = undefined;
  } else {
    selectedRow = row as ProblemVO;
  }
  const _ids = Array.isArray(selectedRow) ? selectedRow.map((item: any) => item.id) : (selectedRow?.id ? [selectedRow.id] : ids.value);
  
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

/** 切换视图模式 */
const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'table' ? 'grid' : 'table';
  proxy?.$modal.msgSuccess(`已切换到${viewMode.value === 'table' ? '表格' : '网格'}视图`);
};

/** 筛选状态变化 */
const handleFilterChange = () => {
  getList();
};

/** 排序方式变化 */
const handleSortChange = () => {
  getList();
};

/** 表格行点击 */
const handleRowClick = (row: ProblemVO, column: any, event: Event) => {
  // 检查点击的是否是操作列，如果是则不执行跳转
  const target = event.target as HTMLElement;
  if (target.closest('.operation-column') || target.closest('.el-button') || target.closest('.el-tooltip')) {
    return;
  }
  handlePractice(row);
};

/** 卡片点击 */
const handleCardClick = (problem: ProblemVO) => {
  handlePractice(problem);
};

/** 获取表格行类名 */
const getRowClassName = ({ row }: { row: ProblemVO }) => {
  if (row.status === '0') return 'warning-row';
  if (row.status === '1') return 'success-row';
  return 'info-row';
};

/** 获取进度条颜色 */
const getProgressColor = (rate: number) => {
  if (rate >= 70) return '#67c23a';
  if (rate >= 40) return '#e6a23c';
  return '#f56c6c';
};

onMounted(() => {
  getList();
  loadKnowledgeTags();
});
</script>

<style scoped lang="scss">
@use '@/assets/styles/teacher-problem.scss';

// ========== 个人题库卡片样式 ==========
.personal-problem-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  
  :deep(.el-card__header) {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 0;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px 24px 16px;
      
      .header-left {
        flex: 1;
        
        .header-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          
          .title-icon {
            font-size: 24px;
            color: rgba(255, 255, 255, 0.9);
          }
          
          .title-text {
            font-size: 20px;
            font-weight: 700;
            color: white;
          }
          
          .count-tag {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
          }
        }
        
        .header-desc {
          margin: 0;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.8);
        }
      }
      
      .header-actions {
        display: flex;
        gap: 8px;
        
        .action-btn {
          color: rgba(255, 255, 255, 0.8);
          transition: all 0.3s ease;
          
          &:hover {
            color: white;
            transform: scale(1.1);
          }
        }
      }
    }
    
    .toolbar-section {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      padding: 16px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      
      .action-buttons {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        
        .el-button {
          border-radius: 8px;
          font-weight: 500;
          border: 1px solid rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
          
          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          }
          
          &.primary-btn {
            background: rgba(64, 158, 255, 0.8);
            color: white;
            
            &:hover {
              background: rgba(64, 158, 255, 1);
            }
          }
          
          &.success-btn {
            background: rgba(103, 194, 58, 0.8);
            color: white;
            
            &:hover {
              background: rgba(103, 194, 58, 1);
            }
          }
          
          &.danger-btn {
            background: rgba(245, 108, 108, 0.8);
            color: white;
            
            &:hover {
              background: rgba(245, 108, 108, 1);
            }
          }
          
          &.warning-btn {
            background: rgba(230, 162, 60, 0.8);
            color: white;
            
            &:hover {
              background: rgba(230, 162, 60, 1);
            }
          }
        }
      }
      
      .filter-section {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .filter-select,
        .sort-select {
          min-width: 120px;
          
          :deep(.el-input__wrapper) {
            background: rgba(255, 255, 255, 0.9);
            border-radius: 6px;
          }
        }
        
        .view-toggle {
          .el-button {
            border: 1px solid rgba(255, 255, 255, 0.3);
            background: rgba(255, 255, 255, 0.1);
            color: white;
            
            &.el-button--primary {
              background: rgba(64, 158, 255, 0.8);
            }
          }
        }
      }
    }
  }
}

// ========== 表格视图样式 ==========
.table-view {
  .enhanced-table {
    border-radius: 8px;
    overflow: hidden;
    
    :deep(.warning-row) {
      background-color: rgba(230, 162, 60, 0.05);
      
      &:hover td {
        background-color: rgba(230, 162, 60, 0.1) !important;
        
        &.operation-column {
          background-color: rgba(230, 162, 60, 0.05) !important;
        }
      }
      
      .operation-column {
        background-color: rgba(230, 162, 60, 0.05) !important;
      }
    }
    
    :deep(.success-row) {
      background-color: rgba(103, 194, 58, 0.05);
      
      &:hover td {
        background-color: rgba(103, 194, 58, 0.1) !important;
        
        &.operation-column {
          background-color: rgba(103, 194, 58, 0.05) !important;
        }
      }
      
      .operation-column {
        background-color: rgba(103, 194, 58, 0.05) !important;
      }
    }
    
    :deep(.info-row) {
      background-color: rgba(64, 158, 255, 0.05);
      
      &:hover td {
        background-color: rgba(64, 158, 255, 0.1) !important;
        
        &.operation-column {
          background-color: rgba(64, 158, 255, 0.05) !important;
        }
      }
      
      .operation-column {
        background-color: rgba(64, 158, 255, 0.05) !important;
      }
    }
    
    :deep(.el-table__row) {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: scale(1.01);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        
        td {
          &.operation-column {
            background-color: var(--el-table-bg-color) !important;
          }
        }
      }
    }
    
    // 操作列样式 - 防止误触行点击
    :deep(.operation-column) {
      position: relative;
      background-color: var(--el-table-bg-color) !important;
      
      &:hover {
        cursor: default !important;
        background-color: var(--el-table-bg-color) !important;
      }
    }
  }
}

// ========== 网格视图样式 ==========
.grid-view {
  .problem-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 20px;
    padding: 20px 0;
    
    .problem-card-item {
      background: white;
      border-radius: 12px;
      border: 2px solid var(--el-border-color-lighter);
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, var(--el-color-primary), var(--el-color-success));
        transform: scaleX(0);
        transition: transform 0.3s ease;
      }
      
      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        border-color: var(--el-color-primary);
        
        &::before {
          transform: scaleX(1);
        }
      }
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        
        .problem-id {
          font-size: 14px;
          font-weight: 600;
          color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
          padding: 4px 12px;
          border-radius: 12px;
        }
        
        .problem-status {
          .el-tag {
            border-radius: 12px;
            font-weight: 500;
          }
        }
      }
      
      .card-content {
        margin-bottom: 16px;
        
        .problem-title {
          margin: 0 0 12px 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .problem-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
          
          .meta-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            
            .el-icon {
              color: var(--el-text-color-secondary);
            }
            
            .knowledge-tag {
              background: var(--el-fill-color-light);
              color: var(--el-text-color-regular);
              border: none;
            }
            
            .more-tags {
              color: var(--el-text-color-secondary);
              font-size: 12px;
            }
          }
        }
        
        .problem-stats {
          display: flex;
          flex-direction: column;
          gap: 12px;
          
          .stat-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            
            .stat-label {
              font-size: 12px;
              color: var(--el-text-color-secondary);
              font-weight: 500;
            }
            
            .progress-wrapper {
              display: flex;
              align-items: center;
              gap: 8px;
              flex: 1;
              margin-left: 12px;
              
              .el-progress {
                flex: 1;
              }
              
              .progress-text {
                font-size: 12px;
                font-weight: 600;
                color: var(--el-text-color-primary);
                min-width: 35px;
                text-align: right;
              }
            }
            
            .stat-value {
              font-size: 14px;
              font-weight: 600;
              color: var(--el-text-color-primary);
            }
          }
        }
      }
      
      .card-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 16px;
        border-top: 1px solid var(--el-border-color-lighter);
        
        .el-button-group {
          .el-button {
            border-radius: 6px;
            
            &:hover {
              transform: scale(1.1);
            }
          }
        }
        
        .apply-btn {
          border-radius: 6px;
          font-size: 12px;
          padding: 6px 12px;
        }
      }
    }
  }
  
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    color: var(--el-text-color-secondary);
    
    .empty-icon {
      font-size: 64px;
      color: var(--el-text-color-disabled);
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .empty-text {
      font-size: 16px;
      margin-bottom: 20px;
      color: var(--el-text-color-secondary);
    }
    
    .el-button {
      border-radius: 8px;
      padding: 12px 24px;
    }
  }
}

// ========== 分页样式 ==========
.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: var(--el-fill-color-light);
  border-radius: 0 0 16px 16px;
  margin-top: 20px;
}

// ========== 响应式设计 ==========
@media (max-width: 768px) {
  .personal-problem-card {
    :deep(.el-card__header) {
      .toolbar-section {
        flex-direction: column;
        align-items: stretch;
        
        .action-buttons {
          justify-content: center;
        }
        
        .filter-section {
          justify-content: center;
          flex-wrap: wrap;
        }
      }
    }
  }
  
  .grid-view {
    .problem-grid {
      grid-template-columns: 1fr;
      gap: 16px;
      
      .problem-card-item {
        .card-actions {
          flex-direction: column;
          gap: 12px;
          
          .el-button-group {
            width: 100%;
            
            .el-button {
              flex: 1;
            }
          }
        }
      }
    }
  }
}

// ========== 动画效果 ==========
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.problem-card-item {
  animation: slideInUp 0.3s ease-out;
}

// ========== 深色主题支持 ==========
html.dark {
  .personal-problem-card {
    :deep(.el-card__header) {
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
    }
  }
  
  .problem-card-item {
    background: var(--el-bg-color-overlay);
    border-color: var(--el-border-color-darker);
    
    &:hover {
      border-color: var(--el-color-primary);
    }
  }
}
</style>

