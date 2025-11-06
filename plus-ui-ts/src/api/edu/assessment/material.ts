import request from '@/utils/request';
import type { AxiosPromise } from 'axios';

/**
 * 综测材料对象
 */
export interface AssessmentMaterialVO {
  id: number | string;
  userId: number | string;
  userName: string;
  studentNo: string;
  className: string;
  materialType: string;
  title: string;
  description: string;
  fileUrls: string;
  selfScore: number;
  teacherScore: number;
  finalScore: number;
  materialStatus: string;
  teacherRemark: string;
  teacherAuditTime: string;
  adminRemark: string;
  adminAuditTime: string;
  createTime: string;
}

/**
 * 综测材料查询对象
 */
export interface AssessmentMaterialQuery extends PageQuery {
  userId?: number | string;
  materialType?: string;
  title?: string;
  materialStatus?: string;
}

/**
 * 综测材料表单对象
 */
export interface AssessmentMaterialForm {
  id?: number | string;
  userId?: number | string;
  materialType: string;
  title: string;
  description?: string;
  fileUrls?: string;
  selfScore: number;
}

// 查询综测材料列表（教师/管理员用）
export function listMaterial(query: AssessmentMaterialQuery): AxiosPromise<AssessmentMaterialVO[]> {
  return request({
    url: '/edu/assessment/material/list',
    method: 'get',
    params: query
  });
}

// 查询我的综测材料列表（学生端专用，自动获取当前用户）
export function listMyMaterial(query: AssessmentMaterialQuery): AxiosPromise<AssessmentMaterialVO[]> {
  return request({
    url: '/edu/assessment/material/myList',
    method: 'get',
    params: query
  });
}

// 查询综测材料详细
export function getMaterial(id: number | string): AxiosPromise<AssessmentMaterialVO> {
  return request({
    url: '/edu/assessment/material/' + id,
    method: 'get'
  });
}

// 新增综测材料
export function addMaterial(data: AssessmentMaterialForm) {
  return request({
    url: '/edu/assessment/material',
    method: 'post',
    data: data
  });
}

// 修改综测材料
export function updateMaterial(data: AssessmentMaterialForm) {
  return request({
    url: '/edu/assessment/material',
    method: 'put',
    data: data
  });
}

// 删除综测材料
export function delMaterial(id: number | string | Array<number | string>) {
  return request({
    url: '/edu/assessment/material/' + id,
    method: 'delete'
  });
}

// 教师初审
export function teacherAudit(id: number | string, status: string, teacherScore: string, teacherRemark?: string) {
  return request({
    url: '/edu/assessment/material/teacherAudit',
    method: 'put',
    params: {
      id,
      status,
      teacherScore,
      teacherRemark
    }
  });
}

// 管理员终审
export function adminAudit(id: number | string, status: string, finalScore: string, adminRemark?: string) {
  return request({
    url: '/edu/assessment/material/adminAudit',
    method: 'put',
    params: {
      id,
      status,
      finalScore,
      adminRemark
    }
  });
}

// 导出综测材料
export function exportMaterial(query: AssessmentMaterialQuery) {
  return request({
    url: '/edu/assessment/material/export',
    method: 'post',
    data: query
  });
}

