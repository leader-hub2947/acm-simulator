import request from '@/utils/request';
import type { AxiosPromise } from 'axios';

/**
 * 课程成绩对象
 */
export interface AssessmentCourseVO {
  id: number | string;
  userId: number | string;
  userName: string;
  studentNo: string;
  className: string;
  courseName: string;
  courseCode: string;
  credits: number;
  score: number;
  semester: string;
  academicYear: string;
  courseType: string;
  createTime: string;
}

/**
 * 课程成绩查询对象
 */
export interface AssessmentCourseQuery extends PageQuery {
  userId?: number | string;
  courseName?: string;
  courseCode?: string;
  semester?: string;
  academicYear?: string;
}

/**
 * 课程成绩表单对象
 */
export interface AssessmentCourseForm {
  id?: number | string;
  userId: number | string;
  courseName: string;
  courseCode?: string;
  credits: number;
  score: number;
  semester?: string;
  academicYear?: string;
  courseType?: string;
}

// 查询课程成绩列表
export function listCourse(query: AssessmentCourseQuery): AxiosPromise<AssessmentCourseVO[]> {
  return request({
    url: '/edu/assessment/course/list',
    method: 'get',
    params: query
  });
}

// 查询课程成绩详细
export function getCourse(id: number | string): AxiosPromise<AssessmentCourseVO> {
  return request({
    url: '/edu/assessment/course/' + id,
    method: 'get'
  });
}

// 新增课程成绩
export function addCourse(data: AssessmentCourseForm) {
  return request({
    url: '/edu/assessment/course',
    method: 'post',
    data: data
  });
}

// 修改课程成绩
export function updateCourse(data: AssessmentCourseForm) {
  return request({
    url: '/edu/assessment/course',
    method: 'put',
    data: data
  });
}

// 删除课程成绩
export function delCourse(id: number | string | Array<number | string>) {
  return request({
    url: '/edu/assessment/course/' + id,
    method: 'delete'
  });
}

// 导入课程成绩
export function importCourse(file: File, updateSupport: boolean) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('updateSupport', updateSupport.toString());
  return request({
    url: '/edu/assessment/course/import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

// 下载导入模板
export function importTemplate() {
  return request({
    url: '/edu/assessment/course/importTemplate',
    method: 'post',
    responseType: 'blob'
  });
}

// 导出课程成绩
export function exportCourse(query: AssessmentCourseQuery) {
  return request({
    url: '/edu/assessment/course/export',
    method: 'post',
    data: query
  });
}

