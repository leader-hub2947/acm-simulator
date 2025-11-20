export interface ExamVO {
  /**
   * 考试ID
   */
  id: string | number;

  /**
   * 考试标题
   */
  title: string;

  /**
   * 考试说明
   */
  description?: string;

  /**
   * 考试类型（1练习 2考试 3竞赛）
   */
  examType: string;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;

  /**
   * 考试时长（分钟）
   */
  duration?: number;

  /**
   * 总分
   */
  totalScore?: number;

  /**
   * 及格分数
   */
  passScore?: number;

  /**
   * 考试状态（0未开始 1进行中 2已结束）
   */
  examStatus?: string;

  /**
   * 是否公开（0否 1是）
   */
  isPublic?: string;

  /**
   * 允许查看答案（0否 1是）
   */
  allowViewAnswer?: string;

  /**
   * 创建者ID（教师）
   */
  creatorId?: number;

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface ExamForm {
  /**
   * 考试ID
   */
  id?: string | number;

  /**
   * 考试标题
   */
  title: string;

  /**
   * 考试说明
   */
  description?: string;

  /**
   * 考试类型（1练习 2考试 3竞赛）
   */
  examType: string;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;

  /**
   * 考试时长（分钟）
   */
  duration?: number;

  /**
   * 总分
   */
  totalScore?: number;

  /**
   * 及格分数
   */
  passScore?: number;

  /**
   * 是否公开（0否 1是）
   */
  isPublic?: string;

  /**
   * 允许查看答案（0否 1是）
   */
  allowViewAnswer?: string;

  /**
   * 备注
   */
  remark?: string;
}

export interface ExamQuery extends PageQuery {
  /**
   * 考试标题
   */
  title?: string;

  /**
   * 考试类型
   */
  examType?: string;

  /**
   * 考试状态
   */
  examStatus?: string;

  /**
   * 创建者ID
   */
  creatorId?: number;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;
}

export interface ExamProblemVO {
  /**
   * ID
   */
  id: string | number;

  /**
   * 考试ID
   */
  examId: number;

  /**
   * 题目ID
   */
  problemId: number;

  /**
   * 题目分值
   */
  score: number;

  /**
   * 排序顺序
   */
  sortOrder?: number;

  /**
   * 题目标题（关联查询）
   */
  problemTitle?: string;

  /**
   * 题目难度（关联查询）
   */
  problemDifficulty?: number;
}

export interface ExamStudentVO {
  /**
   * ID
   */
  id: string | number;

  /**
   * 考试ID
   */
  examId: number;

  /**
   * 学生用户ID
   */
  userId: number;

  /**
   * 考试总分
   */
  totalScore?: number;

  /**
   * 排名
   */
  ranking?: number;

  /**
   * 考试状态（0未开始 1进行中 2已提交）
   */
  examStatus?: string;

  /**
   * 开始答题时间
   */
  startTime?: string;

  /**
   * 提交时间
   */
  submitTime?: string;

  /**
   * 用户账号（关联查询）
   */
  userName?: string;

  /**
   * 学号（关联查询）
   */
  studentNo?: string;

  /**
   * 班级（关联查询）
   */
  className?: string;

  /**
   * 学生真实姓名（关联查询）
   */
  name?: string;
}

/**
 * 学生考试列表视图对象
 */
export interface StudentExamVO extends ExamVO {
  /**
   * 题目数量
   */
  problemCount?: number;

  /**
   * 创建者姓名（出题教师）
   */
  creatorName?: string;

  /**
   * 学生考试状态（0未开始 1进行中 2已提交）
   */
  studentExamStatus?: string;

  /**
   * 学生得分
   */
  studentScore?: number;

  /**
   * 学生开始时间
   */
  studentStartTime?: string;

  /**
   * 学生提交时间
   */
  studentSubmitTime?: string;
}

