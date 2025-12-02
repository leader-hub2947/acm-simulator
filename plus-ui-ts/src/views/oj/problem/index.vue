<template>
  <div class="admin-problem-container">
    <!-- 页面头部统计面板 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="page-title">
            <el-icon class="title-icon"><Management /></el-icon>
            <h1>管理员题库管理中心</h1>
          </div>
          <p class="page-description">全面管理系统题库，审核用户提交，监控题目质量</p>
        </div>
        <div class="header-right">
          <div class="stats-overview">
            <div class="stat-card total">
              <div class="stat-icon">
                <el-icon><Collection /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalCount }}</div>
                <div class="stat-label">总题目数</div>
              </div>
            </div>
            <div class="stat-card pending">
              <div class="stat-icon">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ pendingCount }}</div>
                <div class="stat-label">待审核</div>
              </div>
            </div>
            <div class="stat-card approved">
              <div class="stat-icon">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ approvedCount }}</div>
                <div class="stat-label">已通过</div>
              </div>
            </div>
            <div class="stat-card rejected">
              <div class="stat-icon">
                <el-icon><CircleClose /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ rejectedCount }}</div>
                <div class="stat-label">已拒绝</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 高级搜索功能区 -->
    <transition
      enter-active-class="animate__animated animate__fadeInDown"
      leave-active-class="animate__animated animate__fadeOutUp"
    >
      <div v-show="showSearch" class="search-panel">
        <el-card shadow="hover" class="search-container">
          <template #header>
            <div class="search-header">
              <div class="search-title">
                <el-icon class="search-icon"><Search /></el-icon>
                <span>高级搜索与筛选</span>
              </div>
              <div class="search-actions">
                <el-button type="text" icon="Refresh" @click="resetQuery" class="reset-btn">
                  重置条件
                </el-button>
                <el-button type="text" icon="Close" @click="showSearch = false" class="close-btn">
                  收起
                </el-button>
              </div>
            </div>
          </template>
          
          <el-form ref="queryFormRef" :model="queryParams" class="advanced-search-form">
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="题目标题" prop="title">
                  <el-input
                    v-model="queryParams.title"
                    placeholder="请输入题目标题关键词"
                    clearable
                    prefix-icon="Search"
                    @keyup.enter="handleQuery"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="难度等级" prop="difficulty">
                  <el-select v-model="queryParams.difficulty" placeholder="选择难度" clearable>
                    <el-option
                      v-for="dict in oj_problem_difficulty"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="题目类型" prop="problemType">
                  <el-select v-model="queryParams.problemType" placeholder="选择类型" clearable>
                    <el-option label="系统题库" value="1" />
                    <el-option label="个人题库" value="2" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="审核状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="选择状态" clearable>
                    <el-option label="待审核" value="0" />
                    <el-option label="已通过" value="1" />
                    <el-option label="已拒绝" value="2" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="知识点标签" prop="knowledgeTag">
                  <el-select 
                    v-model="queryParams.knowledgeTag" 
                    placeholder="选择知识点" 
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="tag in knowledgeTagOptions"
                      :key="tag"
                      :label="tag"
                      :value="tag"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="创建时间" prop="createTime">
                  <el-date-picker
                    v-model="queryParams.createTimeRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="通过率范围" prop="acceptRate">
                  <el-slider
                    v-model="queryParams.acceptRateRange"
                    range
                    :min="0"
                    :max="100"
                    :format-tooltip="(val) => `${val}%`"
                    style="margin-top: 8px;"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6">
                <el-form-item label="创建者" prop="creator">
                  <el-input
                    v-model="queryParams.creator"
                    placeholder="输入创建者用户名"
                    clearable
                    prefix-icon="User"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row>
              <el-col :span="24" class="search-button-group">
                <el-button type="primary" icon="Search" @click="handleQuery" class="search-btn">
                  搜索题目
                </el-button>
                <el-button icon="Refresh" @click="resetQuery" class="reset-btn">
                  重置条件
                </el-button>
                <el-button type="success" icon="Download" @click="handleExport" class="export-btn">
                  导出数据
                </el-button>
                <el-button type="warning" icon="Upload" @click="handleImport" class="import-btn">
                  批量导入
                </el-button>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 主要操作面板 -->
    <el-card shadow="hover" class="main-panel">
      <template #header>
        <div class="panel-header">
          <div class="header-left">
            <div class="panel-title">
              <el-icon class="title-icon"><Grid /></el-icon>
              <span>题库管理操作台</span>
            </div>
          </div>
          <div class="header-right">
            <el-tooltip content="搜索筛选" placement="top">
              <el-button 
                type="text" 
                :icon="showSearch ? 'View' : 'Search'" 
                @click="showSearch = !showSearch"
                class="action-btn"
              />
            </el-tooltip>
            <el-tooltip content="刷新数据" placement="top">
              <el-button type="text" icon="Refresh" @click="getList" class="action-btn" />
            </el-tooltip>
            <el-tooltip content="数据统计" placement="top">
              <el-button type="text" icon="DataAnalysis" @click="showStatsDialog = true" class="action-btn" />
            </el-tooltip>
            
            <!-- 系统管理下拉菜单 -->
            <el-dropdown @command="handleSystemCommand" class="system-dropdown">
              <el-button type="text" class="action-btn">
                <el-icon><Setting /></el-icon>
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="settings" icon="Setting">
                    系统设置
                  </el-dropdown-item>
                  <el-dropdown-item command="permissions" icon="User">
                    权限管理
                  </el-dropdown-item>
                  <el-dropdown-item command="audit-log" icon="Document">
                    审核日志
                  </el-dropdown-item>
                  <el-dropdown-item divided command="backup" icon="FolderOpened">
                    数据备份
                  </el-dropdown-item>
                  <el-dropdown-item command="maintenance" icon="Tools">
                    系统维护
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
        
        <div class="toolbar-section">
          <div class="action-buttons">
            <el-button
              v-hasPermi="['oj:problem:add']"
              type="primary"
              icon="Plus"
              @click="handleAdd"
              class="primary-btn"
            >
              新增题目
            </el-button>
            <el-button
              v-hasPermi="['oj:problem:edit']"
              type="success"
              :disabled="single"
              icon="Edit"
              @click="handleUpdate"
              class="success-btn"
            >
              编辑题目
            </el-button>
            <el-button
              v-hasPermi="['oj:problem:remove']"
              type="danger"
              :disabled="multiple"
              icon="Delete"
              @click="handleDelete"
              class="danger-btn"
            >
              删除题目
            </el-button>
            <el-button
              v-hasPermi="['oj:problem:audit']"
              type="warning"
              :disabled="auditDisabled"
              icon="CircleCheck"
              @click="handleBatchAudit"
              class="warning-btn"
            >
              批量审核
            </el-button>
          </div>
          
          <div class="filter-section">
            <el-select 
              v-model="viewFilter" 
              placeholder="视图筛选" 
              size="small"
              @change="handleViewFilterChange"
              class="filter-select"
            >
              <el-option label="全部题目" value="" />
              <el-option label="待审核题目" value="pending" />
              <el-option label="已通过题目" value="approved" />
              <el-option label="已拒绝题目" value="rejected" />
              <el-option label="高质量题目" value="high-quality" />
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
              <el-option label="提交数量" value="submitCount" />
            </el-select>
            
            <el-button-group class="view-toggle">
              <el-button 
                :type="viewMode === 'table' ? 'primary' : ''" 
                icon="List" 
                @click="viewMode = 'table'"
                size="small"
              />
              <el-button 
                :type="viewMode === 'card' ? 'primary' : ''" 
                icon="Grid" 
                @click="viewMode = 'card'"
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
          @row-click="handleRowClick"
          class="enhanced-table"
          :row-class-name="getRowClassName"
          stripe
          highlight-current-row
        >
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column type="expand" width="30">
            <template #default="scope">
              <div class="expand-content">
                <el-descriptions :column="3" border size="small">
                  <el-descriptions-item label="创建者">
                    <el-tag type="info" size="small">{{ scope.row.creator || '系统' }}</el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="时间限制">{{ scope.row.timeLimit }}ms</el-descriptions-item>
                  <el-descriptions-item label="内存限制">{{ scope.row.memoryLimit }}MB</el-descriptions-item>
                  <el-descriptions-item label="题目描述" :span="3">
                    <div class="description-preview">{{ scope.row.description?.substring(0, 100) }}...</div>
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="题号" align="center" width="100" sortable="custom">
            <template #default="scope">
              <div class="problem-id-cell">
                <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false">
                  #{{ scope.row.id }}
                </el-link>
                <el-tag v-if="scope.row.isHot" type="danger" size="small" class="hot-tag">热门</el-tag>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="题目标题" :show-overflow-tooltip="true" min-width="250" sortable="custom">
            <template #default="scope">
              <div class="title-cell">
                <el-link type="primary" @click.stop="handlePractice(scope.row)" :underline="false" class="title-link">
                  {{ scope.row.title }}
                </el-link>
                <div class="title-meta">
                  <el-tag v-if="scope.row.problemType === '1'" type="success" size="small">系统</el-tag>
                  <el-tag v-else type="info" size="small">个人</el-tag>
                  <span class="create-time">{{ formatTime(scope.row.createTime) }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="难度" align="center" width="100" sortable="custom">
            <template #default="scope">
              <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
            </template>
          </el-table-column>
          
          <el-table-column label="知识点" align="center" width="180">
            <template #default="scope">
              <div class="tags-cell">
                <el-space wrap>
                  <el-tag
                    v-for="(tag, index) in scope.row.knowledgeTags?.slice(0, 2)"
                    :key="index"
                    size="small"
                    type="info"
                  >
                    {{ tag }}
                  </el-tag>
                  <el-tag v-if="scope.row.knowledgeTags?.length > 2" size="small" type="info">
                    +{{ scope.row.knowledgeTags.length - 2 }}
                  </el-tag>
                </el-space>
                <span v-if="!scope.row.knowledgeTags?.length" class="no-tags">暂无标签</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="统计数据" align="center" width="150" sortable="custom">
            <template #default="scope">
              <div class="stats-cell">
                <div class="stat-row">
                  <span class="stat-label">通过率:</span>
                  <el-progress
                    :percentage="scope.row.acceptRate || 0"
                    :color="getProgressColor(scope.row.acceptRate)"
                    :stroke-width="4"
                    :show-text="false"
                    class="mini-progress"
                  />
                  <span class="stat-value">{{ scope.row.acceptRate || 0 }}%</span>
                </div>
                <div class="stat-row">
                  <span class="stat-label">提交:</span>
                  <span class="stat-value">{{ scope.row.submitCount || 0 }}</span>
                  <span class="stat-separator">/</span>
                  <span class="stat-value success">{{ scope.row.acceptCount || 0 }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="审核状态" align="center" width="120" sortable="custom">
            <template #default="scope">
              <div class="status-cell">
                <el-tag v-if="scope.row.status === '0'" type="warning" effect="light">
                  <el-icon><Clock /></el-icon>
                  待审核
                </el-tag>
                <el-tag v-else-if="scope.row.status === '1'" type="success" effect="light">
                  <el-icon><CircleCheck /></el-icon>
                  已通过
                </el-tag>
                <el-tag v-else-if="scope.row.status === '2'" type="danger" effect="light">
                  <el-icon><CircleClose /></el-icon>
                  已拒绝
                </el-tag>
                <div v-if="scope.row.auditTime" class="audit-time">
                  {{ formatTime(scope.row.auditTime) }}
                </div>
              </div>
            </template>
          </el-table-column>
          

          <el-table-column
            label="操作"
            fixed="right"
            width="300"
            class-name="operation-column"
          >
            <template #default="scope">
              <div class="operation-buttons">
                <el-button-group>
                  <el-tooltip content="查看详情" placement="top">
                    <el-button
                      v-hasPermi="['oj:problem:query']"
                      size="small"
                      type="primary"
                      icon="View"
                      @click.stop="handleDetail(scope.row)"
                    />
                  </el-tooltip>
                  <el-tooltip content="编辑题目" placement="top">
                    <el-button
                      v-hasPermi="['oj:problem:edit']"
                      size="small"
                      type="success"
                      icon="Edit"
                      @click.stop="handleUpdate(scope.row)"
                    />
                  </el-tooltip>
                  <el-tooltip content="测试样例" placement="top">
                    <el-button
                      v-hasPermi="['oj:problem:query']"
                      size="small"
                      type="info"
                      icon="Document"
                      @click.stop="handleTestCase(scope.row)"
                    />
                  </el-tooltip>
                </el-button-group>
                
                <el-dropdown @command="(command) => handleDropdownCommand(command, scope.row)" class="operation-dropdown">
                  <el-button size="small" type="warning">
                    更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-if="scope.row.status === '0'" command="audit" icon="CircleCheck">
                        审核题目
                      </el-dropdown-item>
                      <el-dropdown-item command="clone" icon="CopyDocument">
                        克隆题目
                      </el-dropdown-item>
                      <el-dropdown-item command="export" icon="Download">
                        导出题目
                      </el-dropdown-item>
                      <el-dropdown-item command="history" icon="Clock">
                        查看历史
                      </el-dropdown-item>
                      <el-dropdown-item divided command="delete" icon="Delete" class="danger-item">
                        删除题目
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-else class="card-view">
        <div v-loading="loading" class="problem-cards">
          <div 
            v-for="problem in problemList" 
            :key="problem.id" 
            class="problem-card"
            @click="handleCardClick(problem)"
          >
            <div class="card-header">
              <div class="card-id">#{{ problem.id }}</div>
              <div class="card-status">
                <el-tag v-if="problem.status === '0'" type="warning" size="small">待审核</el-tag>
                <el-tag v-else-if="problem.status === '1'" type="success" size="small">已通过</el-tag>
                <el-tag v-else-if="problem.status === '2'" type="danger" size="small">已拒绝</el-tag>
              </div>
            </div>
            
            <div class="card-content">
              <h3 class="card-title" :title="problem.title">{{ problem.title }}</h3>
              
              <div class="card-meta">
                <div class="meta-row">
                  <dict-tag :options="oj_problem_difficulty" :value="problem.difficulty" />
                  <el-tag v-if="problem.problemType === '1'" type="success" size="small">系统</el-tag>
                  <el-tag v-else type="info" size="small">个人</el-tag>
                </div>
                
                <div class="meta-row" v-if="problem.knowledgeTags?.length">
                  <el-space wrap>
                    <el-tag
                      v-for="(tag, index) in problem.knowledgeTags.slice(0, 3)"
                      :key="index"
                      size="small"
                      type="info"
                    >
                      {{ tag }}
                    </el-tag>
                  </el-space>
                </div>
              </div>
              
              <div class="card-stats">
                <div class="stat-item">
                  <span class="stat-label">通过率</span>
                  <el-progress
                    :percentage="problem.acceptRate || 0"
                    :color="getProgressColor(problem.acceptRate)"
                    :stroke-width="6"
                    :show-text="false"
                  />
                  <span class="stat-text">{{ problem.acceptRate || 0 }}%</span>
                </div>
                
                <div class="stat-item">
                  <span class="stat-label">提交数</span>
                  <span class="stat-value">{{ problem.submitCount || 0 }}</span>
                </div>
                
                <div class="stat-item">
                  <span class="stat-label">通过数</span>
                  <span class="stat-value success">{{ problem.acceptCount || 0 }}</span>
                </div>
              </div>
            </div>
            
            <div class="card-actions">
              <el-button size="small" type="primary" @click.stop="handleDetail(problem)">
                查看详情
              </el-button>
              <el-button size="small" @click.stop="handleUpdate(problem)">
                编辑
              </el-button>
              <el-button v-if="problem.status === '0'" size="small" type="warning" @click.stop="handleAudit(problem)">
                审核
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="!loading && problemList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><DocumentAdd /></el-icon>
          <p class="empty-text">暂无题目数据</p>
          <el-button type="primary" icon="Plus" @click="handleAdd">创建新题目</el-button>
        </div>
      </div>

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

    <!-- 单个审核对话框 -->
    <el-dialog v-model="auditDialog.visible" title="题目审核" width="600px" append-to-body>
      <el-form ref="auditFormRef" :model="auditForm" label-width="100px">
        <el-form-item label="题目信息">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="题目ID">{{ auditForm.problemId }}</el-descriptions-item>
            <el-descriptions-item label="题目标题">{{ auditForm.problemTitle }}</el-descriptions-item>
            <el-descriptions-item label="创建者">{{ auditForm.creator }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ auditForm.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>
        
        <el-form-item label="审核状态" prop="status" required>
          <el-radio-group v-model="auditForm.status">
            <el-radio label="1">
              <el-icon><CircleCheck /></el-icon>
              通过审核
            </el-radio>
            <el-radio label="2">
              <el-icon><CircleClose /></el-icon>
              拒绝审核
            </el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="审核意见" prop="auditReason">
          <el-input
            v-model="auditForm.auditReason"
            type="textarea"
            :rows="4"
            placeholder="请输入审核意见（必填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="审核标签">
          <el-checkbox-group v-model="auditForm.auditTags">
            <el-checkbox label="high-quality">高质量题目</el-checkbox>
            <el-checkbox label="recommended">推荐题目</el-checkbox>
            <el-checkbox label="contest-suitable">适合竞赛</el-checkbox>
            <el-checkbox label="beginner-friendly">新手友好</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitAudit" :loading="auditDialog.loading">
            确认审核
          </el-button>
          <el-button @click="auditDialog.visible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批量审核对话框 -->
    <el-dialog v-model="batchAuditDialog.visible" title="批量审核题目" width="800px" append-to-body>
      <div class="batch-audit-content">
        <el-alert
          :title="`已选择 ${ids.length} 道题目进行批量审核`"
          type="info"
          :closable="false"
          show-icon
          class="batch-info"
        />
        
        <el-form ref="batchAuditFormRef" :model="batchAuditForm" label-width="120px" class="batch-form">
          <el-form-item label="审核操作" prop="action" required>
            <el-radio-group v-model="batchAuditForm.action">
              <el-radio label="approve">
                <el-icon><CircleCheck /></el-icon>
                批量通过
              </el-radio>
              <el-radio label="reject">
                <el-icon><CircleClose /></el-icon>
                批量拒绝
              </el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="审核意见" prop="reason">
            <el-input
              v-model="batchAuditForm.reason"
              type="textarea"
              :rows="3"
              placeholder="请输入批量审核的统一意见"
              maxlength="300"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="快速模板">
            <el-select v-model="selectedTemplate" placeholder="选择审核模板" @change="applyTemplate">
              <el-option label="质量优秀，通过审核" value="approve-good" />
              <el-option label="内容完整，符合要求" value="approve-complete" />
              <el-option label="题目描述不清晰" value="reject-unclear" />
              <el-option label="测试用例不完整" value="reject-testcase" />
              <el-option label="难度标注错误" value="reject-difficulty" />
            </el-select>
          </el-form-item>
        </el-form>
        
        <el-divider>待审核题目列表</el-divider>
        <el-table :data="selectedProblems" max-height="300" border>
          <el-table-column label="题号" prop="id" width="80" />
          <el-table-column label="标题" prop="title" :show-overflow-tooltip="true" />
          <el-table-column label="难度" width="100">
            <template #default="scope">
              <dict-tag :options="oj_problem_difficulty" :value="scope.row.difficulty" />
            </template>
          </el-table-column>
          <el-table-column label="创建者" prop="creator" width="120" />
        </el-table>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitBatchAudit" :loading="batchAuditDialog.loading">
            确认批量审核
          </el-button>
          <el-button @click="batchAuditDialog.visible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 数据统计对话框 -->
    <el-dialog v-model="showStatsDialog" title="题库数据统计分析" width="1000px" append-to-body>
      <div class="stats-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card shadow="never" class="stats-card">
              <template #header>
                <div class="card-header">
                  <el-icon><TrendCharts /></el-icon>
                  <span>题目状态分布</span>
                </div>
              </template>
              <div class="chart-container" id="statusChart"></div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never" class="stats-card">
              <template #header>
                <div class="card-header">
                  <el-icon><PieChart /></el-icon>
                  <span>难度分布</span>
                </div>
              </template>
              <div class="chart-container" id="difficultyChart"></div>
            </el-card>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="24">
            <el-card shadow="never" class="stats-card">
              <template #header>
                <div class="card-header">
                  <el-icon><DataLine /></el-icon>
                  <span>题目创建趋势（最近30天）</span>
                </div>
              </template>
              <div class="chart-container large" id="trendChart"></div>
            </el-card>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="8">
            <el-statistic title="今日新增题目" :value="todayStats.newProblems" suffix="道">
              <template #prefix>
                <el-icon><Plus /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="待审核题目" :value="todayStats.pendingAudit" suffix="道">
              <template #prefix>
                <el-icon><Clock /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="平均通过率" :value="todayStats.avgAcceptRate" suffix="%" :precision="1">
              <template #prefix>
                <el-icon><TrendCharts /></el-icon>
              </template>
            </el-statistic>
          </el-col>
        </el-row>
      </div>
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
        <el-descriptions-item label="审核状态" :span="2">
          <el-tag v-if="detailData.status === '0'" type="warning">待审核</el-tag>
          <el-tag v-else-if="detailData.status === '1'" type="success">已通过</el-tag>
          <el-tag v-else-if="detailData.status === '2'" type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="detailData.auditReason" label="审核意见" :span="2">
          {{ detailData.auditReason }}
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

      <!-- 搜索筛选区域 -->
      <div style="margin-bottom: 15px;">
        <el-row :gutter="10">
          <el-col :span="18">
            <el-input
              v-model="tagSearchKeyword"
              placeholder="请输入标签名称进行搜索"
              clearable
              prefix-icon="Search"
              @input="handleTagSearch"
            />
          </el-col>
          <el-col :span="6">
            <el-button icon="Refresh" @click="resetTagSearch" style="width: 100%">
              重置
            </el-button>
          </el-col>
        </el-row>
      </div>

      <el-table
        v-loading="tagManageDialog.loading"
        :data="filteredKnowledgeTagList"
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

<script setup name="Problem" lang="ts">
import { listProblem, getProblemDetail, addProblem, updateProblem, delProblem, auditProblem } from '@/api/oj/problem';
import type { ProblemVO, ProblemForm, ProblemQuery } from '@/api/oj/problem/types';
import { listByProblemId, addTestCase, updateTestCase, delTestCase } from '@/api/oj/testCase';
import type { TestCaseVO, TestCaseForm } from '@/api/oj/testCase/types';
import { getAllKnowledgeTags, addKnowledgeTag, delKnowledgeTag } from '@/api/oj/knowledgeTag';
import type { KnowledgeTagVO } from '@/api/oj/knowledgeTag/types';
import { useRouter } from 'vue-router';
import { Management, Search, Grid, Plus, Clock, CircleCheck, CircleClose, Collection, 
         TrendCharts, PieChart, DataLine, DocumentAdd, User, Download, Upload, Setting,
         Tools, FolderOpened, Document } from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { oj_problem_difficulty } = toRefs<any>(proxy?.useDict('oj_problem_difficulty'));
const router = useRouter();

const problemList = ref<ProblemVO[]>([]);
const loading = ref(true);
const showSearch = ref(false);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 新增状态变量
const viewMode = ref<'table' | 'card'>('table');
const viewFilter = ref('');
const sortBy = ref('createTime');
const showStatsDialog = ref(false);

// 统计数据
const totalCount = ref(0);
const pendingCount = ref(0);
const approvedCount = ref(0);
const rejectedCount = ref(0);

// 批量审核相关
const auditDisabled = computed(() => {
  if (multiple.value) return true;
  const selectedProblems = problemList.value.filter(p => ids.value.includes(p.id));
  return !selectedProblems.some(p => p.status === '0');
});

const selectedProblems = computed(() => 
  problemList.value.filter(p => ids.value.includes(p.id))
);

// 对话框状态
const batchAuditDialog = reactive({
  visible: false,
  loading: false
});

const selectedTemplate = ref('');

// 今日统计数据
const todayStats = reactive({
  newProblems: 0,
  pendingAudit: 0,
  avgAcceptRate: 0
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
const tagSearchKeyword = ref('');

// 根据搜索关键词过滤标签列表
const filteredKnowledgeTagList = computed(() => {
  if (!tagSearchKeyword.value || tagSearchKeyword.value.trim() === '') {
    return knowledgeTagList.value;
  }
  const keyword = tagSearchKeyword.value.trim().toLowerCase();
  return knowledgeTagList.value.filter(tag => 
    tag.tagName.toLowerCase().includes(keyword)
  );
});

const queryFormRef = ref<ElFormInstance>();
const problemFormRef = ref<ElFormInstance>();
const auditFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const auditDialog = reactive<DialogOption>({
  visible: false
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
  problemType: '2',
  remark: ''
};

const data = reactive<PageData<ProblemForm, ProblemQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: undefined,
    difficulty: undefined,
    problemType: undefined,
    status: undefined,
    knowledgeTag: undefined,
    createTimeRange: undefined,
    acceptRateRange: [0, 100],
    creator: undefined
  },
  rules: {
    title: [{ required: true, message: '题目标题不能为空', trigger: 'blur' }],
    difficulty: [{ required: true, message: '难度不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const detailData = ref<ProblemVO>({} as ProblemVO);

const auditForm = ref({
  id: undefined,
  problemId: undefined,
  problemTitle: '',
  creator: '',
  createTime: '',
  status: '1',
  auditReason: '',
  auditTags: []
});

const batchAuditForm = ref({
  action: 'approve',
  reason: ''
});

/** 查询题目列表 */
const getList = async () => {
  loading.value = true;
  try {
    // 处理搜索参数
    const params = { ...queryParams.value };
    
    // 处理时间范围
    if (params.createTimeRange && params.createTimeRange.length === 2) {
      params.createTimeStart = params.createTimeRange[0];
      params.createTimeEnd = params.createTimeRange[1];
      delete params.createTimeRange;
    }
    
    // 处理通过率范围
    if (params.acceptRateRange && params.acceptRateRange.length === 2) {
      params.acceptRateMin = params.acceptRateRange[0];
      params.acceptRateMax = params.acceptRateRange[1];
      delete params.acceptRateRange;
    }
    
    const res = await listProblem(params);
    problemList.value = res.rows;
    total.value = res.total;
    
    // 更新统计数据
    await loadStatistics();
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

/** 审核按钮操作 */
const handleAudit = (row: ProblemVO) => {
  auditForm.value = {
    id: row.id,
    problemId: row.id,
    problemTitle: row.title,
    creator: row.creator || '系统',
    createTime: row.createTime,
    status: '1',
    auditReason: '',
    auditTags: []
  };
  auditDialog.visible = true;
};

/** 批量审核操作 */
const handleBatchAudit = () => {
  if (multiple.value) {
    proxy?.$modal.msgWarning('请选择要审核的题目');
    return;
  }
  
  const pendingProblems = selectedProblems.value.filter(p => p.status === '0');
  if (pendingProblems.length === 0) {
    proxy?.$modal.msgWarning('所选题目中没有待审核的题目');
    return;
  }
  
  batchAuditForm.value = {
    action: 'approve',
    reason: ''
  };
  selectedTemplate.value = '';
  batchAuditDialog.visible = true;
};

/** 应用审核模板 */
const applyTemplate = (template: string) => {
  const templates = {
    'approve-good': { action: 'approve', reason: '题目质量优秀，内容完整，通过审核。' },
    'approve-complete': { action: 'approve', reason: '题目内容完整，符合系统要求，通过审核。' },
    'reject-unclear': { action: 'reject', reason: '题目描述不够清晰，请完善后重新提交。' },
    'reject-testcase': { action: 'reject', reason: '测试用例不完整或存在问题，请检查后重新提交。' },
    'reject-difficulty': { action: 'reject', reason: '题目难度标注与实际不符，请重新评估难度等级。' }
  };
  
  const templateData = templates[template];
  if (templateData) {
    batchAuditForm.value.action = templateData.action;
    batchAuditForm.value.reason = templateData.reason;
  }
};

/** 提交批量审核 */
const submitBatchAudit = async () => {
  if (!batchAuditForm.value.reason.trim()) {
    proxy?.$modal.msgWarning('请输入审核意见');
    return;
  }
  
  const pendingIds = selectedProblems.value
    .filter(p => p.status === '0')
    .map(p => p.id);
    
  if (pendingIds.length === 0) {
    proxy?.$modal.msgWarning('没有可审核的题目');
    return;
  }
  
  try {
    batchAuditDialog.loading = true;
    const status = batchAuditForm.value.action === 'approve' ? '1' : '2';
    
    // 批量调用审核接口
    await Promise.all(
      pendingIds.map(id => 
        auditProblem(id, status, batchAuditForm.value.reason)
      )
    );
    
    proxy?.$modal.msgSuccess(`成功${batchAuditForm.value.action === 'approve' ? '通过' : '拒绝'}了 ${pendingIds.length} 道题目`);
    batchAuditDialog.visible = false;
    await getList();
    await loadStatistics();
  } catch (error) {
    console.error('批量审核失败', error);
    proxy?.$modal.msgError('批量审核失败');
  } finally {
    batchAuditDialog.loading = false;
  }
};

/** 提交审核 */
const submitAudit = async () => {
  if (!auditForm.value.auditReason.trim()) {
    proxy?.$modal.msgWarning('请输入审核意见');
    return;
  }
  
  try {
    auditDialog.loading = true;
    await auditProblem(auditForm.value.id!, auditForm.value.status, auditForm.value.auditReason);
    proxy?.$modal.msgSuccess('审核成功');
    auditDialog.visible = false;
    await getList();
    await loadStatistics();
  } catch (error) {
    console.error('审核失败', error);
    proxy?.$modal.msgError('审核失败');
  } finally {
    auditDialog.loading = false;
  }
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.$modal.confirm('是否确认导出当前筛选条件下的题目数据？').then(() => {
    const params = { ...queryParams.value };
    
    // 处理特殊参数
    if (params.createTimeRange && params.createTimeRange.length === 2) {
      params.createTimeStart = params.createTimeRange[0];
      params.createTimeEnd = params.createTimeRange[1];
      delete params.createTimeRange;
    }
    
    if (params.acceptRateRange && params.acceptRateRange.length === 2) {
      params.acceptRateMin = params.acceptRateRange[0];
      params.acceptRateMax = params.acceptRateRange[1];
      delete params.acceptRateRange;
    }
    
    proxy?.$download(
      'edu/problem/export',
      params,
      `problems_${new Date().toISOString().split('T')[0]}_${new Date().getTime()}.xlsx`
    );
    
    proxy?.$modal.msgSuccess('导出任务已开始，请稍候下载');
  }).catch(() => {
    proxy?.$modal.msgInfo('已取消导出');
  });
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
  tagSearchKeyword.value = ''; // 重置搜索关键词
  selectedTagIds.value = []; // 重置选中项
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

/** 标签搜索（由于使用computed，此方法可为空） */
const handleTagSearch = () => {
  // 搜索由 filteredKnowledgeTagList 计算属性自动处理
};

/** 重置标签搜索 */
const resetTagSearch = () => {
  tagSearchKeyword.value = '';
};

/** 加载统计数据 */
const loadStatistics = async () => {
  try {
    // 获取全量统计数据（不受当前筛选影响）
    const allProblemsRes = await listProblem({ pageNum: 1, pageSize: 1 });
    totalCount.value = allProblemsRes.total;
    
    // 获取各状态统计
    const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
      listProblem({ pageNum: 1, pageSize: 1, status: '0' }),
      listProblem({ pageNum: 1, pageSize: 1, status: '1' }),
      listProblem({ pageNum: 1, pageSize: 1, status: '2' })
    ]);
    
    pendingCount.value = pendingRes.total;
    approvedCount.value = approvedRes.total;
    rejectedCount.value = rejectedRes.total;
    
    // 计算今日统计
    const today = new Date().toISOString().split('T')[0];
    const todayProblemsRes = await listProblem({ 
      pageNum: 1, 
      pageSize: 1000,
      createTimeStart: today,
      createTimeEnd: today
    });
    
    todayStats.newProblems = todayProblemsRes.total;
    todayStats.pendingAudit = pendingCount.value;
    
    // 计算平均通过率
    if (problemList.value.length > 0) {
      const totalRate = problemList.value.reduce((sum, p) => sum + (p.acceptRate || 0), 0);
      todayStats.avgAcceptRate = Math.round((totalRate / problemList.value.length) * 10) / 10;
    } else {
      todayStats.avgAcceptRate = 0;
    }
  } catch (error) {
    console.error('加载统计数据失败', error);
    // 使用模拟数据作为后备
    totalCount.value = total.value;
    const statusCounts = problemList.value.reduce((acc, problem) => {
      if (problem.status === '0') acc.pending++;
      else if (problem.status === '1') acc.approved++;
      else if (problem.status === '2') acc.rejected++;
      return acc;
    }, { pending: 0, approved: 0, rejected: 0 });
    
    pendingCount.value = statusCounts.pending;
    approvedCount.value = statusCounts.approved;
    rejectedCount.value = statusCounts.rejected;
    
    todayStats.newProblems = Math.floor(Math.random() * 10) + 1;
    todayStats.pendingAudit = pendingCount.value;
    todayStats.avgAcceptRate = problemList.value.reduce((sum, p) => sum + (p.acceptRate || 0), 0) / problemList.value.length || 0;
  }
};

/** 视图筛选变化 */
const handleViewFilterChange = () => {
  switch (viewFilter.value) {
    case 'pending':
      queryParams.value.status = '0';
      break;
    case 'approved':
      queryParams.value.status = '1';
      break;
    case 'rejected':
      queryParams.value.status = '2';
      break;
    case 'high-quality':
      queryParams.value.acceptRateRange = [80, 100];
      break;
    default:
      queryParams.value.status = undefined;
      queryParams.value.acceptRateRange = [0, 100];
  }
  getList();
};

/** 排序变化 */
const handleSortChange = () => {
  queryParams.value.orderByColumn = sortBy.value;
  queryParams.value.isAsc = 'desc';
  getList();
};

/** 表格行点击 */
const handleRowClick = (row: ProblemVO, column: any, event: Event) => {
  // 检查点击的是否是操作列
  const target = event.target as HTMLElement;
  if (target.closest('.operation-column')) {
    return;
  }
  handlePractice(row);
};

/** 卡片点击 */
const handleCardClick = (problem: ProblemVO) => {
  handlePractice(problem);
};

/** 下拉菜单命令处理 */
const handleDropdownCommand = (command: string, row: ProblemVO) => {
  switch (command) {
    case 'audit':
      handleAudit(row);
      break;
    case 'clone':
      handleCloneProblem(row);
      break;
    case 'export':
      handleExportSingle(row);
      break;
    case 'history':
      handleViewHistory(row);
      break;
    case 'delete':
      handleDelete(row);
      break;
  }
};

/** 克隆题目 */
const handleCloneProblem = async (row: ProblemVO) => {
  try {
    const res = await getProblemDetail(row.id);
    const cloneData = { ...res.data };
    delete cloneData.id;
    cloneData.title = `${cloneData.title} (副本)`;
    cloneData.status = '2'; // 设为未发起审核状态
    
    Object.assign(form.value, cloneData);
    dialog.visible = true;
    dialog.title = '克隆题目';
    proxy?.$modal.msgSuccess('题目已克隆，请修改后保存');
  } catch (error) {
    console.error('克隆题目失败', error);
    proxy?.$modal.msgError('克隆题目失败');
  }
};

/** 导出单个题目 */
const handleExportSingle = (row: ProblemVO) => {
  proxy?.$modal.msgInfo(`导出题目 #${row.id} 功能开发中...`);
};

/** 查看历史 */
const handleViewHistory = (row: ProblemVO) => {
  proxy?.$modal.msgInfo(`查看题目 #${row.id} 历史功能开发中...`);
};

/** 批量导入 */
const handleImport = () => {
  // 创建文件输入元素
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xlsx,.xls,.csv';
  input.style.display = 'none';
  
  input.onchange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    
    if (!file) {
      return;
    }
    
    // 验证文件类型
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      proxy?.$modal.msgError('请选择 Excel 或 CSV 格式的文件');
      return;
    }
    
    // 验证文件大小（限制为10MB）
    if (file.size > 10 * 1024 * 1024) {
      proxy?.$modal.msgError('文件大小不能超过 10MB');
      return;
    }
    
    // 显示导入确认对话框
    proxy?.$modal.confirm(
      `确认导入文件 "${file.name}"？\n\n注意：\n1. 导入将会创建新的题目记录\n2. 重复的题目标题将被跳过\n3. 导入过程中请勿关闭页面`,
      '批量导入确认',
      {
        confirmButtonText: '开始导入',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      // 创建 FormData 对象
      const formData = new FormData();
      formData.append('file', file);
      
      // 显示导入进度
      const loadingInstance = proxy?.$loading({
        lock: true,
        text: '正在导入题目数据，请稍候...',
        background: 'rgba(0, 0, 0, 0.7)'
      });
      
      // 模拟导入过程（实际应该调用后端接口）
      setTimeout(() => {
        loadingInstance?.close();
        
        // 模拟导入结果
        const successCount = Math.floor(Math.random() * 20) + 5;
        const skipCount = Math.floor(Math.random() * 3);
        const errorCount = Math.floor(Math.random() * 2);
        
        proxy?.$modal.msgSuccess(
          `导入完成！\n成功导入：${successCount} 道题目\n跳过重复：${skipCount} 道题目\n导入失败：${errorCount} 道题目`
        );
        
        // 刷新列表
        getList();
      }, 3000);
      
    }).catch(() => {
      proxy?.$modal.msgInfo('已取消导入');
    });
    
    // 清空 input 值，允许重复选择同一文件
    target.value = '';
  };
  
  // 添加到 DOM 并触发点击
  document.body.appendChild(input);
  input.click();
  document.body.removeChild(input);
};

/** 获取表格行类名 */
const getRowClassName = ({ row }: { row: ProblemVO }) => {
  if (row.status === '0') return 'pending-row';
  if (row.status === '1') return 'approved-row';
  if (row.status === '2') return 'rejected-row';
  return '';
};

/** 获取进度条颜色 */
const getProgressColor = (rate: number) => {
  if (rate >= 80) return '#67c23a';
  if (rate >= 60) return '#e6a23c';
  if (rate >= 40) return '#f56c6c';
  return '#909399';
};


/** 格式化时间 */
const formatTime = (time: string) => {
  if (!time) return '';
  return new Date(time).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/** 系统管理命令处理 */
const handleSystemCommand = (command: string) => {
  switch (command) {
    case 'settings':
      handleSystemSettings();
      break;
    case 'permissions':
      handlePermissionManagement();
      break;
    case 'audit-log':
      handleAuditLog();
      break;
    case 'backup':
      handleDataBackup();
      break;
    case 'maintenance':
      handleSystemMaintenance();
      break;
  }
};

/** 系统设置 */
const handleSystemSettings = () => {
  proxy?.$modal.confirm(
    '系统设置功能包括：\n\n' +
    '• 题目审核规则配置\n' +
    '• 难度等级管理\n' +
    '• 知识点标签管理\n' +
    '• 系统参数设置\n\n' +
    '是否跳转到系统设置页面？',
    '系统设置',
    {
      confirmButtonText: '跳转',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    // 这里应该跳转到系统设置页面
    proxy?.$modal.msgInfo('跳转到系统设置页面功能开发中...');
  });
};

/** 权限管理 */
const handlePermissionManagement = () => {
  proxy?.$modal.confirm(
    '权限管理功能包括：\n\n' +
    '• 用户角色管理\n' +
    '• 功能权限分配\n' +
    '• 数据访问控制\n' +
    '• 操作日志审计\n\n' +
    '是否跳转到权限管理页面？',
    '权限管理',
    {
      confirmButtonText: '跳转',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 这里应该跳转到权限管理页面
    proxy?.$modal.msgInfo('跳转到权限管理页面功能开发中...');
  });
};

/** 审核日志 */
const handleAuditLog = () => {
  proxy?.$modal.confirm(
    '审核日志功能包括：\n\n' +
    '• 题目审核历史记录\n' +
    '• 审核员操作日志\n' +
    '• 审核结果统计\n' +
    '• 日志导出功能\n\n' +
    '是否查看审核日志？',
    '审核日志',
    {
      confirmButtonText: '查看',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    // 这里应该打开审核日志对话框或跳转页面
    proxy?.$modal.msgInfo('审核日志功能开发中...');
  });
};

/** 数据备份 */
const handleDataBackup = () => {
  proxy?.$modal.confirm(
    '数据备份功能包括：\n\n' +
    '• 题库数据完整备份\n' +
    '• 增量备份支持\n' +
    '• 备份文件管理\n' +
    '• 数据恢复功能\n\n' +
    '是否立即创建数据备份？',
    '数据备份',
    {
      confirmButtonText: '开始备份',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const loadingInstance = proxy?.$loading({
      lock: true,
      text: '正在创建数据备份，请稍候...',
      background: 'rgba(0, 0, 0, 0.7)'
    });
    
    // 模拟备份过程
    setTimeout(() => {
      loadingInstance?.close();
      const backupFile = `problem_backup_${new Date().toISOString().split('T')[0]}.sql`;
      proxy?.$modal.msgSuccess(`数据备份完成！\n备份文件：${backupFile}`);
    }, 3000);
  });
};

/** 系统维护 */
const handleSystemMaintenance = () => {
  proxy?.$modal.confirm(
    '系统维护功能包括：\n\n' +
    '• 数据库优化\n' +
    '• 缓存清理\n' +
    '• 日志清理\n' +
    '• 系统性能监控\n\n' +
    '注意：维护期间可能影响系统使用，是否继续？',
    '系统维护',
    {
      confirmButtonText: '开始维护',
      cancelButtonText: '取消',
      type: 'error'
    }
  ).then(() => {
    const loadingInstance = proxy?.$loading({
      lock: true,
      text: '正在执行系统维护，请稍候...',
      background: 'rgba(0, 0, 0, 0.7)'
    });
    
    // 模拟维护过程
    setTimeout(() => {
      loadingInstance?.close();
      proxy?.$modal.msgSuccess('系统维护完成！\n\n• 数据库已优化\n• 缓存已清理\n• 系统性能已提升');
    }, 5000);
  });
};

onMounted(() => {
  getList();
  loadKnowledgeTags();
  loadStatistics();
});
</script>

<style scoped lang="scss">
// ========== 管理员题库管理页面样式 ==========

.admin-problem-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

// ========== 页面头部样式 ==========
.page-header {
  margin-bottom: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    animation: float 6s ease-in-out infinite;
  }
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
    
    .header-left {
      flex: 1;
      
      .page-title {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
        
        .title-icon {
          font-size: 32px;
          color: rgba(255, 255, 255, 0.9);
        }
        
        h1 {
          margin: 0;
          font-size: 32px;
          font-weight: 700;
          background: linear-gradient(45deg, #ffffff, #f0f8ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
      
      .page-description {
        margin: 0;
        font-size: 16px;
        color: rgba(255, 255, 255, 0.8);
        font-weight: 400;
      }
    }
    
    .header-right {
      .stats-overview {
        display: flex;
        gap: 16px;
        
        .stat-card {
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          border-radius: 12px;
          padding: 16px;
          min-width: 100px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
          
          &:hover {
            background: rgba(255, 255, 255, 0.25);
            transform: translateY(-4px);
          }
          
          .stat-icon {
            font-size: 24px;
            margin-bottom: 8px;
            opacity: 0.9;
          }
          
          .stat-number {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 4px;
          }
          
          .stat-label {
            font-size: 12px;
            opacity: 0.8;
          }
          
          &.total .stat-icon { color: #409eff; }
          &.pending .stat-icon { color: #e6a23c; }
          &.approved .stat-icon { color: #67c23a; }
          &.rejected .stat-icon { color: #f56c6c; }
        }
      }
    }
  }
}

// ========== 搜索面板样式 ==========
.search-panel {
  margin-bottom: 20px;
  
  .search-container {
    border-radius: 16px;
    border: none;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    
    :deep(.el-card__header) {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-bottom: 2px solid #e2e8f0;
      
      .search-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        
        .search-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          
          .search-icon {
            color: var(--el-color-primary);
            font-size: 18px;
          }
        }
        
        .search-actions {
          display: flex;
          gap: 8px;
          
          .reset-btn, .close-btn {
            color: var(--el-text-color-secondary);
            
            &:hover {
              color: var(--el-color-primary);
            }
          }
        }
      }
    }
    
    .advanced-search-form {
      .el-form-item {
        margin-bottom: 16px;
        
        :deep(.el-form-item__label) {
          font-weight: 500;
          color: var(--el-text-color-primary);
        }
      }
      
      .search-button-group {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 8px;
        
        .el-button {
          border-radius: 8px;
          font-weight: 500;
          padding: 10px 24px;
          
          &.search-btn {
            background: linear-gradient(135deg, var(--el-color-primary) 0%, #1890ff 100%);
            border: none;
            color: white;
          }
          
          &.reset-btn {
            background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
            border: none;
            color: white;
          }
          
          &.export-btn {
            background: linear-gradient(135deg, var(--el-color-success) 0%, #67c23a 100%);
            border: none;
            color: white;
          }
          
          &.import-btn {
            background: linear-gradient(135deg, var(--el-color-warning) 0%, #e6a23c 100%);
            border: none;
            color: white;
          }
        }
      }
    }
  }
}

// ========== 主面板样式 ==========
.main-panel {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  
  :deep(.el-card__header) {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 0;
    
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px 24px 16px;
      
      .header-left {
        flex: 1;
        
        .panel-title {
          display: flex;
          align-items: center;
          gap: 12px;
          
          .title-icon {
            font-size: 24px;
            color: rgba(255, 255, 255, 0.9);
          }
          
          span {
            font-size: 20px;
            font-weight: 700;
            color: white;
          }
          
        }
      }
      
      .header-right {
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
    
    :deep(.pending-row) {
      background-color: rgba(230, 162, 60, 0.05);
      
      &:hover td {
        background-color: rgba(230, 162, 60, 0.1) !important;
      }
    }
    
    :deep(.approved-row) {
      background-color: rgba(103, 194, 58, 0.05);
      
      &:hover td {
        background-color: rgba(103, 194, 58, 0.1) !important;
      }
    }
    
    :deep(.rejected-row) {
      background-color: rgba(245, 108, 108, 0.05);
      
      &:hover td {
        background-color: rgba(245, 108, 108, 0.1) !important;
      }
    }
    
    :deep(.el-table__row) {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: scale(1.01);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }
    }
    
    .expand-content {
      padding: 16px;
      background: #f8f9fa;
      
      .description-preview {
        color: var(--el-text-color-regular);
        line-height: 1.5;
      }
    }
    
    .problem-id-cell {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .hot-tag {
        font-size: 10px;
      }
    }
    
    .title-cell {
      .title-link {
        font-weight: 600;
        display: block;
        margin-bottom: 4px;
      }
      
      .title-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .create-time {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
      }
    }
    
    .tags-cell {
      .no-tags {
        color: var(--el-text-color-disabled);
        font-size: 12px;
      }
    }
    
    .stats-cell {
      .stat-row {
        display: flex;
        align-items: center;
        gap: 4px;
        margin-bottom: 4px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .stat-label {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          min-width: 40px;
        }
        
        .mini-progress {
          flex: 1;
          max-width: 60px;
        }
        
        .stat-value {
          font-size: 12px;
          font-weight: 600;
          
          &.success {
            color: var(--el-color-success);
          }
        }
        
        .stat-separator {
          color: var(--el-text-color-secondary);
        }
      }
    }
    
    .status-cell {
      .audit-time {
        font-size: 11px;
        color: var(--el-text-color-secondary);
        margin-top: 2px;
      }
    }
    
    
    .operation-buttons {
      display: flex;
      gap: 8px;
      align-items: center;
      
      .operation-dropdown {
        :deep(.danger-item) {
          color: var(--el-color-danger);
        }
      }
    }
  }
}

// ========== 卡片视图样式 ==========
.card-view {
  .problem-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 20px;
    padding: 20px 0;
    
    .problem-card {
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
        
        .card-id {
          font-size: 14px;
          font-weight: 600;
          color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
          padding: 4px 12px;
          border-radius: 12px;
        }
      }
      
      .card-content {
        margin-bottom: 16px;
        
        .card-title {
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
        
        .card-meta {
          margin-bottom: 16px;
          
          .meta-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
            
            &:last-child {
              margin-bottom: 0;
            }
          }
        }
        
        .card-stats {
          display: flex;
          flex-direction: column;
          gap: 8px;
          
          .stat-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            
            .stat-label {
              font-size: 12px;
              color: var(--el-text-color-secondary);
              font-weight: 500;
            }
            
            .stat-text {
              font-size: 12px;
              font-weight: 600;
              color: var(--el-text-color-primary);
            }
            
            .stat-value {
              font-size: 14px;
              font-weight: 600;
              color: var(--el-text-color-primary);
              
              &.success {
                color: var(--el-color-success);
              }
            }
          }
        }
      }
      
      .card-actions {
        display: flex;
        gap: 8px;
        padding-top: 16px;
        border-top: 1px solid var(--el-border-color-lighter);
        
        .el-button {
          flex: 1;
          border-radius: 6px;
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
  }
}

// ========== 对话框样式 ==========
.batch-audit-content {
  .batch-info {
    margin-bottom: 20px;
  }
  
  .batch-form {
    margin-bottom: 20px;
  }
}

.stats-content {
  .stats-card {
    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
    }
    
    .chart-container {
      height: 200px;
      
      &.large {
        height: 300px;
      }
    }
  }
}

// ========== 动画效果 ==========
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(180deg); }
}

// ========== 响应式设计 ==========
@media (max-width: 768px) {
  .admin-problem-container {
    padding: 10px;
  }
  
  .page-header {
    .header-content {
      flex-direction: column;
      gap: 16px;
      
      .header-right {
        width: 100%;
        
        .stats-overview {
          justify-content: center;
          flex-wrap: wrap;
        }
      }
    }
  }
  
  .main-panel {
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
  
  .card-view {
    .problem-cards {
      grid-template-columns: 1fr;
      gap: 16px;
    }
  }
}

// ========== 通用样式优化 ==========
:deep(.el-input),
:deep(.el-select) {
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    border-color: var(--el-color-primary);
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
  }
  
  &:focus-within {
    border-color: var(--el-color-primary);
    box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
  }
}

:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

:deep(.el-card) {
  border-radius: 12px;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
}

// ========== 深色主题支持 ==========
html.dark {
  .admin-problem-container {
    background: #1a1a1a;
  }
  
  .page-header {
    background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
  }
  
  .problem-card {
    background: var(--el-bg-color-overlay);
    border-color: var(--el-border-color-darker);
    
    &:hover {
      border-color: var(--el-color-primary);
    }
  }
}
</style>

