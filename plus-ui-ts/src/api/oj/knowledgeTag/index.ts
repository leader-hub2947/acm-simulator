import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { KnowledgeTagVO, KnowledgeTagQuery, KnowledgeTagForm } from './types';

/**
 * 查询知识点标签列表
 * @param query
 */
export const listKnowledgeTag = (query: KnowledgeTagQuery): AxiosPromise<KnowledgeTagVO[]> => {
  return request({
    url: '/edu/knowledgeTag/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询所有知识点标签（用于下拉选择）
 */
export const getAllKnowledgeTags = (): AxiosPromise<KnowledgeTagVO[]> => {
  return request({
    url: '/edu/knowledgeTag/all',
    method: 'get'
  });
};

/**
 * 根据分类查询知识点标签
 * @param category
 */
export const getKnowledgeTagsByCategory = (category: string): AxiosPromise<KnowledgeTagVO[]> => {
  return request({
    url: '/edu/knowledgeTag/category/' + category,
    method: 'get'
  });
};

/**
 * 获取知识点标签详情
 * @param id
 */
export const getKnowledgeTag = (id: string | number): AxiosPromise<KnowledgeTagVO> => {
  return request({
    url: '/edu/knowledgeTag/' + id,
    method: 'get'
  });
};

/**
 * 新增知识点标签
 */
export const addKnowledgeTag = (data: KnowledgeTagForm) => {
  return request({
    url: '/edu/knowledgeTag',
    method: 'post',
    data: data
  });
};

/**
 * 修改知识点标签
 */
export const updateKnowledgeTag = (data: KnowledgeTagForm) => {
  return request({
    url: '/edu/knowledgeTag',
    method: 'put',
    data: data
  });
};

/**
 * 删除知识点标签
 * @param id 知识点标签ID
 */
export const delKnowledgeTag = (id: Array<string | number> | string | number) => {
  return request({
    url: '/edu/knowledgeTag/' + id,
    method: 'delete'
  });
};

/**
 * 导出知识点标签
 */
export const exportKnowledgeTag = (query: KnowledgeTagQuery) => {
  return request({
    url: '/edu/knowledgeTag/export',
    method: 'post',
    data: query
  });
};

