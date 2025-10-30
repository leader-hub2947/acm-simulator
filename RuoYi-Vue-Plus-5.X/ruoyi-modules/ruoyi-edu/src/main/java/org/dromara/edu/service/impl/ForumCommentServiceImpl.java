package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.ForumComment;
import org.dromara.edu.domain.ForumLike;
import org.dromara.edu.domain.ForumPost;
import org.dromara.edu.domain.bo.ForumCommentBo;
import org.dromara.edu.domain.vo.ForumCommentVo;
import org.dromara.edu.mapper.ForumCommentMapper;
import org.dromara.edu.mapper.ForumLikeMapper;
import org.dromara.edu.mapper.ForumPostMapper;
import org.dromara.edu.service.IForumCommentService;
import org.dromara.system.domain.SysUser;
import org.dromara.system.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 论坛评论Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@RequiredArgsConstructor
@Service
public class ForumCommentServiceImpl implements IForumCommentService {

    private final ForumCommentMapper baseMapper;
    private final ForumLikeMapper forumLikeMapper;
    private final SysUserMapper sysUserMapper;
    private final ForumPostMapper forumPostMapper;

    /**
     * 查询论坛评论
     *
     * @param id 主键
     * @return 论坛评论
     */
    @Override
    public ForumCommentVo queryById(Long id) {
        ForumCommentVo vo = baseMapper.selectVoById(id);
        if (vo != null) {
            fillUserInfo(Collections.singletonList(vo));
            fillLikeStatus(Collections.singletonList(vo));
        }
        return vo;
    }

    /**
     * 分页查询论坛评论列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 论坛评论分页列表
     */
    @Override
    public TableDataInfo<ForumCommentVo> queryPageList(ForumCommentBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<ForumComment> lqw = buildQueryWrapper(bo);
        lqw.orderByDesc(ForumComment::getCreateTime);
        Page<ForumCommentVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        fillUserInfo(result.getRecords());
        fillLikeStatus(result.getRecords());
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的论坛评论列表
     *
     * @param bo 查询条件
     * @return 论坛评论列表
     */
    @Override
    public List<ForumCommentVo> queryList(ForumCommentBo bo) {
        LambdaQueryWrapper<ForumComment> lqw = buildQueryWrapper(bo);
        lqw.orderByDesc(ForumComment::getCreateTime);
        List<ForumCommentVo> list = baseMapper.selectVoList(lqw);
        fillUserInfo(list);
        fillLikeStatus(list);
        return list;
    }

    /**
     * 根据帖子ID查询评论列表（树形结构）
     *
     * @param postId    帖子ID
     * @param pageQuery 分页参数
     * @return 评论列表
     */
    @Override
    public TableDataInfo<ForumCommentVo> queryListByPostId(Long postId, PageQuery pageQuery) {
        // 查询一级评论（parentId = 0）
        LambdaQueryWrapper<ForumComment> lqw = Wrappers.lambdaQuery(ForumComment.class)
            .eq(ForumComment::getPostId, postId)
            .eq(ForumComment::getParentId, 0L)
            .orderByDesc(ForumComment::getCreateTime);

        Page<ForumCommentVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        List<ForumCommentVo> parentComments = result.getRecords();

        if (!parentComments.isEmpty()) {
            // 查询所有子评论
            List<Long> parentIds = parentComments.stream()
                .map(ForumCommentVo::getId)
                .collect(Collectors.toList());

            List<ForumCommentVo> childComments = baseMapper.selectVoList(
                Wrappers.lambdaQuery(ForumComment.class)
                    .in(ForumComment::getParentId, parentIds)
                    .orderByAsc(ForumComment::getCreateTime)
            );

            // 填充用户信息和点赞状态
            List<ForumCommentVo> allComments = new ArrayList<>();
            allComments.addAll(parentComments);
            allComments.addAll(childComments);
            fillUserInfo(allComments);
            fillLikeStatus(allComments);

            // 构建树形结构
            Map<Long, List<ForumCommentVo>> childMap = childComments.stream()
                .collect(Collectors.groupingBy(ForumCommentVo::getParentId));

            parentComments.forEach(parent -> {
                parent.setChildren(childMap.getOrDefault(parent.getId(), new ArrayList<>()));
            });
        }

        return TableDataInfo.build(result);
    }

    private LambdaQueryWrapper<ForumComment> buildQueryWrapper(ForumCommentBo bo) {
        LambdaQueryWrapper<ForumComment> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getPostId() != null, ForumComment::getPostId, bo.getPostId());
        lqw.eq(bo.getParentId() != null, ForumComment::getParentId, bo.getParentId());
        lqw.eq(bo.getReplyToUserId() != null, ForumComment::getReplyToUserId, bo.getReplyToUserId());
        return lqw;
    }

    /**
     * 新增论坛评论
     *
     * @param bo 论坛评论
     * @return 是否新增成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean insertByBo(ForumCommentBo bo) {
        ForumComment add = MapstructUtils.convert(bo, ForumComment.class);
        // 设置评论人
        add.setUserId(LoginHelper.getUserId());
        // 初始化点赞数
        add.setLikeCount(0);
        // 默认父评论ID
        if (add.getParentId() == null) {
            add.setParentId(0L);
        }

        boolean success = baseMapper.insert(add) > 0;

        if (success) {
            // 增加帖子回复数
            forumPostMapper.update(null,
                Wrappers.lambdaUpdate(ForumPost.class)
                    .eq(ForumPost::getId, bo.getPostId())
                    .setSql("reply_count = reply_count + 1")
            );
        }

        return success;
    }

    /**
     * 修改论坛评论
     *
     * @param bo 论坛评论
     * @return 是否修改成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateByBo(ForumCommentBo bo) {
        ForumComment update = MapstructUtils.convert(bo, ForumComment.class);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 校验并批量删除论坛评论
     *
     * @param ids 主键集合
     * @return 是否删除成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids) {
        // 查询评论信息
        List<ForumComment> comments = baseMapper.selectBatchIds(ids);

        boolean success = baseMapper.deleteByIds(ids) > 0;

        if (success && !comments.isEmpty()) {
            // 按帖子ID分组
            Map<Long, Long> postCountMap = comments.stream()
                .collect(Collectors.groupingBy(ForumComment::getPostId, Collectors.counting()));

            // 减少帖子回复数
            postCountMap.forEach((postId, count) -> {
                forumPostMapper.update(null,
                    Wrappers.lambdaUpdate(ForumPost.class)
                        .eq(ForumPost::getId, postId)
                        .setSql("reply_count = reply_count - " + count)
                );
            });
        }

        return success;
    }

    /**
     * 评论点赞/取消点赞
     *
     * @param commentId 评论ID
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean toggleLike(Long commentId) {
        Long userId = LoginHelper.getUserId();

        // 检查是否已点赞
        LambdaQueryWrapper<ForumLike> wrapper = Wrappers.lambdaQuery(ForumLike.class)
            .eq(ForumLike::getTargetType, "2")
            .eq(ForumLike::getTargetId, commentId)
            .eq(ForumLike::getUserId, userId);

        ForumLike existLike = forumLikeMapper.selectOne(wrapper);

        if (existLike != null) {
            // 取消点赞
            forumLikeMapper.deleteById(existLike.getId());
            // 减少点赞数
            baseMapper.update(null,
                Wrappers.lambdaUpdate(ForumComment.class)
                    .eq(ForumComment::getId, commentId)
                    .setSql("like_count = like_count - 1")
            );
        } else {
            // 添加点赞
            ForumLike like = new ForumLike();
            like.setTargetType("2");
            like.setTargetId(commentId);
            like.setUserId(userId);
            forumLikeMapper.insert(like);
            // 增加点赞数
            baseMapper.update(null,
                Wrappers.lambdaUpdate(ForumComment.class)
                    .eq(ForumComment::getId, commentId)
                    .setSql("like_count = like_count + 1")
            );
        }
        return true;
    }

    /**
     * 批量填充用户信息
     */
    private void fillUserInfo(List<ForumCommentVo> list) {
        if (list.isEmpty()) {
            return;
        }

        Set<Long> userIds = new HashSet<>();
        list.forEach(vo -> {
            userIds.add(vo.getUserId());
            if (vo.getReplyToUserId() != null) {
                userIds.add(vo.getReplyToUserId());
            }
        });

        List<SysUser> users = sysUserMapper.selectBatchIds(userIds);
        Map<Long, SysUser> userMap = users.stream()
            .collect(Collectors.toMap(SysUser::getUserId, u -> u));

        list.forEach(vo -> {
            SysUser user = userMap.get(vo.getUserId());
            if (user != null) {
                vo.setNickName(user.getNickName());
            }
            if (vo.getReplyToUserId() != null) {
                SysUser replyToUser = userMap.get(vo.getReplyToUserId());
                if (replyToUser != null) {
                    vo.setReplyToNickName(replyToUser.getNickName());
                }
            }
        });
    }

    /**
     * 批量填充点赞状态
     */
    private void fillLikeStatus(List<ForumCommentVo> list) {
        if (list.isEmpty()) {
            return;
        }
        Long currentUserId = LoginHelper.getUserId();
        if (currentUserId == null) {
            list.forEach(vo -> vo.setIsLiked(false));
            return;
        }

        List<Long> commentIds = list.stream()
            .map(ForumCommentVo::getId)
            .collect(Collectors.toList());

        List<ForumLike> likes = forumLikeMapper.selectList(
            Wrappers.lambdaQuery(ForumLike.class)
                .eq(ForumLike::getTargetType, "2")
                .in(ForumLike::getTargetId, commentIds)
                .eq(ForumLike::getUserId, currentUserId)
        );

        Map<Long, ForumLike> likeMap = likes.stream()
            .collect(Collectors.toMap(ForumLike::getTargetId, like -> like));

        list.forEach(vo -> vo.setIsLiked(likeMap.containsKey(vo.getId())));
    }

}

