package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import org.apache.ibatis.annotations.Param;
import org.dromara.common.mybatis.core.mapper.BaseMapperPlus;
import org.dromara.edu.domain.UserExt;
import org.dromara.edu.domain.vo.UserExtVo;

import java.util.List;

/**
 * 用户扩展信息Mapper接口
 *
 * @author edu
 * @date 2025-01-01
 */
public interface UserExtMapper extends BaseMapperPlus<UserExt, UserExtVo> {

    /**
     * 查询用户扩展信息列表（关联用户表）
     */
    List<UserExtVo> selectUserExtList(@Param(Constants.WRAPPER) Wrapper<UserExt> queryWrapper);

    /**
     * 分页查询用户扩展信息列表（关联用户表）
     */
    IPage<UserExtVo> selectUserExtPage(IPage<UserExt> page, @Param(Constants.WRAPPER) Wrapper<UserExt> queryWrapper);

    /**
     * 根据ID查询用户扩展信息（关联用户表）
     */
    UserExtVo selectUserExtById(@Param("id") Long id);

    /**
     * 根据用户ID查询用户扩展信息（关联用户表）
     */
    UserExtVo selectUserExtByUserId(@Param("userId") Long userId);

    /**
     * 查询学生用户扩展信息列表（排除管理员和教师，用于综测排名）
     */
    List<UserExtVo> selectStudentUserExtList(@Param(Constants.WRAPPER) Wrapper<UserExt> queryWrapper);
}
