package org.dromara.edu.controller;

import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.vo.UserProblemStatusVo;
import org.dromara.edu.domain.vo.UserStatisticsVo;
import org.dromara.edu.service.IStatisticsService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 统计控制器
 *
 * @author Lion Li
 * @date 2025-11-04
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/statistics")
public class StatisticsController extends BaseController {

    private final IStatisticsService statisticsService;

    /**
     * 获取当前用户的学习统计信息
     */
    @GetMapping("/user")
    public R<UserStatisticsVo> getUserStatistics() {
        Long userId = LoginHelper.getUserId();
        return R.ok(statisticsService.getUserStatistics(userId));
    }

    /**
     * 获取用户题目状态列表
     *
     * @param userId 用户ID（可选，默认当前用户）
     */
    @GetMapping("/problemStatus")
    public R<List<UserProblemStatusVo>> getUserProblemStatus(
        @RequestParam(required = false) Long userId) {
        
        if (userId == null) {
            userId = LoginHelper.getUserId();
        }
        
        return R.ok(statisticsService.getUserProblemStatus(userId));
    }
}

