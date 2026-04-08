import request from '@/utils/request';
import type { AxiosPromise } from 'axios';
import type { ForumPostVO, ForumPostForm, ForumPostQuery } from './types';

/**
 * 查询论坛帖子列表
 * @param query 查询参数
 */
export function listForumPost(query?: ForumPostQuery): AxiosPromise<ForumPostVO[]> {
  return request({
    url: '/forum/post/list',
    method: 'get',
    params: query
  });
}

/**
 * 查询论坛帖子详细
 * @param id 帖子ID
 */
export function getForumPost(id: string | number): AxiosPromise<ForumPostVO> {
  return request({
    url: `/forum/post/${id}`,
    method: 'get'
  });
}

/**
 * 新增论坛帖子
 * @param data 帖子数据
 */
export function addForumPost(data: ForumPostForm): AxiosPromise<void> {
  return request({
    url: '/forum/post',
    method: 'post',
    data: data
  });
}

/**
 * 修改论坛帖子
 * @param data 帖子数据
 */
export function updateForumPost(data: ForumPostForm): AxiosPromise<void> {
  return request({
    url: '/forum/post',
    method: 'put',
    data: data
  });
}

/**
 * 删除论坛帖子
 * @param ids 帖子ID数组
 */
export function delForumPost(ids: string | number | Array<string | number>): AxiosPromise<void> {
  return request({
    url: `/forum/post/${ids}`,
    method: 'delete'
  });
}

/**
 * 帖子点赞/取消点赞
 * @param id 帖子ID
 */
export function togglePostLike(id: string | number): AxiosPromise<void> {
  return request({
    url: `/forum/post/like/${id}`,
    method: 'post'
  });
}

/**
 * 置顶/取消置顶
 * @param id 帖子ID
 * @param isTop 是否置顶
 */
export function setPostTop(id: string | number, isTop: string): AxiosPromise<void> {
  return request({
    url: `/forum/post/top/${id}`,
    method: 'put',
    params: { isTop }
  });
}

/**
 * 设置精华/取消精华
 * @param id 帖子ID
 * @param isEssence 是否精华
 */
export function setPostEssence(id: string | number, isEssence: string): AxiosPromise<void> {
  return request({
    url: `/forum/post/essence/${id}`,
    method: 'put',
    params: { isEssence }
  });
}

/**
 * 锁定/解锁帖子
 * @param id 帖子ID
 * @param status 状态
 */
export function setPostStatus(id: string | number, status: string): AxiosPromise<void> {
  return request({
    url: `/forum/post/status/${id}`,
    method: 'put',
    params: { status }
  });
}

/**
 * 导出论坛帖子
 * @param query 查询参数
 */
export function exportForumPost(query?: ForumPostQuery): AxiosPromise<any> {
  return request({
    url: '/forum/post/export',
    method: 'post',
    data: query
  });
}

/**
 * 获取热门帖子列表
 * @param limit 数量限制
 */
export function getHotPosts(limit?: number): AxiosPromise<any> {
  return request({
    url: '/forum/post/hot',
    method: 'get',
    params: { limit: limit || 10 }
  });
}

/**
 * 获取标签云数据
 * @param limit 数量限制
 */
export function getTagCloud(limit?: number): AxiosPromise<any> {
  return request({
    url: '/forum/post/tags/cloud',
    method: 'get',
    params: { limit: limit || 20 }
  });
}

/**
 * 获取今日发帖数量
 */
export function getTodayPostCount(): AxiosPromise<number> {
  return request({
    url: '/forum/post/today/count',
    method: 'get'
  });
}

