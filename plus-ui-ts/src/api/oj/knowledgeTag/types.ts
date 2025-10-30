import { BaseEntity, PageQuery } from '@/api/types';

/**
 * 知识点标签查询对象类型
 */
export interface KnowledgeTagQuery extends PageQuery {
  tagName?: string;
  tagCategory?: string;
  status?: string;
}

/**
 * 知识点标签返回对象
 */
export interface KnowledgeTagVO extends BaseEntity {
  id: number;
  tagName: string;
  tagCategory?: string;
  tagColor?: string;
  description?: string;
  sortOrder?: number;
  problemCount?: number;
  status?: string;
  remark?: string;
}

/**
 * 知识点标签表单类型
 */
export interface KnowledgeTagForm {
  id?: number;
  tagName: string;
  tagCategory?: string;
  tagColor?: string;
  description?: string;
  sortOrder?: number;
  status?: string;
  remark?: string;
}

