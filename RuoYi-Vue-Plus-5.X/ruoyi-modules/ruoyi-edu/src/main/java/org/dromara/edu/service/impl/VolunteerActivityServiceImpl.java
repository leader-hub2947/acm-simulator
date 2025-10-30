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
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.edu.domain.vo.VolunteerActivityVo;
import org.dromara.edu.domain.VolunteerActivity;
import org.dromara.edu.mapper.VolunteerActivityMapper;
import org.dromara.edu.service.IVolunteerActivityService;

import java.util.List;
import java.util.Map;
import java.util.Collection;

/**
 * 志愿活动Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class VolunteerActivityServiceImpl implements IVolunteerActivityService {

    private final VolunteerActivityMapper baseMapper;

    /**
     * 查询志愿活动
     *
     * @param id 主键
     * @return 志愿活动
     */
    @Override
    public VolunteerActivityVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询志愿活动列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 志愿活动分页列表
     */
    @Override
    public TableDataInfo<VolunteerActivityVo> queryPageList(VolunteerActivityBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<VolunteerActivity> lqw = buildQueryWrapper(bo);
        Page<VolunteerActivityVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的志愿活动列表
     *
     * @param bo 查询条件
     * @return 志愿活动列表
     */
    @Override
    public List<VolunteerActivityVo> queryList(VolunteerActivityBo bo) {
        LambdaQueryWrapper<VolunteerActivity> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<VolunteerActivity> buildQueryWrapper(VolunteerActivityBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<VolunteerActivity> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(VolunteerActivity::getId);
        lqw.eq(StringUtils.isNotBlank(bo.getTitle()), VolunteerActivity::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getDescription()), VolunteerActivity::getDescription, bo.getDescription());
        lqw.eq(StringUtils.isNotBlank(bo.getLocation()), VolunteerActivity::getLocation, bo.getLocation());
        lqw.eq(bo.getActivityTime() != null, VolunteerActivity::getActivityTime, bo.getActivityTime());
        lqw.eq(bo.getDuration() != null, VolunteerActivity::getDuration, bo.getDuration());
        lqw.eq(bo.getMaxParticipants() != null, VolunteerActivity::getMaxParticipants, bo.getMaxParticipants());
        lqw.eq(bo.getCurrentParticipants() != null, VolunteerActivity::getCurrentParticipants, bo.getCurrentParticipants());
        lqw.eq(StringUtils.isNotBlank(bo.getActivityStatus()), VolunteerActivity::getActivityStatus, bo.getActivityStatus());
        lqw.eq(StringUtils.isNotBlank(bo.getContactPerson()), VolunteerActivity::getContactPerson, bo.getContactPerson());
        lqw.eq(StringUtils.isNotBlank(bo.getContactPhone()), VolunteerActivity::getContactPhone, bo.getContactPhone());
        return lqw;
    }

    /**
     * 新增志愿活动
     *
     * @param bo 志愿活动
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(VolunteerActivityBo bo) {
        VolunteerActivity add = MapstructUtils.convert(bo, VolunteerActivity.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改志愿活动
     *
     * @param bo 志愿活动
     * @return 是否修改成功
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
    private void validEntityBeforeSave(VolunteerActivity entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除志愿活动信息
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
