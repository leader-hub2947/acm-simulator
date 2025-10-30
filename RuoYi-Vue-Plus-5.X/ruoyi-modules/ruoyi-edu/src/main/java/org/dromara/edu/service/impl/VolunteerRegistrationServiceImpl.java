package org.dromara.edu.service.impl;

import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;
import org.dromara.edu.domain.VolunteerRegistration;
import org.dromara.edu.mapper.VolunteerRegistrationMapper;
import org.dromara.edu.service.IVolunteerRegistrationService;

import java.util.List;
import java.util.Map;
import java.util.Collection;

/**
 * 志愿活动报名Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class VolunteerRegistrationServiceImpl implements IVolunteerRegistrationService {

    private final VolunteerRegistrationMapper baseMapper;

    /**
     * 查询志愿活动报名
     *
     * @param id 主键
     * @return 志愿活动报名
     */
    @Override
    public VolunteerRegistrationVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询志愿活动报名列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 志愿活动报名分页列表
     */
    @Override
    public TableDataInfo<VolunteerRegistrationVo> queryPageList(VolunteerRegistrationBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerRegistration> lqw = buildQueryWrapper(bo);
        Page<VolunteerRegistrationVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的志愿活动报名列表
     *
     * @param bo 查询条件
     * @return 志愿活动报名列表
     */
    @Override
    public List<VolunteerRegistrationVo> queryList(VolunteerRegistrationBo bo) {
        LambdaQueryWrapper<VolunteerRegistration> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<VolunteerRegistration> buildQueryWrapper(VolunteerRegistrationBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<VolunteerRegistration> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(VolunteerRegistration::getId);
        lqw.eq(bo.getActivityId() != null, VolunteerRegistration::getActivityId, bo.getActivityId());
        lqw.eq(bo.getUserId() != null, VolunteerRegistration::getUserId, bo.getUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getApplyType()), VolunteerRegistration::getApplyType, bo.getApplyType());
        lqw.eq(StringUtils.isNotBlank(bo.getApplyReason()), VolunteerRegistration::getApplyReason, bo.getApplyReason());
        lqw.eq(StringUtils.isNotBlank(bo.getRegistrationStatus()), VolunteerRegistration::getRegistrationStatus, bo.getRegistrationStatus());
        lqw.eq(bo.getAuditUserId() != null, VolunteerRegistration::getAuditUserId, bo.getAuditUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getAuditReason()), VolunteerRegistration::getAuditReason, bo.getAuditReason());
        lqw.eq(bo.getAuditTime() != null, VolunteerRegistration::getAuditTime, bo.getAuditTime());
        lqw.eq(bo.getActualDuration() != null, VolunteerRegistration::getActualDuration, bo.getActualDuration());
        lqw.eq(StringUtils.isNotBlank(bo.getIsParticipated()), VolunteerRegistration::getIsParticipated, bo.getIsParticipated());
        return lqw;
    }

    /**
     * 新增志愿活动报名
     *
     * @param bo 志愿活动报名
     * @return 是否新增成功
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
     *
     * @param bo 志愿活动报名
     * @return 是否修改成功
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
    private void validEntityBeforeSave(VolunteerRegistration entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除志愿活动报名信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if(isValid){
            //TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }
}
