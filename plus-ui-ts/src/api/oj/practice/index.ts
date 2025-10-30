import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { ProblemVO, ProblemQuery } from '../problem/types';
import { SubmissionVO, SubmissionQuery, SubmissionForm } from './types';

/**
 * 查询练习题目列表（仅显示已通过审核的系统题库）
 * @param query
 */
export const listPracticeProblems = (query: ProblemQuery): AxiosPromise<ProblemVO[]> => {
  return request({
    url: '/edu/practice/problems',
    method: 'get',
    params: query
  });
};

/**
 * 获取练习题目详情
 * @param id
 */
export const getPracticeProblemDetail = (id: string | number): AxiosPromise<ProblemVO> => {
  return request({
    url: '/edu/practice/problem/' + id,
    method: 'get'
  });
};

/**
 * 提交练习代码
 * @param data 提交信息
 */
export const submitPracticeCode = (data: SubmissionForm): AxiosPromise<number> => {
  return request({
    url: '/edu/practice/submit',
    method: 'post',
    data: data
  });
};

/**
 * 获取提交结果
 * @param id 提交ID
 */
export const getSubmissionResult = (id: string | number): AxiosPromise<SubmissionVO> => {
  return request({
    url: '/edu/practice/submission/' + id,
    method: 'get'
  });
};

/**
 * 获取我的提交记录
 * @param problemId 题目ID（可选）
 * @param query 分页查询参数
 */
export const getMySubmissions = (problemId?: string | number, query?: ProblemQuery): AxiosPromise<SubmissionVO[]> => {
  return request({
    url: '/edu/practice/mysubmissions',
    method: 'get',
    params: {
      problemId,
      ...query
    }
  });
};

/**
 * 保存代码草稿（不判题）
 * @param data 提交信息
 */
export const saveDraft = (data: SubmissionForm): AxiosPromise<void> => {
  return request({
    url: '/edu/practice/saveDraft',
    method: 'post',
    data: data
  });
};

/**
 * 获取用户最近的代码
 * @param problemId 题目ID
 * @param language 编程语言
 */
export const getLatestCode = (problemId: string | number, language: string): AxiosPromise<string> => {
  return request({
    url: `/edu/practice/latestCode/${problemId}/${language}`,
    method: 'get'
  });
};

