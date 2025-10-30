import { BaseEntity, PageQuery } from '@/api/types';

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

