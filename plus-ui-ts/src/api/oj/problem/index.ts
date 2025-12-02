import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { ProblemVO, ProblemQuery, ProblemForm, TestCaseVO, TestCaseQuery, TestCaseForm } from './types';

/**
 * 查询题目列表
 * @param query
 */
export const listProblem = (query: ProblemQuery): AxiosPromise<ProblemVO[]> => {
  return request({
    url: '/edu/problem/list',
    method: 'get',
    params: query
  });
};

/**
 * 获取题目详情
 * @param id
 */
export const getProblem = (id: string | number): AxiosPromise<ProblemVO> => {
  return request({
    url: '/edu/problem/' + id,
    method: 'get'
  });
};

/**
 * 获取题目详情（包含测试用例）
 * @param id
 */
export const getProblemDetail = (id: string | number): AxiosPromise<ProblemVO> => {
  return request({
    url: '/edu/problem/detail/' + id,
    method: 'get'
  });
};

/**
 * 新增题目
 */
export const addProblem = (data: ProblemForm) => {
  return request({
    url: '/edu/problem',
    method: 'post',
    data: data
  });
};

/**
 * 修改题目
 */
export const updateProblem = (data: ProblemForm) => {
  return request({
    url: '/edu/problem',
    method: 'put',
    data: data
  });
};

/**
 * 删除题目
 * @param id 题目ID
 */
export const delProblem = (id: Array<string | number> | string | number) => {
  return request({
    url: '/edu/problem/' + id,
    method: 'delete'
  });
};

/**
 * 导出题目
 */
export const exportProblem = (query: ProblemQuery) => {
  return request({
    url: '/edu/problem/export',
    method: 'post',
    data: query
  });
};

/**
 * 审核题目
 * @param id 题目ID
 * @param status 审核状态（1已通过 2已拒绝）
 * @param auditReason 审核意见
 */
export const auditProblem = (id: string | number, status: string, auditReason?: string) => {
  return request({
    url: '/edu/problem/audit/' + id,
    method: 'put',
    params: {
      status,
      auditReason
    }
  });
};

/**
 * 申请题目入库（将状态从2改为0）
 * @param ids 题目ID数组
 */
export const applyToSystem = (ids: Array<string | number>) => {
  return request({
    url: '/edu/problem/apply',
    method: 'put',
    data: ids
  });
};

// ==================== 测试用例相关 ====================

/**
 * 查询测试用例列表
 * @param query
 */
export const listTestCase = (query: TestCaseQuery): AxiosPromise<TestCaseVO[]> => {
  return request({
    url: '/edu/testCase/list',
    method: 'get',
    params: query
  });
};

/**
 * 根据题目ID查询测试用例列表
 * @param problemId
 */
export const listTestCaseByProblemId = (problemId: string | number): AxiosPromise<TestCaseVO[]> => {
  return request({
    url: '/edu/testCase/listByProblemId/' + problemId,
    method: 'get'
  });
};

/**
 * 获取测试用例详情
 * @param id
 */
export const getTestCase = (id: string | number): AxiosPromise<TestCaseVO> => {
  return request({
    url: '/edu/testCase/' + id,
    method: 'get'
  });
};

/**
 * 新增测试用例
 */
export const addTestCase = (data: TestCaseForm) => {
  return request({
    url: '/edu/testCase',
    method: 'post',
    data: data
  });
};

/**
 * 修改测试用例
 */
export const updateTestCase = (data: TestCaseForm) => {
  return request({
    url: '/edu/testCase',
    method: 'put',
    data: data
  });
};

/**
 * 删除测试用例
 * @param id 测试用例ID
 */
export const delTestCase = (id: Array<string | number> | string | number) => {
  return request({
    url: '/edu/testCase/' + id,
    method: 'delete'
  });
};

/**
 * 批量保存测试用例
 * @param problemId 题目ID
 * @param testCases 测试用例列表
 */
export const batchSaveTestCase = (problemId: string | number, testCases: TestCaseForm[]) => {
  return request({
    url: '/edu/testCase/batchSave/' + problemId,
    method: 'post',
    data: testCases
  });
};

// ==================== 收藏相关 ====================

/**
 * 获取用户收藏的题目列表
 * @param query
 */
export const listCollectedProblems = (query: ProblemQuery): AxiosPromise<ProblemVO[]> => {
  return request({
    url: '/edu/favorite/list',
    method: 'get',
    params: query
  });
};

/**
 * 收藏题目
 * @param problemId 题目ID
 */
export const collectProblem = (problemId: string | number) => {
  return request({
    url: '/edu/favorite',
    method: 'post',
    data: { problemId }
  });
};

/**
 * 取消收藏题目
 * @param problemId 题目ID
 */
export const uncollectProblem = (problemId: string | number) => {
  return request({
    url: '/edu/favorite/' + problemId,
    method: 'delete'
  });
};

/**
 * 检查题目是否已收藏
 * @param problemId 题目ID
 */
export const checkFavorite = (problemId: string | number): AxiosPromise<boolean> => {
  return request({
    url: '/edu/favorite/check/' + problemId,
    method: 'get'
  });
};

/**
 * 批量查询题目收藏状态
 * @param problemIds 题目ID数组
 */
export const batchCheckFavorite = (problemIds: (string | number)[]): AxiosPromise<Record<string, boolean>> => {
  return request({
    url: '/edu/favorite/batchCheck',
    method: 'post',
    data: { problemIds }
  });
};

