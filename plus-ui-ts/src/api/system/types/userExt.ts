export interface UserExtVO {
  /**
   * 主键
   */
  id: string | number;

  /**
   * 用户ID
   */
  userId: string | number;

  /**
   * 用户账号
   */
  userName: string;

  /**
   * 学院
   */
  college: string;

  /**
   * 专业
   */
  major: string;

  /**
   * 班级
   */
  className: string;

  /**
   * 学号/工号
   */
  studentNo: string;

  /**
   * 姓名
   */
  name: string;

  /**
   * 职称（教师）或班委职务（学生）
   */
  jobTitle: string;

  /**
   * 志愿时长要求（小时）
   */
  volunteerRequired: number;

  /**
   * 已完成志愿时长（小时）
   */
  volunteerCompleted: number;

  /**
   * 德育基础分
   */
  scoreMoralBase: number;

  /**
   * 德育附加分
   */
  scoreMoralExtra: number;

  /**
   * 智育基础分
   */
  scoreIntellectualBase: number;

  /**
   * 智育附加分
   */
  scoreIntellectualExtra: number;

  /**
   * 体育基础分
   */
  scorePhysicalBase: number;

  /**
   * 体育附加分
   */
  scorePhysicalExtra: number;

  /**
   * 其他加分
   */
  scoreOther: number;

  /**
   * 综测总分
   */
  scoreTotal: number;

  /**
   * 创建时间
   */
  createTime: string;
}

export interface UserExtForm {
  /**
   * 主键
   */
  id?: string | number;

  /**
   * 用户ID
   */
  userId?: string | number;

  /**
   * 学院
   */
  college?: string;

  /**
   * 专业
   */
  major?: string;

  /**
   * 班级
   */
  className?: string;

  /**
   * 学号/工号
   */
  studentNo?: string;

  /**
   * 姓名
   */
  name?: string;

  /**
   * 职称（教师）或班委职务（学生）
   */
  jobTitle?: string;

  /**
   * 志愿时长要求（小时）
   */
  volunteerRequired?: number;

  /**
   * 已完成志愿时长（小时）
   */
  volunteerCompleted?: number;

  /**
   * 德育基础分
   */
  scoreMoralBase?: number;

  /**
   * 德育附加分
   */
  scoreMoralExtra?: number;

  /**
   * 智育基础分
   */
  scoreIntellectualBase?: number;

  /**
   * 智育附加分
   */
  scoreIntellectualExtra?: number;

  /**
   * 体育基础分
   */
  scorePhysicalBase?: number;

  /**
   * 体育附加分
   */
  scorePhysicalExtra?: number;

  /**
   * 其他加分
   */
  scoreOther?: number;

  /**
   * 综测总分
   */
  scoreTotal?: number;
}

export interface UserExtQuery extends PageQuery {
  /**
   * 用户ID
   */
  userId?: string | number;

  /**
   * 学院
   */
  college?: string;

  /**
   * 专业
   */
  major?: string;

  /**
   * 班级
   */
  className?: string;

  /**
   * 学号/工号
   */
  studentNo?: string;

  /**
   * 姓名
   */
  name?: string;

  /**
   * 日期范围参数
   */
  params?: any;
}

/**
 * PageQuery分页查询对象
 */
export interface PageQuery {
  /**
   * 分页大小
   */
  pageSize?: number;
  /**
   * 当前页数
   */
  pageNum?: number;
  /**
   * 排序列
   */
  orderByColumn?: string;
  /**
   * 排序的方向desc或者asc
   */
  isAsc?: string;
  /**
   * 当前记录起始索引 默认值
   */
  pageNo?: number;
}

