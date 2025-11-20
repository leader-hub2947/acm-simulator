import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { ProblemFavoriteVO, ProblemFavoriteQuery } from './types';
import { ProblemVO, ProblemQuery } from '../problem/types';

/**
 * 查询收藏题目列表
 * @param query
 */
export const listFavoriteProblem = (query: ProblemQuery): AxiosPromise<ProblemVO[]> => {
  return request({
    url: '/edu/favorite/list',
    method: 'get',
    params: query
  });
};

/**
 * 检查题目是否已收藏
 * @param problemId
 */
export const checkFavorite = (problemId: number): AxiosPromise<boolean> => {
  return request({
    url: '/edu/favorite/check/' + problemId,
    method: 'get'
  });
};

/**
 * 收藏题目
 * @param problemId
 */
export const addFavorite = (problemId: number) => {
  return request({
    url: '/edu/favorite',
    method: 'post',
    data: { problemId }
  });
};

/**
 * 取消收藏题目
 * @param problemId
 */
export const removeFavorite = (problemId: number) => {
  return request({
    url: '/edu/favorite/' + problemId,
    method: 'delete'
  });
};

/**
 * 批量查询题目收藏状态
 * @param problemIds
 */
export const batchCheckFavorite = (problemIds: number[]): AxiosPromise<Record<number, boolean>> => {
  return request({
    url: '/edu/favorite/batchCheck',
    method: 'post',
    data: { problemIds }
  });
};

