import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { UserStatisticsVO } from './types';

/**
 * 获取当前用户的学习统计信息
 */
export const getUserStatistics = (): AxiosPromise<UserStatisticsVO> => {
  return request({
    url: '/edu/statistics/user',
    method: 'get'
  });
};

/**
 * 获取用户题目状态列表
 * @param userId 用户ID（可选，默认当前用户）
 */
export const getUserProblemStatus = (userId?: number): AxiosPromise<any> => {
  return request({
    url: '/edu/statistics/problemStatus',
    method: 'get',
    params: { userId }
  });
};

