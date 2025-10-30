import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SubmissionVO, SubmissionQuery, SubmissionForm } from '../practice/types';

/**
 * 查询提交记录列表
 * @param query
 */
export const listSubmission = (query: SubmissionQuery): AxiosPromise<SubmissionVO[]> => {
  return request({
    url: '/edu/submission/list',
    method: 'get',
    params: query
  });
};

/**
 * 获取提交记录详情
 * @param id
 */
export const getSubmission = (id: string | number): AxiosPromise<SubmissionVO> => {
  return request({
    url: '/edu/submission/' + id,
    method: 'get'
  });
};

/**
 * 提交代码并判题
 * @param data 提交信息
 */
export const submitCode = (data: SubmissionForm): AxiosPromise<number> => {
  return request({
    url: '/edu/submission/submit',
    method: 'post',
    data: data
  });
};

/**
 * 删除提交记录
 * @param id 提交记录ID
 */
export const delSubmission = (id: Array<string | number> | string | number) => {
  return request({
    url: '/edu/submission/' + id,
    method: 'delete'
  });
};

/**
 * 导出提交记录
 */
export const exportSubmission = (query: SubmissionQuery) => {
  return request({
    url: '/edu/submission/export',
    method: 'post',
    data: query
  });
};

/**
 * 查询用户在指定题目的提交记录
 * @param problemId 题目ID
 * @param userId 用户ID
 */
export const getUserSubmissions = (problemId: string | number, userId: string | number): AxiosPromise<SubmissionVO[]> => {
  return request({
    url: `/edu/submission/user/${problemId}/${userId}`,
    method: 'get'
  });
};

