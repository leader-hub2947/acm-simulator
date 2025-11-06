package org.dromara.edu.service.impl;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.ObjectUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.VolunteerActivity;
import org.dromara.edu.domain.VolunteerRegistration;
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.edu.domain.vo.VolunteerActivityVo;
import org.dromara.edu.mapper.VolunteerActivityMapper;
import org.dromara.edu.mapper.VolunteerRegistrationMapper;
import org.dromara.edu.service.IUserExtService;
import org.dromara.edu.service.IVolunteerActivityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 志愿活动Service业务层处理
 *
 * @author system
 * @date 2025-10-31
 */
@RequiredArgsConstructor
@Service
public class VolunteerActivityServiceImpl implements IVolunteerActivityService {

    private final VolunteerActivityMapper baseMapper;
    private final VolunteerRegistrationMapper registrationMapper;
    private final IUserExtService userExtService;

    /**
     * 查询志愿活动
     */
    @Override
    public VolunteerActivityVo queryById(Long id) {
        VolunteerActivityVo vo = baseMapper.selectVoById(id);
        if (vo != null) {
            // 计算剩余名额
            vo.setRemainingQuota(vo.getMaxParticipants() - vo.getCurrentParticipants());
            
            // 如果是学生，查询是否已报名
            if (LoginHelper.isLogin()) {
                Long userId = LoginHelper.getUserId();
                LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
                wrapper.eq(VolunteerRegistration::getActivityId, id)
                    .eq(VolunteerRegistration::getUserId, userId)
                    .eq(VolunteerRegistration::getApplyType, "1")
                    .orderByDesc(VolunteerRegistration::getCreateTime)
                    .last("LIMIT 1");
                VolunteerRegistration registration = registrationMapper.selectOne(wrapper);
                if (registration != null) {
                    vo.setHasRegistered(true);
                    vo.setRegistrationStatus(registration.getRegistrationStatus());
                } else {
                    vo.setHasRegistered(false);
                }
            }
        }
        return vo;
    }

    /**
     * 查询志愿活动列表
     */
    @Override
    public TableDataInfo<VolunteerActivityVo> queryPageList(VolunteerActivityBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerActivity> lqw = buildQueryWrapper(bo);
        Page<VolunteerActivityVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        
        // 为每个活动计算剩余名额
        result.getRecords().forEach(vo -> {
            vo.setRemainingQuota(vo.getMaxParticipants() - vo.getCurrentParticipants());
        });
        
        return TableDataInfo.build(result);
    }

    /**
     * 查询志愿活动列表
     */
    @Override
    public List<VolunteerActivityVo> queryList(VolunteerActivityBo bo) {
        LambdaQueryWrapper<VolunteerActivity> lqw = buildQueryWrapper(bo);
        List<VolunteerActivityVo> list = baseMapper.selectVoList(lqw);
        
        // 为每个活动计算剩余名额
        list.forEach(vo -> {
            vo.setRemainingQuota(vo.getMaxParticipants() - vo.getCurrentParticipants());
        });
        
        return list;
    }

    private LambdaQueryWrapper<VolunteerActivity> buildQueryWrapper(VolunteerActivityBo bo) {
        LambdaQueryWrapper<VolunteerActivity> lqw = Wrappers.lambdaQuery();
        lqw.like(StringUtils.isNotBlank(bo.getTitle()), VolunteerActivity::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getLocation()), VolunteerActivity::getLocation, bo.getLocation());
        lqw.eq(StringUtils.isNotBlank(bo.getActivityStatus()), VolunteerActivity::getActivityStatus, bo.getActivityStatus());
        lqw.ge(bo.getParams().get("beginActivityTime") != null, VolunteerActivity::getActivityTime, bo.getParams().get("beginActivityTime"));
        lqw.le(bo.getParams().get("endActivityTime") != null, VolunteerActivity::getActivityTime, bo.getParams().get("endActivityTime"));
        lqw.orderByDesc(VolunteerActivity::getCreateTime);
        return lqw;
    }

    /**
     * 新增志愿活动
     */
    @Override
    public Boolean insertByBo(VolunteerActivityBo bo) {
        VolunteerActivity add = MapstructUtils.convert(bo, VolunteerActivity.class);
        validEntityBeforeSave(add);
        // 设置默认值
        add.setCurrentParticipants(0);
        add.setActivityStatus("0"); // 默认报名中
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改志愿活动
     */
    @Override
    public Boolean updateByBo(VolunteerActivityBo bo) {
        VolunteerActivity update = MapstructUtils.convert(bo, VolunteerActivity.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(VolunteerActivity entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 批量删除志愿活动
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // 校验活动是否可以删除
            // 可以添加业务校验，比如进行中的活动不允许删除等
        }
        
        // 删除活动前，先软删除关联的报名记录
        for (Long activityId : ids) {
            LambdaQueryWrapper<VolunteerRegistration> wrapper = Wrappers.lambdaQuery();
            wrapper.eq(VolunteerRegistration::getActivityId, activityId);
            
            // 查询该活动的所有报名记录
            List<VolunteerRegistration> registrations = registrationMapper.selectList(wrapper);
            
            // 软删除报名记录（设置 del_flag = '1'）
            if (!registrations.isEmpty()) {
                List<Long> registrationIds = registrations.stream()
                    .map(VolunteerRegistration::getId)
                    .collect(Collectors.toList());
                registrationMapper.deleteByIds(registrationIds);
            }
        }
        
        // 软删除活动本身
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 更新活动状态
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateActivityStatus(Long id, String status) {
        VolunteerActivity activity = baseMapper.selectById(id);
        if (activity == null) {
            return false;
        }
        
        // 如果活动结束
        if ("2".equals(status)) {
            // 1. 自动拒绝所有待审核的报名申请
            LambdaQueryWrapper<VolunteerRegistration> pendingWrapper = Wrappers.lambdaQuery();
            pendingWrapper.eq(VolunteerRegistration::getActivityId, id)
                .eq(VolunteerRegistration::getRegistrationStatus, "0"); // 待审核
            
            List<VolunteerRegistration> pendingRegistrations = registrationMapper.selectList(pendingWrapper);
            
            if (!pendingRegistrations.isEmpty()) {
                // 判断活动是否满员
                boolean isFull = activity.getCurrentParticipants() >= activity.getMaxParticipants();
                String auditReason = isFull ? "人数已满" : "活动已结束";
                Long auditUserId = LoginHelper.getUserId();
                Date auditTime = new Date();
                
                // 批量拒绝待审核的报名
                for (VolunteerRegistration registration : pendingRegistrations) {
                    registration.setRegistrationStatus("2"); // 已拒绝
                    registration.setAuditUserId(auditUserId);
                    registration.setAuditReason(auditReason);
                    registration.setAuditTime(auditTime);
                    registrationMapper.updateById(registration);
                }
            }
            
            // 2. 累计所有实际参与者的志愿时长
            LambdaQueryWrapper<VolunteerRegistration> participatedWrapper = Wrappers.lambdaQuery();
            participatedWrapper.eq(VolunteerRegistration::getActivityId, id)
                .eq(VolunteerRegistration::getApplyType, "1") // 报名类型
                .eq(VolunteerRegistration::getRegistrationStatus, "1") // 已通过
                .eq(VolunteerRegistration::getIsParticipated, "1"); // 实际参与
            
            List<VolunteerRegistration> participatedRegistrations = registrationMapper.selectList(participatedWrapper);
            
            // 累计每个参与者的志愿时长到用户扩展信息
            for (VolunteerRegistration registration : participatedRegistrations) {
                if (registration.getActualDuration() != null && 
                    registration.getActualDuration().compareTo(BigDecimal.ZERO) > 0) {
                    // 累计到用户志愿时长
                    userExtService.addVolunteerDuration(registration.getUserId(), registration.getActualDuration());
                }
            }
        }
        
        // 更新活动状态
        activity.setActivityStatus(status);
        return baseMapper.updateById(activity) > 0;
    }

    /**
     * 获取可报名的活动列表（学生端）
     */
    @Override
    public TableDataInfo<VolunteerActivityVo> queryAvailableActivities(PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerActivity> lqw = Wrappers.lambdaQuery();
        lqw.eq(VolunteerActivity::getActivityStatus, "0") // 仅报名中的活动
            .orderByDesc(VolunteerActivity::getActivityTime);
        
        Page<VolunteerActivityVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        
        // 获取当前用户ID
        Long userId = LoginHelper.getUserId();
        
        // 查询当前用户的所有报名记录
        List<Long> activityIds = result.getRecords().stream()
            .map(VolunteerActivityVo::getId)
            .collect(Collectors.toList());
        
        if (!activityIds.isEmpty()) {
            LambdaQueryWrapper<VolunteerRegistration> regWrapper = Wrappers.lambdaQuery();
            regWrapper.eq(VolunteerRegistration::getUserId, userId)
                .in(VolunteerRegistration::getActivityId, activityIds)
                .eq(VolunteerRegistration::getApplyType, "1");
            
            List<VolunteerRegistration> registrations = registrationMapper.selectList(regWrapper);
            Map<Long, VolunteerRegistration> regMap = registrations.stream()
                .collect(Collectors.toMap(
                    VolunteerRegistration::getActivityId,
                    reg -> reg,
                    (old, newReg) -> newReg.getCreateTime().after(old.getCreateTime()) ? newReg : old
                ));
            
            // 为每个活动设置报名状态和剩余名额
            result.getRecords().forEach(vo -> {
                vo.setRemainingQuota(vo.getMaxParticipants() - vo.getCurrentParticipants());
                VolunteerRegistration reg = regMap.get(vo.getId());
                if (reg != null) {
                    vo.setHasRegistered(true);
                    vo.setRegistrationStatus(reg.getRegistrationStatus());
                } else {
                    vo.setHasRegistered(false);
                }
            });
        }
        
        return TableDataInfo.build(result);
    }

    /**
     * 增加报名人数
     */
    @Override
    public Boolean increaseParticipants(Long activityId) {
        VolunteerActivity activity = baseMapper.selectById(activityId);
        if (activity != null) {
            activity.setCurrentParticipants(activity.getCurrentParticipants() + 1);
            return baseMapper.updateById(activity) > 0;
        }
        return false;
    }

    /**
     * 减少报名人数
     */
    @Override
    public Boolean decreaseParticipants(Long activityId) {
        VolunteerActivity activity = baseMapper.selectById(activityId);
        if (activity != null && activity.getCurrentParticipants() > 0) {
            activity.setCurrentParticipants(activity.getCurrentParticipants() - 1);
            return baseMapper.updateById(activity) > 0;
        }
        return false;
    }

}
