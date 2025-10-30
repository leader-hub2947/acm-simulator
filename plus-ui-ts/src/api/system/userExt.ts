import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { UserExtVO, UserExtForm, UserExtQuery } from '@/api/system/types/userExt';

/**
 * 查询用户扩展信息列表
 * @param query
 * @returns {*}
 */
export const listUserExt = (query: UserExtQuery): AxiosPromise<UserExtVO[]> => {
  return request({
    url: '/edu/userExt/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询用户扩展信息详细
 * @param id
 */
export const getUserExt = (id: string | number): AxiosPromise<UserExtVO> => {
  return request({
    url: '/edu/userExt/' + id,
    method: 'get'
  });
};

/**
 * 根据用户ID查询用户扩展信息
 * @param userId
 */
export const getUserExtByUserId = (userId: string | number): AxiosPromise<UserExtVO> => {
  return request({
    url: '/edu/userExt/user/' + userId,
    method: 'get'
  });
};

/**
 * 新增用户扩展信息
 * @param data
 */
export const addUserExt = (data: UserExtForm) => {
  return request({
    url: '/edu/userExt',
    method: 'post',
    data: data
  });
};

/**
 * 修改用户扩展信息
 * @param data
 */
export const updateUserExt = (data: UserExtForm) => {
  return request({
    url: '/edu/userExt',
    method: 'put',
    data: data
  });
};

/**
 * 删除用户扩展信息
 * @param id
 */
export const delUserExt = (id: string | number | Array<string | number>) => {
  return request({
    url: '/edu/userExt/' + id,
    method: 'delete'
  });
};

/**
 * 更新志愿时长
 * @param userId
 * @param hours
 */
export const updateVolunteerHours = (userId: number, hours: number) => {
  return request({
    url: `/edu/userExt/volunteerHours/${userId}/${hours}`,
    method: 'put'
  });
};

/**
 * 计算并更新综测总分
 * @param userId
 */
export const calculateTotalScore = (userId: number) => {
  return request({
    url: `/edu/userExt/calculateScore/${userId}`,
    method: 'put'
  });
};

/**
 * 导出用户扩展信息
 * @param query
 */
export const exportUserExt = (query: UserExtQuery) => {
  return request({
    url: '/edu/userExt/export',
    method: 'post',
    data: query
  });
};

