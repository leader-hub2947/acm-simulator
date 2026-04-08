package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.apache.ibatis.annotations.Param;
import org.dromara.common.mybatis.core.mapper.BaseMapperPlus;
import org.dromara.edu.domain.VolunteerRegistration;
import org.dromara.edu.domain.vo.VolunteerParticipationVo;
import org.dromara.edu.domain.vo.VolunteerRegistrationVo;

import java.util.List;

/**
 * 志愿活动报名Mapper接口
 *
 * @author system
 * @date 2025-10-31
 */
public interface VolunteerRegistrationMapper extends BaseMapperPlus<VolunteerRegistration, VolunteerRegistrationVo> {

    /**
     * 查询报名详情（带关联）
     */
    VolunteerRegistrationVo selectRegistrationVoById(@Param("id") Long id);

    /**
     * 查询报名列表（带关联）
     */
    List<VolunteerRegistrationVo> selectRegistrationVoList(@Param(Constants.WRAPPER) Wrapper<VolunteerRegistration> queryWrapper);

    /**
     * 分页查询报名列表（带关联）
     */
    Page<VolunteerRegistrationVo> selectRegistrationVoPage(Page<VolunteerRegistration> page, @Param(Constants.WRAPPER) Wrapper<VolunteerRegistration> queryWrapper);

    /**
     * 查询当前用户已结束活动的参与记录
     */
    List<VolunteerParticipationVo> selectFinishedParticipations(@Param("userId") Long userId);

}
