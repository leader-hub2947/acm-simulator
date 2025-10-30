package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.ForumCommentBo;
import org.dromara.edu.domain.vo.ForumCommentVo;

import java.util.Collection;
import java.util.List;

/**
 * 论坛评论Service接口
 *
 * @author Lion Li
 * @date 2025-10-30
 */
public interface IForumCommentService {

    /**
     * 查询论坛评论
     *
     * @param id 主键
     * @return 论坛评论
     */
    ForumCommentVo queryById(Long id);

    /**
     * 分页查询论坛评论列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 论坛评论分页列表
     */
    TableDataInfo<ForumCommentVo> queryPageList(ForumCommentBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的论坛评论列表
     *
     * @param bo 查询条件
     * @return 论坛评论列表
     */
    List<ForumCommentVo> queryList(ForumCommentBo bo);

    /**
     * 根据帖子ID查询评论列表（树形结构）
     *
     * @param postId    帖子ID
     * @param pageQuery 分页参数
     * @return 评论列表
     */
    TableDataInfo<ForumCommentVo> queryListByPostId(Long postId, PageQuery pageQuery);

    /**
     * 新增论坛评论
     *
     * @param bo 论坛评论
     * @return 是否新增成功
     */
    Boolean insertByBo(ForumCommentBo bo);

    /**
     * 修改论坛评论
     *
     * @param bo 论坛评论
     * @return 是否修改成功
     */
    Boolean updateByBo(ForumCommentBo bo);

    /**
     * 校验并批量删除论坛评论
     *
     * @param ids 主键集合
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids);

    /**
     * 评论点赞/取消点赞
     *
     * @param commentId 评论ID
     * @return 是否操作成功
     */
    Boolean toggleLike(Long commentId);

}

