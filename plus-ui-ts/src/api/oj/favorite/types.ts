import { BaseEntity, PageQuery } from '@/api/types';

/**
 * 题目收藏查询对象类型
 */
export interface ProblemFavoriteQuery extends PageQuery {
  problemId?: number;
  userId?: number;
}

/**
 * 题目收藏返回对象
 */
export interface ProblemFavoriteVO extends BaseEntity {
  id: number | string;
  problemId: number;
  userId: number;
  tenantId?: string;
}

/**
 * 题目收藏表单对象
 */
export interface ProblemFavoriteForm {
  id?: number | string;
  problemId: number;
  userId?: number;
}

