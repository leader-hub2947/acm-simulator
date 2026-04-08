package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.ForumPostBo;
import org.dromara.edu.domain.vo.ForumPostVo;

import java.util.Collection;
import java.util.List;
import java.util.Map;

/**
 * 论坛帖子Service接口
 *
 * @author Lion Li
 * @date 2025-10-30
 */
public interface IForumPostService {

    /**
     * 查询论坛帖子
     *
     * @param id 主键
     * @return 论坛帖子
     */
    ForumPostVo queryById(Long id);

    /**
     * 分页查询论坛帖子列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 论坛帖子分页列表
     */
    TableDataInfo<ForumPostVo> queryPageList(ForumPostBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的论坛帖子列表
     *
     * @param bo 查询条件
     * @return 论坛帖子列表
     */
    List<ForumPostVo> queryList(ForumPostBo bo);

    /**
     * 新增论坛帖子
     *
     * @param bo 论坛帖子
     * @return 是否新增成功
     */
    Boolean insertByBo(ForumPostBo bo);

    /**
     * 修改论坛帖子
     *
     * @param bo 论坛帖子
     * @return 是否修改成功
     */
    Boolean updateByBo(ForumPostBo bo);

    /**
     * 校验并批量删除论坛帖子
     *
     * @param ids 主键集合
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids);

    /**
     * 帖子点赞/取消点赞
     *
     * @param postId 帖子ID
     * @return 是否操作成功
     */
    Boolean toggleLike(Long postId);

    /**
     * 增加浏览次数
     *
     * @param postId 帖子ID
     * @return 是否操作成功
     */
    Boolean incrementViewCount(Long postId);

    /**
     * 置顶/取消置顶
     *
     * @param postId 帖子ID
     * @param isTop  是否置顶
     * @return 是否操作成功
     */
    Boolean setTop(Long postId, String isTop);

    /**
     * 设置精华/取消精华
     *
     * @param postId    帖子ID
     * @param isEssence 是否精华
     * @return 是否操作成功
     */
    Boolean setEssence(Long postId, String isEssence);

    /**
     * 锁定/解锁帖子
     *
     * @param postId 帖子ID
     * @param status 状态
     * @return 是否操作成功
     */
    Boolean setStatus(Long postId, String status);

    /**
     * 查询热门帖子列表
     * 按照点赞数为第一排名参数，浏览次数为第二排名参数，回复数为第三排名参数
     *
     * @param limit 数量限制
     * @return 热门帖子列表
     */
    List<ForumPostVo> queryHotPosts(Integer limit);

    /**
     * 查询标签云数据
     * 统计所有标签的使用次数
     *
     * @param limit 数量限制
     * @return 标签云数据
     */
    List<Map<String, Object>> queryTagCloud(Integer limit);

    /**
     * 查询今日发帖数量
     *
     * @return 今日发帖数量
     */
    Long queryTodayPostCount();

}
