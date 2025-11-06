package org.dromara.edu.service.impl;

import cn.hutool.core.util.ObjectUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.UserExt;
import org.dromara.edu.domain.vo.AssessmentStatVo;
import org.dromara.edu.domain.vo.UserExtVo;
import org.dromara.edu.mapper.UserExtMapper;
import org.dromara.edu.service.IAssessmentStatService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 综测统计Service业务层处理
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@RequiredArgsConstructor
@Service
public class AssessmentStatServiceImpl implements IAssessmentStatService {

    private final UserExtMapper userExtMapper;

    /**
     * 查询综测统计排名列表（分页）
     */
    @Override
    public TableDataInfo<AssessmentStatVo> queryRankingList(Long userId, String college, String major, String className, PageQuery pageQuery) {
        List<AssessmentStatVo> allList = queryRankingList(userId, college, major, className);
        
        // 手动分页
        int pageNum = (int) pageQuery.getPageNum();
        int pageSize = (int) pageQuery.getPageSize();
        int total = allList.size();
        int fromIndex = (pageNum - 1) * pageSize;
        int toIndex = Math.min(fromIndex + pageSize, total);
        
        List<AssessmentStatVo> pageList;
        if (fromIndex < total) {
            pageList = allList.subList(fromIndex, toIndex);
        } else {
            pageList = List.of();
        }
        
        Page<AssessmentStatVo> page = new Page<>(pageNum, pageSize, total);
        page.setRecords(pageList);
        
        return TableDataInfo.build(page);
    }

    /**
     * 查询综测统计排名列表（全部）
     */
    @Override
    public List<AssessmentStatVo> queryRankingList(Long userId, String college, String major, String className) {
        // 获取当前用户的角色和班级信息
        UserExtVo currentUserExt = userExtMapper.selectUserExtByUserId(userId);
        
        // 构建查询条件
        LambdaQueryWrapper<UserExt> lqw = Wrappers.lambdaQuery();
        lqw.like(StringUtils.isNotBlank(college), UserExt::getCollege, college);
        lqw.like(StringUtils.isNotBlank(major), UserExt::getMajor, major);
        
        // 根据角色设置查询范围
        if (LoginHelper.isSuperAdmin()) {
            // 超级管理员：查看所有学生
            lqw.like(StringUtils.isNotBlank(className), UserExt::getClassName, className);
        } else if (hasRole("admin")) {
            // 管理员：查看所有学生
            lqw.like(StringUtils.isNotBlank(className), UserExt::getClassName, className);
        } else if (hasRole("teacher")) {
            // 教师：只查看自己辅导的班级
            if (currentUserExt != null && StringUtils.isNotBlank(currentUserExt.getClassName())) {
                // 如果教师有班级信息，只查看该班级；如果参数传了className，则按参数过滤
                String teacherClass = StringUtils.isNotBlank(className) ? className : currentUserExt.getClassName();
                lqw.eq(UserExt::getClassName, teacherClass);
            } else {
                // 教师没有班级信息，则按参数查询
                lqw.like(StringUtils.isNotBlank(className), UserExt::getClassName, className);
            }
        } else {
            // 学生：只查看自己班级
            if (currentUserExt != null && StringUtils.isNotBlank(currentUserExt.getClassName())) {
                lqw.eq(UserExt::getClassName, currentUserExt.getClassName());
            } else {
                // 学生没有班级信息，返回空列表
                return List.of();
            }
        }
        
        // 只查询学生用户（排除管理员和教师）
        List<UserExtVo> userExtVoList = userExtMapper.selectStudentUserExtList(lqw);
        
        // 转换为统计VO并计算排名
        List<AssessmentStatVo> statList = userExtVoList.stream()
            .map(this::convertToStatVoFromVo)
            .sorted(Comparator.comparing(AssessmentStatVo::getScoreTotal).reversed())
            .collect(Collectors.toList());
        
        // 设置排名
        for (int i = 0; i < statList.size(); i++) {
            statList.get(i).setRanking(i + 1);
        }
        
        return statList;
    }

    /**
     * 检查是否有指定角色
     */
    private boolean hasRole(String roleKey) {
        return LoginHelper.getLoginUser().getRoles().stream()
            .anyMatch(role -> roleKey.equals(role));
    }

    /**
     * 查询个人综测统计
     */
    @Override
    public AssessmentStatVo queryPersonalStat(Long userId) {
        UserExt userExt = userExtMapper.selectOne(Wrappers.lambdaQuery(UserExt.class)
            .eq(UserExt::getUserId, userId));
        
        if (userExt == null) {
            return null;
        }
        
        AssessmentStatVo statVo = convertToStatVo(userExt);
        
        // 查询同班级排名（使用当前用户ID，会自动根据角色调整范围）
        List<AssessmentStatVo> classRanking = queryRankingList(
            userId,
            userExt.getCollege(), 
            userExt.getMajor(), 
            userExt.getClassName()
        );
        
        for (int i = 0; i < classRanking.size(); i++) {
            if (classRanking.get(i).getUserId().equals(userId)) {
                statVo.setRanking(i + 1);
                break;
            }
        }
        
        return statVo;
    }

    /**
     * 转换UserExt为AssessmentStatVo
     */
    private AssessmentStatVo convertToStatVo(UserExt userExt) {
        AssessmentStatVo vo = new AssessmentStatVo();
        vo.setUserId(userExt.getUserId());
        vo.setUserName(userExt.getName());
        vo.setStudentNo(userExt.getStudentNo());
        vo.setClassName(userExt.getClassName());
        vo.setCollege(userExt.getCollege());
        vo.setMajor(userExt.getMajor());
        
        // 德育分数
        BigDecimal moralBase = ObjectUtil.defaultIfNull(userExt.getScoreMoralBase(), BigDecimal.ZERO);
        BigDecimal moralExtra = ObjectUtil.defaultIfNull(userExt.getScoreMoralExtra(), BigDecimal.ZERO);
        vo.setScoreMoralBase(moralBase);
        vo.setScoreMoralExtra(moralExtra);
        vo.setScoreMoralTotal(moralBase.add(moralExtra));
        
        // 智育分数
        BigDecimal intellectualBase = ObjectUtil.defaultIfNull(userExt.getScoreIntellectualBase(), BigDecimal.ZERO);
        BigDecimal intellectualExtra = ObjectUtil.defaultIfNull(userExt.getScoreIntellectualExtra(), BigDecimal.ZERO);
        vo.setScoreIntellectualBase(intellectualBase);
        vo.setScoreIntellectualExtra(intellectualExtra);
        vo.setScoreIntellectualTotal(intellectualBase.add(intellectualExtra));
        
        // 体育分数
        BigDecimal physicalBase = ObjectUtil.defaultIfNull(userExt.getScorePhysicalBase(), BigDecimal.ZERO);
        BigDecimal physicalExtra = ObjectUtil.defaultIfNull(userExt.getScorePhysicalExtra(), BigDecimal.ZERO);
        vo.setScorePhysicalBase(physicalBase);
        vo.setScorePhysicalExtra(physicalExtra);
        vo.setScorePhysicalTotal(physicalBase.add(physicalExtra));
        
        // 其他加分
        vo.setScoreOther(ObjectUtil.defaultIfNull(userExt.getScoreOther(), BigDecimal.ZERO));
        
        // 综测总分
        vo.setScoreTotal(ObjectUtil.defaultIfNull(userExt.getScoreTotal(), BigDecimal.ZERO));
        
        return vo;
    }

    /**
     * 转换UserExtVo为AssessmentStatVo
     */
    private AssessmentStatVo convertToStatVoFromVo(UserExtVo userExtVo) {
        AssessmentStatVo vo = new AssessmentStatVo();
        vo.setUserId(userExtVo.getUserId());
        vo.setUserName(userExtVo.getName());
        vo.setStudentNo(userExtVo.getStudentNo());
        vo.setClassName(userExtVo.getClassName());
        vo.setCollege(userExtVo.getCollege());
        vo.setMajor(userExtVo.getMajor());
        
        // 德育分数
        BigDecimal moralBase = ObjectUtil.defaultIfNull(userExtVo.getScoreMoralBase(), BigDecimal.ZERO);
        BigDecimal moralExtra = ObjectUtil.defaultIfNull(userExtVo.getScoreMoralExtra(), BigDecimal.ZERO);
        vo.setScoreMoralBase(moralBase);
        vo.setScoreMoralExtra(moralExtra);
        vo.setScoreMoralTotal(moralBase.add(moralExtra));
        
        // 智育分数
        BigDecimal intellectualBase = ObjectUtil.defaultIfNull(userExtVo.getScoreIntellectualBase(), BigDecimal.ZERO);
        BigDecimal intellectualExtra = ObjectUtil.defaultIfNull(userExtVo.getScoreIntellectualExtra(), BigDecimal.ZERO);
        vo.setScoreIntellectualBase(intellectualBase);
        vo.setScoreIntellectualExtra(intellectualExtra);
        vo.setScoreIntellectualTotal(intellectualBase.add(intellectualExtra));
        
        // 体育分数
        BigDecimal physicalBase = ObjectUtil.defaultIfNull(userExtVo.getScorePhysicalBase(), BigDecimal.ZERO);
        BigDecimal physicalExtra = ObjectUtil.defaultIfNull(userExtVo.getScorePhysicalExtra(), BigDecimal.ZERO);
        vo.setScorePhysicalBase(physicalBase);
        vo.setScorePhysicalExtra(physicalExtra);
        vo.setScorePhysicalTotal(physicalBase.add(physicalExtra));
        
        // 其他加分
        vo.setScoreOther(ObjectUtil.defaultIfNull(userExtVo.getScoreOther(), BigDecimal.ZERO));
        
        // 综测总分
        vo.setScoreTotal(ObjectUtil.defaultIfNull(userExtVo.getScoreTotal(), BigDecimal.ZERO));
        
        return vo;
    }
}

