import request from '@/utils/request';
import type { AxiosPromise } from 'axios';
import type {
  VolunteerActivityVO,
  VolunteerActivityForm,
  VolunteerActivityQuery,
  VolunteerRegistrationVO,
  VolunteerRegistrationForm,
  VolunteerRegistrationQuery,
  VolunteerHoursVO,
  VolunteerFinishedRecordVO
} from './types';

// ==================== 志愿活动 API ====================

/**
 * 查询志愿活动列表
 */
export function listActivity(query: VolunteerActivityQuery): AxiosPromise<VolunteerActivityVO[]> {
  return request({
    url: '/edu/volunteer/activity/list',
    method: 'get',
    params: query
  });
}

/**
 * 查询志愿活动详细
 */
export function getActivity(id: string | number): AxiosPromise<VolunteerActivityVO> {
  return request({
    url: '/edu/volunteer/activity/' + id,
    method: 'get'
  });
}

/**
 * 新增志愿活动
 */
export function addActivity(data: VolunteerActivityForm) {
  return request({
    url: '/edu/volunteer/activity',
    method: 'post',
    data: data
  });
}

/**
 * 修改志愿活动
 */
export function updateActivity(data: VolunteerActivityForm) {
  return request({
    url: '/edu/volunteer/activity',
    method: 'put',
    data: data
  });
}

/**
 * 删除志愿活动
 */
export function delActivity(id: string | number | Array<string | number>) {
  return request({
    url: '/edu/volunteer/activity/' + id,
    method: 'delete'
  });
}

/**
 * 更新活动状态
 */
export function updateActivityStatus(id: string | number, status: string) {
  return request({
    url: `/edu/volunteer/activity/status/${id}/${status}`,
    method: 'put'
  });
}

/**
 * 获取可报名的活动列表（学生端）
 */
export function listAvailableActivity(query: PageQuery): AxiosPromise<VolunteerActivityVO[]> {
  return request({
    url: '/edu/volunteer/activity/available',
    method: 'get',
    params: query
  });
}

/**
 * 导出志愿活动
 */
export function exportActivity(query: VolunteerActivityQuery) {
  return request({
    url: '/edu/volunteer/activity/export',
    method: 'post',
    params: query
  });
}

// ==================== 志愿活动报名 API ====================

/**
 * 查询志愿活动报名列表
 */
export function listRegistration(query: VolunteerRegistrationQuery): AxiosPromise<VolunteerRegistrationVO[]> {
  return request({
    url: '/edu/volunteer/registration/list',
    method: 'get',
    params: query
  });
}

/**
 * 查询志愿活动报名详细
 */
export function getRegistration(id: string | number): AxiosPromise<VolunteerRegistrationVO> {
  return request({
    url: '/edu/volunteer/registration/' + id,
    method: 'get'
  });
}

/**
 * 新增志愿活动报名
 */
export function addRegistration(data: VolunteerRegistrationForm) {
  return request({
    url: '/edu/volunteer/registration',
    method: 'post',
    data: data
  });
}

/**
 * 修改志愿活动报名
 */
export function updateRegistration(data: VolunteerRegistrationForm) {
  return request({
    url: '/edu/volunteer/registration',
    method: 'put',
    data: data
  });
}

/**
 * 删除志愿活动报名
 */
export function delRegistration(id: string | number | Array<string | number>) {
  return request({
    url: '/edu/volunteer/registration/' + id,
    method: 'delete'
  });
}

/**
 * 学生报名活动
 */
export function registerActivity(activityId: string | number) {
  return request({
    url: `/edu/volunteer/registration/register/${activityId}`,
    method: 'post'
  });
}

/**
 * 学生取消报名
 */
export function cancelRegistration(activityId: string | number, reason: string) {
  return request({
    url: `/edu/volunteer/registration/cancel/${activityId}`,
    method: 'post',
    params: { reason }
  });
}

/**
 * 审核报名申请
 */
export function auditRegistration(id: string | number, status: string, auditReason?: string) {
  return request({
    url: `/edu/volunteer/registration/audit/${id}`,
    method: 'put',
    params: { status, auditReason }
  });
}

/**
 * 更新实际参与时长
 */
export function updateDuration(id: string | number, duration: number, isParticipated: string) {
  return request({
    url: `/edu/volunteer/registration/duration/${id}`,
    method: 'put',
    params: { duration, isParticipated }
  });
}

/**
 * 批量设置实际参与时长
 */
export function batchUpdateDuration(activityId: string | number, duration: number) {
  return request({
    url: `/edu/volunteer/registration/batchDuration/${activityId}`,
    method: 'post',
    params: { duration }
  });
}

/**
 * 查询我的报名记录
 */
export function listMyRegistration(query: PageQuery): AxiosPromise<VolunteerRegistrationVO[]> {
  return request({
    url: '/edu/volunteer/registration/my',
    method: 'get',
    params: query
  });
}

/**
 * 查询待审核的报名列表
 */
export function listPendingAudit(query: PageQuery): AxiosPromise<VolunteerRegistrationVO[]> {
  return request({
    url: '/edu/volunteer/registration/pending',
    method: 'get',
    params: query
  });
}

/**
 * 导出志愿活动报名
 */
export function exportRegistration(query: VolunteerRegistrationQuery) {
  return request({
    url: '/edu/volunteer/registration/export',
    method: 'post',
    params: query
  });
}

/**
 * 获取当前用户志愿时长信息
 */
export function getVolunteerHours(): AxiosPromise<VolunteerHoursVO> {
  return request({
    url: '/edu/volunteer/activity/getVolunteerHours',
    method: 'get'
  });
}

/**
 * 获取已完成的志愿记录（时间轴展示）
 */
export function listFinishedRecords(): AxiosPromise<VolunteerFinishedRecordVO[]> {
  return request({
    url: '/edu/volunteer/registration/finished',
    method: 'get'
  });
}

