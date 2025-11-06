/**
 * 用户统计信息VO
 */
export interface UserStatisticsVO {
  /** 题库总数 */
  totalProblems: number;
  /** 已解决题目数 */
  solvedProblems: number;
  /** 尝试中题目数 */
  attemptedProblems: number;
  /** 总提交次数 */
  totalSubmissions: number;
  /** 通过次数 */
  acceptedSubmissions: number;
  /** 通过率 */
  acceptRate: number;
  /** 知识点掌握情况（JSON） */
  knowledgePointMap?: string;
  /** 最后活跃时间 */
  lastActivityTime?: string;
}

/**
 * 用户题目状态
 */
export interface UserProblemStatusVO {
  /** 题目ID */
  problemId: number;
  /** 用户状态：SOLVED-已解决，ATTEMPTED-尝试中，UNSOLVED-未开始 */
  status: string;
  /** 提交次数 */
  submitCount: number;
  /** 是否通过 */
  isAccepted: boolean;
  /** 最后提交时间 */
  lastSubmitTime?: string;
}

