package org.dromara.edu.service;

import org.dromara.edu.domain.vo.VolunteerActivityVo;
import org.dromara.edu.domain.bo.VolunteerActivityBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 志愿活动Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IVolunteerActivityService {

    /**
     * 查询志愿活动
     *
     * @param id 主键
     * @return 志愿活动
     */
    VolunteerActivityVo queryById(Long id);

    /**
     * 分页查询志愿活动列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 志愿活动分页列表
     */
    TableDataInfo<VolunteerActivityVo> queryPageList(VolunteerActivityBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的志愿活动列表
     *
     * @param bo 查询条件
     * @return 志愿活动列表
     */
    List<VolunteerActivityVo> queryList(VolunteerActivityBo bo);

    /**
     * 新增志愿活动
     *
     * @param bo 志愿活动
     * @return 是否新增成功
     */
    Boolean insertByBo(VolunteerActivityBo bo);

    /**
     * 修改志愿活动
     *
     * @param bo 志愿活动
     * @return 是否修改成功
     */
    Boolean updateByBo(VolunteerActivityBo bo);

    /**
     * 校验并批量删除志愿活动信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
