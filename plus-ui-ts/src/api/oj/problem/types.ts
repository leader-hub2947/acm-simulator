/**
 * 题目查询对象类型
 */
export interface ProblemQuery extends PageQuery {
  title?: string;
  difficulty?: number;
  problemType?: string;
  status?: string;
  creatorId?: number;
  knowledgeIds?: number[];  // 知识点ID数组，用于筛选
  knowledgeTag?: string;    // 知识点标签名称，用于前端搜索
  label?: boolean;          // 标识为教师的查询参数
}

/**
 * 题目返回对象
 */
export interface ProblemVO extends BaseEntity {
  id: number;
  title: string;
  description?: string;
  inputFormat?: string;
  outputFormat?: string;
  sampleInput?: string;
  sampleOutput?: string;
  hint?: string;
  difficulty?: number;
  timeLimit?: number;
  memoryLimit?: number;
  submitCount?: number;
  acceptCount?: number;
  acceptRate?: number;
  problemType?: string;
  creatorId?: number;
  status?: string;
  auditUserId?: number;
  auditReason?: string;
  auditTime?: string;
  remark?: string;
  testCases?: TestCaseVO[];
  knowledgeTags?: string[];  // 知识点标签名称列表
  userStatus?: 'accepted' | 'attempted' | null;  // 用户对该题的状态：已通过/已尝试/未尝试
  isCollected?: boolean;  // 是否已收藏
  collectTime?: string;   // 收藏时间
}

/**
 * 题目表单类型
 */
export interface ProblemForm {
  id?: number;
  title: string;
  description?: string;
  inputFormat?: string;
  outputFormat?: string;
  sampleInput?: string;
  sampleOutput?: string;
  hint?: string;
  difficulty?: number;
  timeLimit?: number;
  memoryLimit?: number;
  problemType?: string;
  status?: string;  // 题目状态（0待审核 1已通过 2已拒绝/未发起审核）
  remark?: string;
  testCases?: TestCaseForm[];
  knowledgeIds?: number[];  // 关联的知识点ID数组
  knowledgeTags?: string[];  // 知识点标签名称数组
}

/**
 * 测试用例查询对象类型
 */
export interface TestCaseQuery extends PageQuery {
  problemId?: number;
  isSample?: string;
}

/**
 * 测试用例返回对象
 */
export interface TestCaseVO extends BaseEntity {
  id?: number;
  problemId: number;
  inputData: string;
  outputData: string;
  isSample?: string;
  score?: number;
  sortOrder?: number;
}

/**
 * 测试用例表单类型
 */
export interface TestCaseForm {
  id?: number;
  problemId?: number;
  inputData: string;
  outputData: string;
  isSample?: string;
  score?: number;
  sortOrder?: number;
}

/**
 * 审核题目请求对象
 */
export interface AuditProblemRequest {
  id: number;
  status: string;
  auditReason?: string;
}

