package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.edu.domain.vo.UserExtVo;
import org.dromara.edu.domain.vo.VolunteerActivityVo;

import java.util.Collection;
import java.util.List;

/**
 * 志愿活动Service接口
 *
 * @author system
 * @date 2025-10-31
 */
public interface IVolunteerActivityService {

    /**
     * 查询志愿活动
     */
    VolunteerActivityVo queryById(Long id);

    /**
     * 查询志愿活动列表
     */
    TableDataInfo<VolunteerActivityVo> queryPageList(VolunteerActivityBo bo, PageQuery pageQuery);


    /**
     * 查询志愿活动列表
     */
    List<VolunteerActivityVo> queryList(VolunteerActivityBo bo);

    /**
     * 新增志愿活动
     */
    Boolean insertByBo(VolunteerActivityBo bo);

    /**
     * 修改志愿活动
     */
    Boolean updateByBo(VolunteerActivityBo bo);

    /**
     * 校验并批量删除志愿活动信息
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 更新活动状态
     */
    Boolean updateActivityStatus(Long id, String status);

    /**
     * 获取可报名的活动列表（学生端）
     */
    TableDataInfo<VolunteerActivityVo> queryAvailableActivities(PageQuery pageQuery);

    /**
     * 增加报名人数
     */
    Boolean increaseParticipants(Long activityId);

    /**
     * 减少报名人数
     */
    Boolean decreaseParticipants(Long activityId);

    /**
     * 获取志愿时长完成情况
     */
    UserExtVo getVolunteerHours();
}
