package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.ForumLike;
import org.dromara.edu.domain.ForumPost;
import org.dromara.edu.domain.bo.ForumPostBo;
import org.dromara.edu.domain.vo.ForumPostVo;
import org.dromara.edu.mapper.ForumLikeMapper;
import org.dromara.edu.mapper.ForumPostMapper;
import org.dromara.edu.service.IForumPostService;
import org.dromara.system.domain.SysUser;
import org.dromara.system.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 论坛帖子Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-30
 */
@RequiredArgsConstructor
@Service
public class ForumPostServiceImpl implements IForumPostService {

    private final ForumPostMapper baseMapper;
    private final ForumLikeMapper forumLikeMapper;
    private final SysUserMapper sysUserMapper;

    /**
     * 查询论坛帖子
     *
     * @param id 主键
     * @return 论坛帖子
     */
    @Override
    public ForumPostVo queryById(Long id) {
        ForumPostVo vo = baseMapper.selectVoById(id);
        if (vo != null) {
            // 查询发帖人信息
            SysUser user = sysUserMapper.selectById(vo.getUserId());
            if (user != null) {
                vo.setNickName(user.getNickName());
                // 注意：头像字段可能需要转换为URL
            }
            // 查询当前用户是否点赞
            Long currentUserId = LoginHelper.getUserId();
            if (currentUserId != null) {
                long count = forumLikeMapper.selectCount(
                    Wrappers.lambdaQuery(ForumLike.class)
                        .eq(ForumLike::getTargetType, "1")
                        .eq(ForumLike::getTargetId, id)
                        .eq(ForumLike::getUserId, currentUserId)
                );
                vo.setIsLiked(count > 0);
            }
        }
        return vo;
    }

    /**
     * 分页查询论坛帖子列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 论坛帖子分页列表
     */
    @Override
    public TableDataInfo<ForumPostVo> queryPageList(ForumPostBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<ForumPost> lqw = buildQueryWrapper(bo);
        // 默认按置顶和创建时间排序
        lqw.orderByDesc(ForumPost::getIsTop).orderByDesc(ForumPost::getCreateTime);

        Page<ForumPostVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);

        // 批量填充用户信息
        fillUserInfo(result.getRecords());
        // 批量填充点赞状态
        fillLikeStatus(result.getRecords());

        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的论坛帖子列表
     *
     * @param bo 查询条件
     * @return 论坛帖子列表
     */
    @Override
    public List<ForumPostVo> queryList(ForumPostBo bo) {
        LambdaQueryWrapper<ForumPost> lqw = buildQueryWrapper(bo);
        lqw.orderByDesc(ForumPost::getIsTop).orderByDesc(ForumPost::getCreateTime);
        List<ForumPostVo> list = baseMapper.selectVoList(lqw);
        fillUserInfo(list);
        fillLikeStatus(list);
        return list;
    }

    private LambdaQueryWrapper<ForumPost> buildQueryWrapper(ForumPostBo bo) {
        LambdaQueryWrapper<ForumPost> lqw = Wrappers.lambdaQuery();
        lqw.like(StringUtils.isNotBlank(bo.getTitle()), ForumPost::getTitle, bo.getTitle());
        lqw.eq(bo.getProblemId() != null, ForumPost::getProblemId, bo.getProblemId());
        lqw.eq(StringUtils.isNotBlank(bo.getIsTop()), ForumPost::getIsTop, bo.getIsTop());
        lqw.eq(StringUtils.isNotBlank(bo.getIsEssence()), ForumPost::getIsEssence, bo.getIsEssence());
        lqw.eq(StringUtils.isNotBlank(bo.getStatus()), ForumPost::getStatus, bo.getStatus());
        
        // 标签筛选支持
        if (StringUtils.isNotBlank(bo.getTags())) {
            String[] tagArray = bo.getTags().split(",");
            for (String tag : tagArray) {
                if (StringUtils.isNotBlank(tag)) {
                    lqw.like(ForumPost::getTags, tag.trim());
                }
            }
        }
        
        return lqw;
    }

    /**
     * 新增论坛帖子
     *
     * @param bo 论坛帖子
     * @return 是否新增成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean insertByBo(ForumPostBo bo) {
        ForumPost add = MapstructUtils.convert(bo, ForumPost.class);
        // 设置发帖人
        add.setUserId(LoginHelper.getUserId());
        // 初始化计数器
        add.setViewCount(0);
        add.setLikeCount(0);
        add.setReplyCount(0);
        // 默认值
        if (StringUtils.isBlank(add.getIsTop())) {
            add.setIsTop("0");
        }
        if (StringUtils.isBlank(add.getIsEssence())) {
            add.setIsEssence("0");
        }
        if (StringUtils.isBlank(add.getStatus())) {
            add.setStatus("0");
        }
        return baseMapper.insert(add) > 0;
    }

    /**
     * 修改论坛帖子
     *
     * @param bo 论坛帖子
     * @return 是否修改成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateByBo(ForumPostBo bo) {
        ForumPost update = MapstructUtils.convert(bo, ForumPost.class);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 校验并批量删除论坛帖子
     *
     * @param ids 主键集合
     * @return 是否删除成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids) {
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 帖子点赞/取消点赞
     *
     * @param postId 帖子ID
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean toggleLike(Long postId) {
        Long userId = LoginHelper.getUserId();

        // 检查是否已点赞
        LambdaQueryWrapper<ForumLike> wrapper = Wrappers.lambdaQuery(ForumLike.class)
            .eq(ForumLike::getTargetType, "1")
            .eq(ForumLike::getTargetId, postId)
            .eq(ForumLike::getUserId, userId);

        ForumLike existLike = forumLikeMapper.selectOne(wrapper);

        if (existLike != null) {
            // 取消点赞
            forumLikeMapper.deleteById(existLike.getId());
            // 减少点赞数
            baseMapper.update(null,
                Wrappers.lambdaUpdate(ForumPost.class)
                    .eq(ForumPost::getId, postId)
                    .setSql("like_count = like_count - 1")
            );
        } else {
            // 添加点赞
            ForumLike like = new ForumLike();
            like.setTargetType("1");
            like.setTargetId(postId);
            like.setUserId(userId);
            forumLikeMapper.insert(like);
            // 增加点赞数
            baseMapper.update(null,
                Wrappers.lambdaUpdate(ForumPost.class)
                    .eq(ForumPost::getId, postId)
                    .setSql("like_count = like_count + 1")
            );
        }
        return true;
    }

    /**
     * 增加浏览次数
     *
     * @param postId 帖子ID
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean incrementViewCount(Long postId) {
        return baseMapper.update(null,
            Wrappers.lambdaUpdate(ForumPost.class)
                .eq(ForumPost::getId, postId)
                .setSql("view_count = view_count + 1")
        ) > 0;
    }

    /**
     * 置顶/取消置顶
     *
     * @param postId 帖子ID
     * @param isTop  是否置顶
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean setTop(Long postId, String isTop) {
        return baseMapper.update(null,
            Wrappers.lambdaUpdate(ForumPost.class)
                .eq(ForumPost::getId, postId)
                .set(ForumPost::getIsTop, isTop)
        ) > 0;
    }

    /**
     * 设置精华/取消精华
     *
     * @param postId    帖子ID
     * @param isEssence 是否精华
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean setEssence(Long postId, String isEssence) {
        return baseMapper.update(null,
            Wrappers.lambdaUpdate(ForumPost.class)
                .eq(ForumPost::getId, postId)
                .set(ForumPost::getIsEssence, isEssence)
        ) > 0;
    }

    /**
     * 锁定/解锁帖子
     *
     * @param postId 帖子ID
     * @param status 状态
     * @return 是否操作成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean setStatus(Long postId, String status) {
        return baseMapper.update(null,
            Wrappers.lambdaUpdate(ForumPost.class)
                .eq(ForumPost::getId, postId)
                .set(ForumPost::getStatus, status)
        ) > 0;
    }

    /**
     * 批量填充用户信息
     */
    private void fillUserInfo(List<ForumPostVo> list) {
        if (list.isEmpty()) {
            return;
        }
        List<Long> userIds = list.stream()
            .map(ForumPostVo::getUserId)
            .distinct()
            .collect(Collectors.toList());

        List<SysUser> users = sysUserMapper.selectBatchIds(userIds);
        Map<Long, SysUser> userMap = users.stream()
            .collect(Collectors.toMap(SysUser::getUserId, u -> u));

        list.forEach(vo -> {
            SysUser user = userMap.get(vo.getUserId());
            if (user != null) {
                vo.setNickName(user.getNickName());
            }
        });
    }

    /**
     * 批量填充点赞状态
     */
    private void fillLikeStatus(List<ForumPostVo> list) {
        if (list.isEmpty()) {
            return;
        }
        Long currentUserId = LoginHelper.getUserId();
        if (currentUserId == null) {
            list.forEach(vo -> vo.setIsLiked(false));
            return;
        }

        List<Long> postIds = list.stream()
            .map(ForumPostVo::getId)
            .collect(Collectors.toList());

        List<ForumLike> likes = forumLikeMapper.selectList(
            Wrappers.lambdaQuery(ForumLike.class)
                .eq(ForumLike::getTargetType, "1")
                .in(ForumLike::getTargetId, postIds)
                .eq(ForumLike::getUserId, currentUserId)
        );

        Map<Long, ForumLike> likeMap = likes.stream()
            .collect(Collectors.toMap(ForumLike::getTargetId, like -> like));

        list.forEach(vo -> vo.setIsLiked(likeMap.containsKey(vo.getId())));
    }

    /**
     * 查询热门帖子列表
     * 按照点赞数为第一排名参数，浏览次数为第二排名参数，回复数为第三排名参数
     *
     * @param limit 数量限制
     * @return 热门帖子列表
     */
    @Override
    public List<ForumPostVo> queryHotPosts(Integer limit) {
        // 只查询状态为正常的帖子
        LambdaQueryWrapper<ForumPost> lqw = Wrappers.lambdaQuery();
        lqw.eq(ForumPost::getStatus, "0");
        // 按照点赞数、浏览次数、回复数排序
        lqw.orderByDesc(ForumPost::getLikeCount)
            .orderByDesc(ForumPost::getViewCount)
            .orderByDesc(ForumPost::getReplyCount);
        // 限制数量
        lqw.last("LIMIT " + limit);
        
        List<ForumPostVo> list = baseMapper.selectVoList(lqw);
        fillUserInfo(list);
        fillLikeStatus(list);
        return list;
    }

    /**
     * 查询标签云数据
     * 统计所有标签的使用次数
     *
     * @param limit 数量限制
     * @return 标签云数据
     */
    @Override
    public List<Map<String, Object>> queryTagCloud(Integer limit) {
        // 查询所有帖子的标签
        List<ForumPost> posts = baseMapper.selectList(
            Wrappers.lambdaQuery(ForumPost.class)
                .eq(ForumPost::getStatus, "0")
                .isNotNull(ForumPost::getTags)
        );
        
        // 统计标签使用次数
        Map<String, Integer> tagCountMap = new HashMap<>();
        ObjectMapper objectMapper = new ObjectMapper();
        
        for (ForumPost post : posts) {
            if (StringUtils.isNotBlank(post.getTags())) {
                try {
                    // 尝试解析JSON数组格式的标签
                    List<String> tags = objectMapper.readValue(post.getTags(), new TypeReference<List<String>>() {});
                    for (String tag : tags) {
                        if (StringUtils.isNotBlank(tag)) {
                            tagCountMap.put(tag, tagCountMap.getOrDefault(tag, 0) + 1);
                        }
                    }
                } catch (Exception e) {
                    // 如果不是JSON格式，尝试按逗号分隔
                    String[] tags = post.getTags().split(",");
                    for (String tag : tags) {
                        String trimmedTag = tag.trim();
                        if (StringUtils.isNotBlank(trimmedTag)) {
                            tagCountMap.put(trimmedTag, tagCountMap.getOrDefault(trimmedTag, 0) + 1);
                        }
                    }
                }
            }
        }
        
        // 转换为列表并按使用次数降序排序
        List<Map<String, Object>> result = tagCountMap.entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
            .limit(limit)
            .map(entry -> {
                Map<String, Object> map = new HashMap<>();
                map.put("name", entry.getKey());
                map.put("count", entry.getValue());
                return map;
            })
            .collect(Collectors.toList());
        
        return result;
    }

    /**
     * 查询今日发帖数量
     *
     * @return 今日发帖数量
     */
    @Override
    public Long queryTodayPostCount() {
        LocalDateTime startOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime endOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);
        
        return baseMapper.selectCount(
            Wrappers.lambdaQuery(ForumPost.class)
                .ge(ForumPost::getCreateTime, startOfDay)
                .le(ForumPost::getCreateTime, endOfDay)
        );
    }

}
