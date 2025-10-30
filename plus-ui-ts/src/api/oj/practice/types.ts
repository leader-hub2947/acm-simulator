import { BaseEntity, PageQuery } from '@/api/types';

/**
 * 提交记录查询对象类型
 */
export interface SubmissionQuery extends PageQuery {
  problemId?: number;
  userId?: number;
  language?: string;
  status?: string;
  submitType?: string;
  examId?: number;
}

/**
 * 提交记录返回对象
 */
export interface SubmissionVO extends BaseEntity {
  id: number;
  problemId: number;
  problemTitle?: string;
  userId: number;
  userName?: string;
  language: string;
  code: string;
  status: string;
  errorMessage?: string;
  runTime?: number;
  runMemory?: number;
  passedCases?: number;
  totalCases?: number;
  score?: number;
  submitType?: string;
  examId?: number;
  judgeDetail?: string;
  remark?: string;
}

/**
 * 提交记录表单类型
 */
export interface SubmissionForm {
  id?: number;
  problemId: number;
  userId?: number;
  language: string;
  code: string;
  submitType?: string;
  examId?: number;
  remark?: string;
}

/**
 * 判题结果对象
 */
export interface JudgeResultVO {
  status: string;
  errorMessage?: string;
  runTime?: number;
  runMemory?: number;
  passedCases?: number;
  totalCases?: number;
  score?: number;
  testCaseResults?: TestCaseResultVO[];
}

/**
 * 测试用例结果对象
 */
export interface TestCaseResultVO {
  testCaseId: number;
  caseIndex: number;
  status: string;
  runTime?: number;
  runMemory?: number;
  inputData?: string;
  expectedOutput?: string;
  actualOutput?: string;
  score?: number;
  errorMessage?: string;
}

/**
 * 代码语言选项
 */
export const LANGUAGE_OPTIONS = [
  { label: 'Java', value: 'java' },
  { label: 'Python', value: 'python' },
  { label: 'C++', value: 'cpp' },
  { label: 'C', value: 'c' }
];

/**
 * 判题状态映射
 */
export const JUDGE_STATUS_MAP: Record<string, { label: string; type: string }> = {
  '0': { label: '待判题', type: 'info' },
  '1': { label: '判题中', type: 'warning' },
  '2': { label: '通过', type: 'success' },
  '3': { label: '错误', type: 'danger' },
  '4': { label: '超时', type: 'danger' },
  '5': { label: '内存超限', type: 'danger' },
  '6': { label: '编译错误', type: 'danger' },
  '7': { label: '运行错误', type: 'danger' },
  '8': { label: '系统错误', type: 'danger' }
};

