package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.vo.AssessmentStatVo;

import java.util.List;

/**
 * 综测统计Service接口
 *
 * @author ruoyi
 * @date 2025-11-05
 */
public interface IAssessmentStatService {

    /**
     * 查询综测统计排名列表（分页）
     *
     * @param userId 当前登录用户ID
     * @param college 学院（可选）
     * @param major 专业（可选）
     * @param className 班级（可选）
     * @param pageQuery 分页参数
     * @return 综测统计列表
     */
    TableDataInfo<AssessmentStatVo> queryRankingList(Long userId, String college, String major, String className, PageQuery pageQuery);

    /**
     * 查询综测统计排名列表（全部）
     *
     * @param userId 当前登录用户ID
     * @param college 学院（可选）
     * @param major 专业（可选）
     * @param className 班级（可选）
     * @return 综测统计列表
     */
    List<AssessmentStatVo> queryRankingList(Long userId, String college, String major, String className);

    /**
     * 查询个人综测统计
     *
     * @param userId 用户ID
     * @return 个人综测统计
     */
    AssessmentStatVo queryPersonalStat(Long userId);
}

