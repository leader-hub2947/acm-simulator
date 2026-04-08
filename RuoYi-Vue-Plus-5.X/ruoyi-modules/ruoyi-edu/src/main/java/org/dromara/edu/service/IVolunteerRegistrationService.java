package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.edu.domain.vo.VolunteerParticipationVo;
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;

/**
 * 志愿活动报名Service接口
 *
 * @author system
 * @date 2025-10-31
 */
public interface IVolunteerRegistrationService {

    /**
     * 查询志愿活动报名
     */
    VolunteerRegistrationVo queryById(Long id);

    /**
     * 查询志愿活动报名列表
     */
    TableDataInfo<VolunteerRegistrationVo> queryPageList(VolunteerRegistrationBo bo, PageQuery pageQuery);

    /**
     * 查询志愿活动报名列表
     */
    List<VolunteerRegistrationVo> queryList(VolunteerRegistrationBo bo);

    /**
     * 新增志愿活动报名
     */
    Boolean insertByBo(VolunteerRegistrationBo bo);

    /**
     * 修改志愿活动报名
     */
    Boolean updateByBo(VolunteerRegistrationBo bo);

    /**
     * 校验并批量删除志愿活动报名信息
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 学生报名活动
     */
    Boolean registerActivity(Long activityId);

    /**
     * 学生取消报名
     */
    Boolean cancelRegistration(Long activityId, String reason);

    /**
     * 审核报名申请
     */
    Boolean auditRegistration(Long id, String status, String auditReason);

    /**
     * 更新实际参与时长
     */
    Boolean updateActualDuration(Long id, BigDecimal duration, String isParticipated);

    /**
     * 批量设置实际参与时长（活动结束后）
     */
    Boolean batchUpdateActualDuration(Long activityId, BigDecimal duration);

    /**
     * 查询我的报名记录
     */
    TableDataInfo<VolunteerRegistrationVo> queryMyRegistrations(PageQuery pageQuery);

    /**
     * 查询待审核的报名列表
     */
    TableDataInfo<VolunteerRegistrationVo> queryPendingAudit(PageQuery pageQuery);

    /**
     * 查询当前用户已结束活动的参与记录
     */
    List<VolunteerParticipationVo> queryFinishedParticipations();

}
