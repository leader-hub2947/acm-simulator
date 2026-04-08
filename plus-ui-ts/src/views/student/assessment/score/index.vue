<template>
  <div class="assessment-score-container">
    <!-- 分数概览卡片 -->
    <div class="score-overview">
      <div class="score-card moral-card">
        <div class="score-icon">
          <el-icon><Trophy /></el-icon>
        </div>
        <div class="score-info">
          <div class="score-label">德育分数</div>
          <div class="score-value">{{ personalScore.scoreMoralTotal || 0 }}</div>
        </div>
      </div>
      <div class="score-card intellectual-card">
        <div class="score-icon">
          <el-icon><Reading /></el-icon>
        </div>
        <div class="score-info">
          <div class="score-label">智育分数</div>
          <div class="score-value">{{ personalScore.scoreIntellectualTotal || 0 }}</div>
        </div>
      </div>
      <div class="score-card physical-card">
        <div class="score-icon">
          <el-icon><Basketball /></el-icon>
        </div>
        <div class="score-info">
          <div class="score-label">体育分数</div>
          <div class="score-value">{{ personalScore.scorePhysicalTotal || 0 }}</div>
        </div>
      </div>
      <div class="score-card other-card">
        <div class="score-icon">
          <el-icon><Star /></el-icon>
        </div>
        <div class="score-info">
          <div class="score-label">其他分数</div>
          <div class="score-value">{{ personalScore.scoreOther || 0 }}</div>
        </div>
      </div>
    </div>

    <!-- 标签页 -->
    <div class="main-content">
      <div class="tabs-container">
        <div class="tabs-header">
          <div 
            class="tab-item" 
            :class="{ active: activeTab === 'material' }"
            @click="switchTab('material')"
          >
            <el-icon><Document /></el-icon>
            我的加分审批
          </div>
          <div 
            class="tab-item" 
            :class="{ active: activeTab === 'stat' }"
            @click="switchTab('stat')"
          >
            <el-icon><DataAnalysis /></el-icon>
            综测成绩列表
          </div>
        </div>

        <div class="tab-content">
          <!-- 标签页1：我的加分审批 -->
          <div v-show="activeTab === 'material'" class="tab-pane">
            <!-- 查询表单 -->
            <div class="search-section">
              <div class="search-form">
                <div class="form-item">
                  <label>类型</label>
                  <el-select v-model="materialQueryParams.materialType" placeholder="请选择类型" clearable>
                    <el-option label="德育" value="1" />
                    <el-option label="智育" value="2" />
                    <el-option label="体育" value="3" />
                    <el-option label="其他" value="4" />
                  </el-select>
                </div>
                <div class="form-item">
                  <label>状态</label>
                  <el-select v-model="materialQueryParams.materialStatus" placeholder="请选择状态" clearable>
                    <el-option label="学生已提交" value="0" />
                    <el-option label="教师初审通过" value="1" />
                    <el-option label="教师初审拒绝" value="2" />
                    <el-option label="管理员终审通过" value="3" />
                    <el-option label="管理员终审拒绝" value="4" />
                  </el-select>
                </div>
                <div class="form-actions">
                  <el-button type="primary" @click="handleMaterialQuery">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                  <el-button @click="resetMaterialQuery">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 数据表格 -->
            <div class="table-container">
              <el-table v-loading="materialLoading" :data="materialList" class="custom-table">
                <el-table-column label="申报项目" prop="title" show-overflow-tooltip />
                <el-table-column label="类型" prop="materialType" width="80">
                  <template #default="scope">
                    <dict-tag :options="material_type_options" :value="scope.row.materialType" />
                  </template>
                </el-table-column>
                <el-table-column label="级别" prop="description" show-overflow-tooltip />
                <el-table-column label="加分" prop="finalScore" width="80">
                  <template #default="scope">
                    {{ scope.row.finalScore || scope.row.teacherScore || scope.row.selfScore || 0 }}
                  </template>
                </el-table-column>
                <el-table-column label="提交日期" prop="createTime" width="180" />
                <el-table-column label="状态" prop="materialStatus" width="120">
                  <template #default="scope">
                    <el-tag v-if="scope.row.materialStatus === '0'" type="info">学生已提交</el-tag>
                    <el-tag v-else-if="scope.row.materialStatus === '1'" type="success">教师初审通过</el-tag>
                    <el-tag v-else-if="scope.row.materialStatus === '2'" type="danger">教师初审拒绝</el-tag>
                    <el-tag v-else-if="scope.row.materialStatus === '3'" type="success">管理员终审通过</el-tag>
                    <el-tag v-else-if="scope.row.materialStatus === '4'" type="danger">管理员终审拒绝</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100" fixed="right">
                  <template #default="scope">
                    <el-button link type="primary" @click="handleMaterialDetail(scope.row)">查看详情</el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination-wrapper">
                <pagination
                  v-show="materialTotal > 0"
                  :total="materialTotal"
                  v-model:page="materialQueryParams.pageNum"
                  v-model:limit="materialQueryParams.pageSize"
                  @pagination="getMaterialList"
                />
              </div>
            </div>
          </div>

          <!-- 标签页2：综测成绩列表 -->
          <div v-show="activeTab === 'stat'" class="tab-pane">
            <!-- 查询表单 -->
            <div class="search-section">
              <div class="search-form">
                <div class="form-item">
                  <label>姓名</label>
                  <el-input v-model="statQueryParams.userName" placeholder="请输入学生姓名" clearable />
                </div>
                <div class="form-actions">
                  <el-button type="primary" @click="handleStatQuery">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                  <el-button @click="resetStatQuery">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 数据表格 -->
            <div class="table-container">
              <el-table v-loading="statLoading" :data="statList" class="custom-table">
                <el-table-column label="学号" prop="studentNo" width="120" />
                <el-table-column label="姓名" prop="userName" width="100" />
                <el-table-column label="班级" prop="className" width="120" />
                <el-table-column label="德育" prop="scoreMoralTotal" width="80" />
                <el-table-column label="智育" prop="scoreIntellectualTotal" width="80" />
                <el-table-column label="体育" prop="scorePhysicalTotal" width="80" />
                <el-table-column label="其他" prop="scoreOther" width="80" />
                <el-table-column label="总分" prop="scoreTotal" width="80" />
                <el-table-column label="排名" prop="ranking" width="80" />
                <el-table-column label="操作" width="100" fixed="right">
                  <template #default="scope">
                    <el-button link type="primary" @click="handleStatDetail(scope.row)">查看详情</el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination-wrapper">
                <pagination
                  v-show="statTotal > 0"
                  :total="statTotal"
                  v-model:page="statQueryParams.pageNum"
                  v-model:limit="statQueryParams.pageSize"
                  @pagination="getStatListData"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详情对话框 -->
    <el-dialog title="详情" v-model="detailOpen" width="800px" append-to-body>
      <el-descriptions v-if="detailType === 'material'" :column="2" border>
        <el-descriptions-item label="申报项目">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <dict-tag :options="material_type_options" :value="detailData.materialType" />
        </el-descriptions-item>
        <el-descriptions-item label="材料说明" :span="2">{{ detailData.description }}</el-descriptions-item>
        <el-descriptions-item label="自评加分">{{ detailData.selfScore }}</el-descriptions-item>
        <el-descriptions-item label="教师评分">{{ detailData.teacherScore || '-' }}</el-descriptions-item>
        <el-descriptions-item label="终审分数">{{ detailData.finalScore || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="detailData.materialStatus === '0'" type="info">学生已提交</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '1'" type="success">教师初审通过</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '2'" type="danger">教师初审拒绝</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '3'" type="success">管理员终审通过</el-tag>
          <el-tag v-else-if="detailData.materialStatus === '4'" type="danger">管理员终审拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="教师审核意见" :span="2" v-if="detailData.teacherRemark">
          {{ detailData.teacherRemark }}
        </el-descriptions-item>
        <el-descriptions-item label="管理员审核意见" :span="2" v-if="detailData.adminRemark">
          {{ detailData.adminRemark }}
        </el-descriptions-item>
        <el-descriptions-item label="提交时间" :span="2">{{ detailData.createTime }}</el-descriptions-item>
      </el-descriptions>

      <el-descriptions v-else-if="detailType === 'stat'" :column="2" border>
        <el-descriptions-item label="学号">{{ detailData.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detailData.userName }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
        <el-descriptions-item label="学院">{{ detailData.college }}</el-descriptions-item>
        <el-descriptions-item label="专业">{{ detailData.major }}</el-descriptions-item>
        <el-descriptions-item label="德育基础分">{{ detailData.scoreMoralBase }}</el-descriptions-item>
        <el-descriptions-item label="德育加分">{{ detailData.scoreMoralExtra }}</el-descriptions-item>
        <el-descriptions-item label="德育总分">{{ detailData.scoreMoralTotal }}</el-descriptions-item>
        <el-descriptions-item label="智育基础分">{{ detailData.scoreIntellectualBase }}</el-descriptions-item>
        <el-descriptions-item label="智育加分">{{ detailData.scoreIntellectualExtra }}</el-descriptions-item>
        <el-descriptions-item label="智育总分">{{ detailData.scoreIntellectualTotal }}</el-descriptions-item>
        <el-descriptions-item label="体育基础分">{{ detailData.scorePhysicalBase }}</el-descriptions-item>
        <el-descriptions-item label="体育加分">{{ detailData.scorePhysicalExtra }}</el-descriptions-item>
        <el-descriptions-item label="体育总分">{{ detailData.scorePhysicalTotal }}</el-descriptions-item>
        <el-descriptions-item label="其他分数">{{ detailData.scoreOther }}</el-descriptions-item>
        <el-descriptions-item label="总分">{{ detailData.scoreTotal }}</el-descriptions-item>
        <el-descriptions-item label="排名">{{ detailData.ranking }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="StudentAssessmentScore">
import { ref, onMounted } from 'vue';
import { getPersonalStat, getStatList, type AssessmentStatVO, type AssessmentStatQuery } from '@/api/edu/assessment/stat';
import { listMyMaterial, type AssessmentMaterialVO, type AssessmentMaterialQuery } from '@/api/edu/assessment/material';
import { ElMessage } from 'element-plus';
import { Trophy, Reading, Basketball, Star, Document, DataAnalysis, Search, Refresh } from '@element-plus/icons-vue';

const activeTab = ref('material');
const detailOpen = ref(false);
const detailType = ref('');
const detailData = ref<AssessmentStatVO | AssessmentMaterialVO>({} as AssessmentStatVO | AssessmentMaterialVO);

// 个人分数数据
const personalScore = ref<AssessmentStatVO>({} as AssessmentStatVO);

// 我的加分审批相关数据
const materialList = ref<AssessmentMaterialVO[]>([]);
const materialLoading = ref(false);
const materialTotal = ref(0);
const materialQueryFormRef = ref<ElFormInstance>();
const materialQueryParams = ref<AssessmentMaterialQuery>({
  pageNum: 1,
  pageSize: 10,
  materialType: undefined,
  materialStatus: undefined
});

// 综测成绩列表相关数据
const statList = ref<AssessmentStatVO[]>([]);
const statLoading = ref(false);
const statTotal = ref(0);
const statQueryFormRef = ref<ElFormInstance>();
const statQueryParams = ref<AssessmentStatQuery>({
  pageNum: 1,
  pageSize: 10,
  userName: ''
});

const material_type_options = ref([
  { label: '德育', value: '1' },
  { label: '智育', value: '2' },
  { label: '体育', value: '3' },
  { label: '其他', value: '4' }
]);

/** 获取个人分数 */
function getPersonalScore() {
  getPersonalStat().then(response => {
    personalScore.value = response.data;
  }).catch(() => {
    ElMessage.error('获取个人分数失败');
  });
}

/** 查询我的加分审批列表 */
function getMaterialList() {
  materialLoading.value = true;
  listMyMaterial(materialQueryParams.value).then(response => {
    materialList.value = response.rows;
    materialTotal.value = response.total;
    materialLoading.value = false;
  }).catch(() => {
    materialLoading.value = false;
    ElMessage.error('获取加分审批列表失败');
  });
}

/** 搜索按钮操作 */
function handleMaterialQuery() {
  materialQueryParams.value.pageNum = 1;
  getMaterialList();
}

/** 重置按钮操作 */
function resetMaterialQuery() {
  materialQueryFormRef.value?.resetFields();
  handleMaterialQuery();
}

/** 查询综测成绩列表 */
function getStatListData() {
  statLoading.value = true;
  getStatList(statQueryParams.value).then(response => {
    statList.value = response.rows;
    statTotal.value = response.total;
    statLoading.value = false;
  }).catch(() => {
    statLoading.value = false;
    ElMessage.error('获取综测成绩列表失败');
  });
}

/** 搜索按钮操作 */
function handleStatQuery() {
  statQueryParams.value.pageNum = 1;
  getStatListData();
}

/** 重置按钮操作 */
function resetStatQuery() {
  statQueryParams.value = {
    pageNum: 1,
    pageSize: 10,
    userName: ''
  };
  handleStatQuery();
}

/** 查看材料详情 */
function handleMaterialDetail(row: AssessmentMaterialVO) {
  detailType.value = 'material';
  detailData.value = row;
  detailOpen.value = true;
}

/** 查看成绩详情 */
function handleStatDetail(row: AssessmentStatVO) {
  detailType.value = 'stat';
  detailData.value = row;
  detailOpen.value = true;
}

// 切换标签页
function switchTab(tabName: string) {
  activeTab.value = tabName;
  
  // 根据标签页加载对应数据
  if (tabName === 'material' && materialList.value.length === 0) {
    getMaterialList();
  } else if (tabName === 'stat' && statList.value.length === 0) {
    getStatListData();
  }
}

onMounted(() => {
  getPersonalScore();
  getMaterialList();
  getStatListData();
});
</script>

<style scoped lang="scss">
.assessment-score-container {
  min-height: calc(100vh - 84px);
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
  padding: 24px;
  position: relative;

  // 分数概览区域
  .score-overview {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 32px;

    .score-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
      }

      .score-icon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: white;
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 50%;
          opacity: 0.8;
        }
      }

      .score-info {
        flex: 1;

        .score-label {
          font-size: 14px;
          color: #606266;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .score-value {
          font-size: 32px;
          font-weight: 700;
          color: #303133;
          line-height: 1;
        }
      }
    }

    // 不同类型的分数卡片
    .moral-card {
      .score-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        
        &::before {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
      }
    }

    .intellectual-card {
      .score-icon {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        
        &::before {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }
      }
    }

    .physical-card {
      .score-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        
        &::before {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }
      }
    }

    .other-card {
      .score-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        
        &::before {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }
      }
    }
  }

  // 主内容区域
  .main-content {
    .tabs-container {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

      .tabs-header {
        display: flex;
        background: #fff;
        border-bottom: 2px solid #f0f0f0;

        .tab-item {
          flex: 1;
          padding: 20px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          color: #606266;
          position: relative;

          &:hover {
            color: #409eff;
            background: rgba(64, 158, 255, 0.05);
          }

          &.active {
            color: #409eff;
            font-weight: 600;

            &::after {
              content: '';
              position: absolute;
              bottom: 0;
              left: 0;
              right: 0;
              height: 3px;
              background: linear-gradient(90deg, #409eff 0%, #66b1ff 100%);
              border-radius: 2px 2px 0 0;
            }
          }

          .el-icon {
            font-size: 18px;
          }
        }
      }

      .tab-content {
        padding: 32px;

        .tab-pane {
          .search-section {
            margin-bottom: 24px;
            padding: 24px;
            background: #f8f9fa;
            border-radius: 12px;
            border: 1px solid #e9ecef;

            .search-form {
              display: flex;
              gap: 20px;
              align-items: end;
              flex-wrap: wrap;

              .form-item {
                display: flex;
                flex-direction: column;
                gap: 8px;

                label {
                  font-size: 14px;
                  font-weight: 500;
                  color: #606266;
                }

                .el-select,
                .el-input {
                  width: 200px;
                }
              }

              .form-actions {
                display: flex;
                gap: 12px;
                margin-left: auto;

                .el-button {
                  padding: 10px 20px;
                  border-radius: 8px;
                  font-weight: 500;
                  transition: all 0.3s;

                  &:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
                  }
                }
              }
            }
          }

          .table-container {
            .custom-table {
              width: 100%;
              border-radius: 12px;
              overflow: hidden;
              border: 1px solid #e9ecef;

              :deep(.el-table__header-wrapper) {
                width: 100%;
              }

              :deep(.el-table__header) {
                width: 100% !important;
                
                th {
                  background: #f8f9fa;
                  color: #606266;
                  font-weight: 600;
                  font-size: 14px;
                  padding: 16px 8px;
                  border-bottom: 2px solid #e9ecef;
                  text-align: center;
                  
                  &:first-child {
                    text-align: left;
                  }
                  
                  &:last-child {
                    text-align: center;
                  }
                }
              }

              :deep(.el-table__body-wrapper) {
                width: 100%;
              }

              :deep(.el-table__body) {
                width: 100% !important;
                
                td {
                  padding: 16px 8px;
                  font-size: 14px;
                  text-align: center;
                  
                  &:first-child {
                    text-align: left;
                  }
                  
                  &:last-child {
                    text-align: center;
                  }
                }

                tr {
                  transition: all 0.2s;

                  &:hover {
                    background: #f8f9ff !important;
                  }
                }
              }

              :deep(.el-table__empty-block) {
                padding: 60px 0;
              }

              :deep(.el-table__fixed-right-patch) {
                background: #f8f9fa;
              }
            }

            .pagination-wrapper {
              margin-top: 24px;
              padding: 20px 0;
              display: flex;
              justify-content: center;
            }
          }
        }
      }
    }
  }

  // 标签样式增强
  :deep(.el-tag) {
    border-radius: 6px;
    font-weight: 500;
    padding: 0 12px;
    height: 26px;
    line-height: 24px;
    border: none;

    &.el-tag--primary {
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      color: #fff;
    }

    &.el-tag--success {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      color: #fff;
    }

    &.el-tag--warning {
      background: linear-gradient(135deg, #e6a23c 0%, #f0b95c 100%);
      color: #fff;
    }

    &.el-tag--danger {
      background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      color: #fff;
    }

    &.el-tag--info {
      background: #f4f4f5;
      border: 1px solid #e9e9eb;
      color: #909399;
    }
  }

  // 响应式设计
  @media (max-width: 1200px) {
    .score-overview {
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }
  }

  @media (max-width: 768px) {
    padding: 16px;

    .score-overview {
      grid-template-columns: 1fr;
      gap: 16px;
      margin-bottom: 24px;

      .score-card {
        padding: 20px;
        gap: 16px;

        .score-icon {
          width: 56px;
          height: 56px;
          font-size: 24px;
        }

        .score-info {
          .score-value {
            font-size: 28px;
          }
        }
      }
    }

    .main-content {
      .tabs-container {
        .tabs-header {
          .tab-item {
            padding: 16px 12px;
            font-size: 14px;
          }
        }

        .tab-content {
          padding: 20px;

          .tab-pane {
            .search-section {
              padding: 16px;

              .search-form {
                flex-direction: column;
                align-items: stretch;
                gap: 16px;

                .form-item {
                  .el-select,
                  .el-input {
                    width: 100%;
                  }
                }

                .form-actions {
                  margin-left: 0;
                  justify-content: center;
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>
