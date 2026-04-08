import request from '@/utils/request';
import type { AxiosPromise } from 'axios';

/**
 * 综测统计对象
 */
export interface AssessmentStatVO {
  userId: number | string;
  userName: string;
  studentNo: string;
  className: string;
  college: string;
  major: string;
  scoreMoralBase: number;
  scoreMoralExtra: number;
  scoreMoralTotal: number;
  scoreIntellectualBase: number;
  scoreIntellectualExtra: number;
  scoreIntellectualTotal: number;
  scorePhysicalBase: number;
  scorePhysicalExtra: number;
  scorePhysicalTotal: number;
  scoreOther: number;
  scoreTotal: number;
  ranking: number;
}

/**
 * 综测统计查询对象
 */
export interface AssessmentStatQuery extends PageQuery {
  college?: string;
  major?: string;
  className?: string;
  userName?: string;
}

// 查询综测统计排名列表
export function getRanking(query: AssessmentStatQuery): AxiosPromise<AssessmentStatVO[]> {
  return request({
    url: '/edu/assessment/stat/ranking',
    method: 'get',
    params: query
  });
}

// 查询综测成绩列表
export function getStatList(query: AssessmentStatQuery): AxiosPromise<AssessmentStatVO[]> {
  return request({
    url: '/edu/assessment/stat/ranking',
    method: 'get',
    params: query
  });
}

// 查询个人综测统计
export function getPersonalStat(): AxiosPromise<AssessmentStatVO> {
  return request({
    url: '/edu/assessment/stat/personal',
    method: 'get'
  });
}

// 查询指定用户综测统计
export function getPersonalStatByUserId(userId: number | string): AxiosPromise<AssessmentStatVO> {
  return request({
    url: `/edu/assessment/stat/personal/${userId}`,
    method: 'get'
  });
}

// 导出综测统计
export function exportStat(query: AssessmentStatQuery) {
  return request({
    url: '/edu/assessment/stat/export',
    method: 'post',
    data: query,
    responseType: 'blob'
  });
}

/**
 * 班级统计对象
 */
export interface ClassStatVO {
  className: string;
  studentCount: number;
  avgScoreTotal: number;
  avgScoreMoral: number;
  avgScoreIntellectual: number;
  avgScorePhysical: number;
}

// 查询班级统计数据
export function getClassStat(className: string): AxiosPromise<ClassStatVO> {
  return request({
    url: '/edu/assessment/stat/class',
    method: 'get',
    params: { className }
  });
}

