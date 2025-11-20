import request from '@/utils/request';
import type { ExamVO, ExamForm, ExamQuery, ExamProblemVO, ExamStudentVO } from './exam/types';

// 查询考试列表
export function listExam(query: ExamQuery) {
  return request({
    url: '/edu/exam/list',
    method: 'get',
    params: query
  });
}

// 查询考试详细
export function getExam(id: string | number) {
  return request({
    url: '/edu/exam/' + id,
    method: 'get'
  });
}

// 新增考试
export function addExam(data: ExamForm) {
  return request({
    url: '/edu/exam',
    method: 'post',
    data: data
  });
}

// 修改考试
export function updateExam(data: ExamForm) {
  return request({
    url: '/edu/exam',
    method: 'put',
    data: data
  });
}

// 删除考试
export function delExam(id: string | number | Array<string | number>) {
  return request({
    url: '/edu/exam/' + id,
    method: 'delete'
  });
}

// ==================== 考试题目管理 ====================

// 获取考试题目列表
export function getExamProblems(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/problems`,
    method: 'get'
  });
}

// 批量添加考试题目
export function addExamProblems(examId: string | number, problemIds: number[]) {
  return request({
    url: `/edu/exam/${examId}/problems`,
    method: 'post',
    data: problemIds
  });
}

// 更新考试题目（分值和排序）
export function updateExamProblem(id: string | number, data: any) {
  return request({
    url: `/edu/exam/problems/${id}`,
    method: 'put',
    data: data
  });
}

// 删除考试题目
export function delExamProblem(examId: string | number, problemId: string | number) {
  return request({
    url: `/edu/exam/${examId}/problems/${problemId}`,
    method: 'delete'
  });
}

// ==================== 考试学生管理 ====================

// 获取考试学生列表
export function getExamStudents(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/students`,
    method: 'get'
  });
}

// 批量添加考试学生
export function addExamStudents(examId: string | number, userIds: number[]) {
  return request({
    url: `/edu/exam/${examId}/students`,
    method: 'post',
    data: userIds
  });
}

// 删除考试学生
export function delExamStudent(examId: string | number, userId: string | number) {
  return request({
    url: `/edu/exam/${examId}/students/${userId}`,
    method: 'delete'
  });
}

// ==================== 考试答题相关 ====================

// 开始考试
export function startExam(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/start`,
    method: 'post'
  });
}

// 提交考试
export function submitExam(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/submit`,
    method: 'post'
  });
}

// 获取考试状态
export function getExamStatus(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/status`,
    method: 'get'
  });
}

// ==================== 成绩统计相关 ====================

// 计算考试成绩
export function calculateScore(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/calculate`,
    method: 'post'
  });
}

// 获取考试排名
export function getRanking(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/ranking`,
    method: 'get'
  });
}

// 导出考试成绩
export function exportScore(examId: string | number) {
  return request({
    url: `/edu/exam/${examId}/score/export`,
    method: 'post'
  });
}

// ==================== 学生考试相关 ====================

// 查询学生的考试列表（包含考试状态和得分）
export function getStudentExamList(query?: any) {
  return request({
    url: '/edu/exam/student/list',
    method: 'get',
    params: query
  });
}

