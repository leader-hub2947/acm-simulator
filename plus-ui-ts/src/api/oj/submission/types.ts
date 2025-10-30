export interface SubmissionVO {
  /**
   * 提交ID
   */
  id: string | number;

  /**
   * 题目ID
   */
  problemId: number;

  /**
   * 题目标题
   */
  problemTitle?: string;

  /**
   * 用户ID
   */
  userId: number;

  /**
   * 考试ID（练习时为NULL）
   */
  examId?: number;

  /**
   * 源代码
   */
  sourceCode?: string;

  /**
   * 编程语言
   */
  language: string;

  /**
   * 提交状态（0等待判题 1判题中 2编译错误 3运行错误 4答案错误 5通过 6超时 7超内存）
   */
  submitStatus: string;

  /**
   * 错误信息
   */
  errorMessage?: string;

  /**
   * 执行时间（毫秒）
   */
  executeTime?: number;

  /**
   * 执行内存（KB）
   */
  executeMemory?: number;

  /**
   * 通过测试用例数
   */
  passCaseCount?: number;

  /**
   * 总测试用例数
   */
  totalCaseCount?: number;

  /**
   * 通过率（百分比）
   */
  passRate?: number;

  /**
   * 得分
   */
  score?: number;

  /**
   * IP地址
   */
  ipAddress?: string;

  /**
   * 提交时间
   */
  createTime?: string;
}

export interface SubmissionQuery extends PageQuery {
  /**
   * 题目ID
   */
  problemId?: number;

  /**
   * 用户ID
   */
  userId?: number;

  /**
   * 考试ID
   */
  examId?: number;

  /**
   * 编程语言
   */
  language?: string;

  /**
   * 提交状态
   */
  submitStatus?: string;
}

export interface SubmitCodeForm {
  /**
   * 题目ID
   */
  problemId: number;

  /**
   * 编程语言
   */
  language: string;

  /**
   * 源代码
   */
  code: string;

  /**
   * 提交类型（1练习 2考试）
   */
  submitType?: string;

  /**
   * 考试ID（考试时必填）
   */
  examId?: number;
}

