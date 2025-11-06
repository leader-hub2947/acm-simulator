import { PageQuery } from '@/api/system/types/userExt';

/**
 * 论坛帖子查询对象
 */
export interface ForumPostQuery extends PageQuery {
  /**
   * 帖子标题
   */
  title?: string;

  /**
   * 关联题目ID
   */
  problemId?: number;

  /**
   * 是否置顶
   */
  isTop?: string;

  /**
   * 是否精华
   */
  isEssence?: string;

  /**
   * 帖子状态
   */
  status?: string;

  /**
   * 标签
   */
  tags?: string;
}

/**
 * 论坛帖子视图对象
 */
export interface ForumPostVO {
  /**
   * 帖子ID
   */
  id: string | number;

  /**
   * 帖子标题
   */
  title: string;

  /**
   * 帖子内容
   */
  content: string;

  /**
   * 发帖人用户ID
   */
  userId: number;

  /**
   * 发帖人昵称
   */
  nickName: string;

  /**
   * 发帖人头像
   */
  avatar?: string;

  /**
   * 关联题目ID
   */
  problemId?: number;

  /**
   * 题目标题
   */
  problemTitle?: string;

  /**
   * 标签（JSON数组）
   */
  tags?: string;

  /**
   * 浏览次数
   */
  viewCount: number;

  /**
   * 点赞数
   */
  likeCount: number;

  /**
   * 回复数
   */
  replyCount: number;

  /**
   * 是否置顶
   */
  isTop: string;

  /**
   * 是否精华
   */
  isEssence: string;

  /**
   * 帖子状态
   */
  status: string;

  /**
   * 当前用户是否点赞
   */
  isLiked?: boolean;

  /**
   * 创建时间
   */
  createTime: string;
}

/**
 * 论坛帖子表单对象
 */
export interface ForumPostForm {
  /**
   * 帖子ID
   */
  id?: string | number;

  /**
   * 帖子标题
   */
  title: string;

  /**
   * 帖子内容
   */
  content: string;

  /**
   * 关联题目ID
   */
  problemId?: number;

  /**
   * 标签（JSON数组）
   */
  tags?: string;

  /**
   * 是否置顶
   */
  isTop?: string;

  /**
   * 是否精华
   */
  isEssence?: string;

  /**
   * 帖子状态
   */
  status?: string;
}

/**
 * 论坛评论查询对象
 */
export interface ForumCommentQuery extends PageQuery {
  /**
   * 帖子ID
   */
  postId?: number;

  /**
   * 父评论ID
   */
  parentId?: number;

  /**
   * 回复目标用户ID
   */
  replyToUserId?: number;
}

/**
 * 论坛评论视图对象
 */
export interface ForumCommentVO {
  /**
   * 评论ID
   */
  id: string | number;

  /**
   * 帖子ID
   */
  postId: number;

  /**
   * 父评论ID
   */
  parentId: number;

  /**
   * 评论人用户ID
   */
  userId: number;

  /**
   * 评论人昵称
   */
  nickName: string;

  /**
   * 评论人头像
   */
  avatar?: string;

  /**
   * 评论内容
   */
  content: string;

  /**
   * 点赞数
   */
  likeCount: number;

  /**
   * 回复目标用户ID
   */
  replyToUserId?: number;

  /**
   * 回复目标用户昵称
   */
  replyToNickName?: string;

  /**
   * 当前用户是否点赞
   */
  isLiked?: boolean;

  /**
   * 子评论列表
   */
  children?: ForumCommentVO[];

  /**
   * 创建时间
   */
  createTime: string;
}

/**
 * 论坛评论表单对象
 */
export interface ForumCommentForm {
  /**
   * 评论ID
   */
  id?: string | number;

  /**
   * 帖子ID
   */
  postId: string | number;

  /**
   * 父评论ID
   */
  parentId?: string | number;

  /**
   * 评论内容
   */
  content: string;

  /**
   * 回复目标用户ID
   */
  replyToUserId?: string | number;
}

