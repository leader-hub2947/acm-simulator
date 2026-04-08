package org.dromara.edu.service.impl;

import cn.hutool.core.bean.BeanUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.exception.ServiceException;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.VolunteerActivity;
import org.dromara.edu.domain.VolunteerRegistration;
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.edu.domain.vo.VolunteerParticipationVo;
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;
import org.dromara.edu.mapper.VolunteerActivityMapper;
import org.dromara.edu.mapper.VolunteerRegistrationMapper;
import org.dromara.edu.service.IUserExtService;
import org.dromara.edu.service.IVolunteerRegistrationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Date;
import java.util.List;

/**
 * 志愿活动报名Service业务层处理
 *
 * @author system
 * @date 2025-10-31
 */
@RequiredArgsConstructor
@Service
public class VolunteerRegistrationServiceImpl implements IVolunteerRegistrationService {

    private final VolunteerRegistrationMapper baseMapper;
    private final VolunteerActivityMapper activityMapper;
    private final IUserExtService userExtService;

    /**
     * 查询志愿活动报名
     */
    @Override
    public VolunteerRegistrationVo queryById(Long id) {
        return baseMapper.selectRegistrationVoById(id);
    }

    /**
     * 查询志愿活动报名列表
     */
    @Override
    public TableDataInfo<VolunteerRegistrationVo> queryPageList(VolunteerRegistrationBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerRegistration> lqw = buildQueryWrapper(bo);
        Page<VolunteerRegistrationVo> result = baseMapper.selectRegistrationVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询志愿活动报名列表
     */
    @Override
    public List<VolunteerRegistrationVo> queryList(VolunteerRegistrationBo bo) {
        LambdaQueryWrapper<VolunteerRegistration> lqw = buildQueryWrapper(bo);
        return baseMapper.selectRegistrationVoList(lqw);
    }

    private LambdaQueryWrapper<VolunteerRegistration> buildQueryWrapper(VolunteerRegistrationBo bo) {
        LambdaQueryWrapper<VolunteerRegistration> lqw = Wrappers.lambdaQuery();
        // 使用apply添加表别名，避免字段歧义
        lqw.apply(bo.getActivityId() != null, "r.activity_id = {0}", bo.getActivityId());
        lqw.apply(StringUtils.isNotBlank(bo.getApplyType()), "r.apply_type = {0}", bo.getApplyType());
        lqw.apply(StringUtils.isNotBlank(bo.getRegistrationStatus()), "r.registration_status = {0}", bo.getRegistrationStatus());
        return lqw;
    }

    /**
     * 新增志愿活动报名
     */
    @Override
    public Boolean insertByBo(VolunteerRegistrationBo bo) {
        VolunteerRegistration add = MapstructUtils.convert(bo, VolunteerRegistration.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改志愿活动报名
     */
    @Override
    public Boolean updateByBo(VolunteerRegistrationBo bo) {
        VolunteerRegistration update = MapstructUtils.convert(bo, VolunteerRegistration.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(VolunteerRegistration entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 批量删除志愿活动报名
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 学生报名活动
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean registerActivity(Long activityId) {
        Long userId = LoginHelper.getUserId();
        
        // 检查活动是否存在且可报名
        VolunteerActivity activity = activityMapper.selectById(activityId);
        if (activity == null) {
            throw new ServiceException("活动不存在");
        }
        if (!"0".equals(activity.getActivityStatus())) {
            throw new ServiceException("活动不在报名中");
        }
        if (activity.getCurrentParticipants() >= activity.getMaxParticipants()) {
            throw new ServiceException("活动名额已满");
        }
        
        // 检查是否已报名
        LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
        wrapper.eq(VolunteerRegistration::getActivityId, activityId)
            .eq(VolunteerRegistration::getUserId, userId)
            .eq(VolunteerRegistration::getApplyType, "1")
            .in(VolunteerRegistration::getRegistrationStatus, "0", "1");
        
        if (baseMapper.selectCount(wrapper) > 0) {
            throw new ServiceException("您已报名该活动");
        }
        
        // 创建报名记录
        VolunteerRegistration registration = new VolunteerRegistration();
        registration.setActivityId(activityId);
        registration.setUserId(userId);
        registration.setApplyType("1"); // 报名
        registration.setRegistrationStatus("0"); // 待审核
        
        return baseMapper.insert(registration) > 0;
    }

    /**
     * 学生取消报名
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean cancelRegistration(Long activityId, String reason) {
        Long userId = LoginHelper.getUserId();
        
        // 查询最近的报名记录
        LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
        wrapper.eq(VolunteerRegistration::getActivityId, activityId)
            .eq(VolunteerRegistration::getUserId, userId)
            .eq(VolunteerRegistration::getApplyType, "1")
            .eq(VolunteerRegistration::getRegistrationStatus, "1") // 已通过
            .orderByDesc(VolunteerRegistration::getCreateTime)
            .last("LIMIT 1");
        
        VolunteerRegistration existReg = baseMapper.selectOne(wrapper);
        if (existReg == null) {
            throw new ServiceException("未找到已通过的报名记录");
        }
        
        // 创建取消报名记录
        VolunteerRegistration cancelReg = new VolunteerRegistration();
        cancelReg.setActivityId(activityId);
        cancelReg.setUserId(userId);
        cancelReg.setApplyType("2"); // 取消报名
        cancelReg.setApplyReason(reason);
        cancelReg.setRegistrationStatus("0"); // 待审核
        
        return baseMapper.insert(cancelReg) > 0;
    }

    /**
     * 审核报名申请
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean auditRegistration(Long id, String status, String auditReason) {
        VolunteerRegistration registration = baseMapper.selectById(id);
        if (registration == null) {
            throw new ServiceException("报名记录不存在");
        }
        if (!"0".equals(registration.getRegistrationStatus())) {
            throw new ServiceException("该申请已审核");
        }
        
        // 更新审核状态
        registration.setRegistrationStatus(status);
        registration.setAuditUserId(LoginHelper.getUserId());
        registration.setAuditReason(auditReason);
        registration.setAuditTime(new Date());
        
        boolean flag = baseMapper.updateById(registration) > 0;
        
        // 如果审核通过，更新活动人数
        if (flag && "1".equals(status)) {
            if ("1".equals(registration.getApplyType())) {
                // 报名通过，增加人数
                VolunteerActivity activity = activityMapper.selectById(registration.getActivityId());
                if (activity != null) {
                    activity.setCurrentParticipants(activity.getCurrentParticipants() + 1);
                    activityMapper.updateById(activity);
                }
            } else if ("2".equals(registration.getApplyType())) {
                // 取消通过，减少人数
                VolunteerActivity activity = activityMapper.selectById(registration.getActivityId());
                if (activity != null && activity.getCurrentParticipants() > 0) {
                    activity.setCurrentParticipants(activity.getCurrentParticipants() - 1);
                    activityMapper.updateById(activity);
                }
            }
        }
        
        return flag;
    }

    /**
     * 更新实际参与时长（仅记录，不累计）
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateActualDuration(Long id, BigDecimal duration, String isParticipated) {
        VolunteerRegistration registration = baseMapper.selectById(id);
        if (registration == null) {
            throw new ServiceException("报名记录不存在");
        }
        
        // 仅更新时长记录，不累计到用户志愿时长
        // 时长累计在活动结束时统一处理
        registration.setActualDuration(duration);
        registration.setIsParticipated(isParticipated);
        
        return baseMapper.updateById(registration) > 0;
    }

    /**
     * 批量设置实际参与时长（仅记录，不累计）
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean batchUpdateActualDuration(Long activityId, BigDecimal duration) {
        // 查询活动信息
        VolunteerActivity activity = activityMapper.selectById(activityId);
        if (activity == null) {
            throw new ServiceException("活动不存在");
        }
        
        // 查询所有已通过的报名记录
        LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
        wrapper.eq(VolunteerRegistration::getActivityId, activityId)
            .eq(VolunteerRegistration::getApplyType, "1")
            .eq(VolunteerRegistration::getRegistrationStatus, "1");
        
        List<VolunteerRegistration> registrations = baseMapper.selectList(wrapper);
        
        // 批量更新时长（仅记录，不累计）
        // 时长累计在活动结束时统一处理
        for (VolunteerRegistration registration : registrations) {
            registration.setActualDuration(duration);
            registration.setIsParticipated("1");
            baseMapper.updateById(registration);
        }
        
        return true;
    }

    /**
     * 查询我的报名记录
     */
    @Override
    public TableDataInfo<VolunteerRegistrationVo> queryMyRegistrations(PageQuery pageQuery) {
        Long userId = LoginHelper.getUserId();
        
        LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
        // 使用apply添加表别名
        wrapper.apply("r.user_id = {0}", userId);
        
        Page<VolunteerRegistrationVo> result = baseMapper.selectRegistrationVoPage(pageQuery.build(), wrapper);
        return TableDataInfo.build(result);
    }

    /**
     * 查询待审核的报名列表
     */
    @Override
    public TableDataInfo<VolunteerRegistrationVo> queryPendingAudit(PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
        // 使用apply添加表别名
        wrapper.apply("r.registration_status = '0'");
        
        Page<VolunteerRegistrationVo> result = baseMapper.selectRegistrationVoPage(pageQuery.build(), wrapper);
        return TableDataInfo.build(result);
    }

    /**
     * 查询当前用户已结束活动的参与记录
     */
    @Override
    public List<VolunteerParticipationVo> queryFinishedParticipations() {
        Long userId = LoginHelper.getUserId();
        return baseMapper.selectFinishedParticipations(userId);
    }

}
