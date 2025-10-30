package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.UserExt;
import org.dromara.edu.domain.bo.UserExtBo;
import org.dromara.edu.domain.vo.UserExtVo;
import org.dromara.edu.mapper.UserExtMapper;
import org.dromara.edu.service.IUserExtService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Map;

/**
 * 用户扩展信息Service业务层处理
 *
 * @author edu
 * @date 2025-01-01
 */
@RequiredArgsConstructor
@Service
public class UserExtServiceImpl implements IUserExtService {

    private final UserExtMapper baseMapper;

    /**
     * 查询用户扩展信息
     */
    @Override
    public UserExtVo queryById(Long id){
        return baseMapper.selectUserExtById(id);
    }

    /**
     * 根据用户ID查询用户扩展信息
     */
    @Override
    public UserExtVo queryByUserId(Long userId) {
        return baseMapper.selectUserExtByUserId(userId);
    }

    /**
     * 查询用户扩展信息列表
     */
    @Override
    public TableDataInfo<UserExtVo> queryPageList(UserExtBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<UserExt> lqw = buildQueryWrapper(bo);
        Page<UserExt> page = pageQuery.build();
        IPage<UserExtVo> result = baseMapper.selectUserExtPage(page, lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询用户扩展信息列表
     */
    @Override
    public List<UserExtVo> queryList(UserExtBo bo) {
        LambdaQueryWrapper<UserExt> lqw = buildQueryWrapper(bo);
        return baseMapper.selectUserExtList(lqw);
    }

    private LambdaQueryWrapper<UserExt> buildQueryWrapper(UserExtBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<UserExt> lqw = Wrappers.lambdaQuery(UserExt.class);
        lqw.eq(bo.getUserId() != null, UserExt::getUserId, bo.getUserId());
        lqw.like(StringUtils.isNotBlank(bo.getCollege()), UserExt::getCollege, bo.getCollege());
        lqw.like(StringUtils.isNotBlank(bo.getMajor()), UserExt::getMajor, bo.getMajor());
        lqw.like(StringUtils.isNotBlank(bo.getClassName()), UserExt::getClassName, bo.getClassName());
        lqw.like(StringUtils.isNotBlank(bo.getStudentNo()), UserExt::getStudentNo, bo.getStudentNo());
        lqw.orderByDesc(UserExt::getCreateTime);
        return lqw;
    }

    /**
     * 新增用户扩展信息
     */
    @Override
    public Boolean insertByBo(UserExtBo bo) {
        UserExt add = MapstructUtils.convert(bo, UserExt.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改用户扩展信息
     */
    @Override
    public Boolean updateByBo(UserExtBo bo) {
        UserExt update = MapstructUtils.convert(bo, UserExt.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(UserExt entity){
        // 计算综测总分
        BigDecimal moralTotal = (entity.getScoreMoralBase() == null ? BigDecimal.ZERO : entity.getScoreMoralBase())
            .add(entity.getScoreMoralExtra() == null ? BigDecimal.ZERO : entity.getScoreMoralExtra());
        BigDecimal intellectualTotal = (entity.getScoreIntellectualBase() == null ? BigDecimal.ZERO : entity.getScoreIntellectualBase())
            .add(entity.getScoreIntellectualExtra() == null ? BigDecimal.ZERO : entity.getScoreIntellectualExtra());
        BigDecimal physicalTotal = (entity.getScorePhysicalBase() == null ? BigDecimal.ZERO : entity.getScorePhysicalBase())
            .add(entity.getScorePhysicalExtra() == null ? BigDecimal.ZERO : entity.getScorePhysicalExtra());
        BigDecimal otherTotal = entity.getScoreOther() == null ? BigDecimal.ZERO : entity.getScoreOther();

        entity.setScoreTotal(moralTotal.add(intellectualTotal).add(physicalTotal).add(otherTotal));
    }

    /**
     * 批量删除用户扩展信息
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if(isValid){
            // 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 更新志愿时长
     */
    @Override
    public Boolean updateVolunteerHours(Long userId, BigDecimal hours) {
        UserExt userExt = baseMapper.selectOne(Wrappers.lambdaQuery(UserExt.class)
            .eq(UserExt::getUserId, userId));
        if (userExt == null) {
            return false;
        }
        BigDecimal currentHours = userExt.getVolunteerCompleted() == null ? BigDecimal.ZERO : userExt.getVolunteerCompleted();
        userExt.setVolunteerCompleted(currentHours.add(hours));
        return baseMapper.updateById(userExt) > 0;
    }

    /**
     * 计算并更新综测总分
     */
    @Override
    public Boolean calculateAndUpdateTotalScore(Long userId) {
        UserExt userExt = baseMapper.selectOne(Wrappers.lambdaQuery(UserExt.class)
            .eq(UserExt::getUserId, userId));
        if (userExt == null) {
            return false;
        }
        validEntityBeforeSave(userExt);
        return baseMapper.updateById(userExt) > 0;
    }
}
