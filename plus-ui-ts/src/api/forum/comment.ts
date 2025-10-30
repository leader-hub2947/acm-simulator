import request from '@/utils/request';
import type { AxiosPromise } from 'axios';
import type { ForumCommentVO, ForumCommentForm, ForumCommentQuery } from './types';

/**
 * 查询论坛评论列表
 * @param query 查询参数
 */
export function listForumComment(query?: ForumCommentQuery): AxiosPromise<ForumCommentVO[]> {
  return request({
    url: '/forum/comment/list',
    method: 'get',
    params: query
  });
}

/**
 * 根据帖子ID查询评论列表（树形结构）
 * @param postId 帖子ID
 * @param query 查询参数
 */
export function listCommentByPostId(postId: string | number, query?: any): AxiosPromise<ForumCommentVO[]> {
  return request({
    url: `/forum/comment/post/${postId}`,
    method: 'get',
    params: query
  });
}

/**
 * 查询论坛评论详细
 * @param id 评论ID
 */
export function getForumComment(id: string | number): AxiosPromise<ForumCommentVO> {
  return request({
    url: `/forum/comment/${id}`,
    method: 'get'
  });
}

/**
 * 新增论坛评论
 * @param data 评论数据
 */
export function addForumComment(data: ForumCommentForm): AxiosPromise<void> {
  return request({
    url: '/forum/comment',
    method: 'post',
    data: data
  });
}

/**
 * 修改论坛评论
 * @param data 评论数据
 */
export function updateForumComment(data: ForumCommentForm): AxiosPromise<void> {
  return request({
    url: '/forum/comment',
    method: 'put',
    data: data
  });
}

/**
 * 删除论坛评论
 * @param ids 评论ID数组
 */
export function delForumComment(ids: string | number | Array<string | number>): AxiosPromise<void> {
  return request({
    url: `/forum/comment/${ids}`,
    method: 'delete'
  });
}

/**
 * 评论点赞/取消点赞
 * @param id 评论ID
 */
export function toggleCommentLike(id: string | number): AxiosPromise<void> {
  return request({
    url: `/forum/comment/like/${id}`,
    method: 'post'
  });
}

