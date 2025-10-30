package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.UserExtBo;
import org.dromara.edu.domain.vo.UserExtVo;

import java.util.Collection;
import java.util.List;

/**
 * 用户扩展信息Service接口
 *
 * @author edu
 * @date 2025-01-01
 */
public interface IUserExtService {

    /**
     * 查询用户扩展信息
     */
    UserExtVo queryById(Long id);

    /**
     * 根据用户ID查询用户扩展信息
     */
    UserExtVo queryByUserId(Long userId);

    /**
     * 查询用户扩展信息列表
     */
    TableDataInfo<UserExtVo> queryPageList(UserExtBo bo, PageQuery pageQuery);

    /**
     * 查询用户扩展信息列表
     */
    List<UserExtVo> queryList(UserExtBo bo);

    /**
     * 新增用户扩展信息
     */
    Boolean insertByBo(UserExtBo bo);

    /**
     * 修改用户扩展信息
     */
    Boolean updateByBo(UserExtBo bo);

    /**
     * 校验并批量删除用户扩展信息信息
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 更新志愿时长
     */
    Boolean updateVolunteerHours(Long userId, java.math.BigDecimal hours);

    /**
     * 计算并更新综测总分
     */
    Boolean calculateAndUpdateTotalScore(Long userId);
}
