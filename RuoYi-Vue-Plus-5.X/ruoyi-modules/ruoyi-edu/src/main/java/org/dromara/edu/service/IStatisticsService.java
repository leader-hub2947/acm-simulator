package org.dromara.edu.service;

import org.dromara.edu.domain.vo.UserProblemStatusVo;
import org.dromara.edu.domain.vo.UserStatisticsVo;

import java.util.List;

/**
 * 统计Service接口
 *
 * @author Lion Li
 * @date 2025-11-04
 */
public interface IStatisticsService {

    /**
     * 获取用户统计信息
     *
     * @param userId 用户ID
     * @return 用户统计信息
     */
    UserStatisticsVo getUserStatistics(Long userId);

    /**
     * 获取用户题目状态列表
     *
     * @param userId 用户ID
     * @return 用户题目状态列表
     */
    List<UserProblemStatusVo> getUserProblemStatus(Long userId);
}

