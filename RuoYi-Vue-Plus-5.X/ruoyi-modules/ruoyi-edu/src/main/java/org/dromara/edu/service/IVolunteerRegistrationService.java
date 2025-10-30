package org.dromara.edu.service;

import org.dromara.edu.domain.vo.VolunteerRegistrationVo;
import org.dromara.edu.domain.bo.VolunteerRegistrationBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 志愿活动报名Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IVolunteerRegistrationService {

    /**
     * 查询志愿活动报名
     *
     * @param id 主键
     * @return 志愿活动报名
     */
    VolunteerRegistrationVo queryById(Long id);

    /**
     * 分页查询志愿活动报名列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 志愿活动报名分页列表
     */
    TableDataInfo<VolunteerRegistrationVo> queryPageList(VolunteerRegistrationBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的志愿活动报名列表
     *
     * @param bo 查询条件
     * @return 志愿活动报名列表
     */
    List<VolunteerRegistrationVo> queryList(VolunteerRegistrationBo bo);

    /**
     * 新增志愿活动报名
     *
     * @param bo 志愿活动报名
     * @return 是否新增成功
     */
    Boolean insertByBo(VolunteerRegistrationBo bo);

    /**
     * 修改志愿活动报名
     *
     * @param bo 志愿活动报名
     * @return 是否修改成功
     */
    Boolean updateByBo(VolunteerRegistrationBo bo);

    /**
     * 校验并批量删除志愿活动报名信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
