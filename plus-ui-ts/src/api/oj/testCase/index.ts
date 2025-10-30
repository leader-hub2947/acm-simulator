import request from '@/utils/request';
import type { TestCaseVO, TestCaseForm, TestCaseQuery } from './types';

/**
 * 查询测试用例列表
 */
export function listTestCase(query: TestCaseQuery) {
  return request({
    url: '/edu/testCase/list',
    method: 'get',
    params: query
  });
}

/**
 * 根据题目ID查询测试用例列表
 */
export function listByProblemId(problemId: number) {
  return request<TestCaseVO[]>({
    url: `/edu/testCase/listByProblemId/${problemId}`,
    method: 'get'
  });
}

/**
 * 查询测试用例详细
 */
export function getTestCase(id: number) {
  return request<TestCaseVO>({
    url: `/edu/testCase/${id}`,
    method: 'get'
  });
}

/**
 * 新增测试用例
 */
export function addTestCase(data: TestCaseForm) {
  return request({
    url: '/edu/testCase',
    method: 'post',
    data: data
  });
}

/**
 * 修改测试用例
 */
export function updateTestCase(data: TestCaseForm) {
  return request({
    url: '/edu/testCase',
    method: 'put',
    data: data
  });
}

/**
 * 删除测试用例
 */
export function delTestCase(ids: (number | string)[]) {
  return request({
    url: `/edu/testCase/${ids}`,
    method: 'delete'
  });
}

/**
 * 批量保存测试用例
 */
export function batchSaveTestCase(problemId: number, testCases: TestCaseForm[]) {
  return request({
    url: `/edu/testCase/batchSave/${problemId}`,
    method: 'post',
    data: testCases
  });
}

