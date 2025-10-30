package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.ExamProblem;
import org.dromara.edu.domain.bo.ExamProblemBo;
import org.dromara.edu.domain.vo.ExamProblemVo;
import org.dromara.edu.mapper.ExamProblemMapper;
import org.dromara.edu.service.IExamProblemService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 考试题目关联Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@RequiredArgsConstructor
@Service
public class ExamProblemServiceImpl implements IExamProblemService {

    private final ExamProblemMapper baseMapper;

    /**
     * 查询考试题目关联
     *
     * @param id 主键
     * @return 考试题目关联
     */
    @Override
    public ExamProblemVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询考试题目关联列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试题目关联分页列表
     */
    @Override
    public TableDataInfo<ExamProblemVo> queryPageList(ExamProblemBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<ExamProblem> lqw = buildQueryWrapper(bo);
        Page<ExamProblemVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的考试题目关联列表
     *
     * @param bo 查询条件
     * @return 考试题目关联列表
     */
    @Override
    public List<ExamProblemVo> queryList(ExamProblemBo bo) {
        LambdaQueryWrapper<ExamProblem> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    /**
     * 根据考试ID查询题目列表
     *
     * @param examId 考试ID
     * @return 考试题目列表
     */
    @Override
    public List<ExamProblemVo> queryByExamId(Long examId) {
        LambdaQueryWrapper<ExamProblem> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamProblem::getExamId, examId);
        lqw.orderByAsc(ExamProblem::getSortOrder);
        return baseMapper.selectExamProblemVoList(lqw);
    }

    private LambdaQueryWrapper<ExamProblem> buildQueryWrapper(ExamProblemBo bo) {
        LambdaQueryWrapper<ExamProblem> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getExamId() != null, ExamProblem::getExamId, bo.getExamId());
        lqw.eq(bo.getProblemId() != null, ExamProblem::getProblemId, bo.getProblemId());
        lqw.orderByAsc(ExamProblem::getSortOrder);
        return lqw;
    }

    /**
     * 新增考试题目关联
     *
     * @param bo 考试题目关联
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(ExamProblemBo bo) {
        ExamProblem add = MapstructUtils.convert(bo, ExamProblem.class);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 批量新增考试题目
     *
     * @param examId     考试ID
     * @param problemIds 题目ID列表
     * @return 是否新增成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean batchInsert(Long examId, List<Long> problemIds) {
        if (problemIds == null || problemIds.isEmpty()) {
            return false;
        }
        
        // 查询已存在的题目ID列表
        LambdaQueryWrapper<ExamProblem> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamProblem::getExamId, examId);
        List<ExamProblem> existingProblems = baseMapper.selectList(lqw);
        Set<Long> existingProblemIds = existingProblems.stream()
            .map(ExamProblem::getProblemId)
            .collect(Collectors.toSet());
        
        // 过滤出不存在的题目ID
        List<Long> newProblemIds = problemIds.stream()
            .filter(id -> !existingProblemIds.contains(id))
            .collect(Collectors.toList());
        
        if (newProblemIds.isEmpty()) {
            return true; // 所有题目都已存在，跳过
        }
        
        // 获取当前最大排序号
        int maxSortOrder = existingProblems.stream()
            .mapToInt(ExamProblem::getSortOrder)
            .max()
            .orElse(0);
        
        // 默认分值为10分
        BigDecimal defaultScore = new BigDecimal("10.00");
        
        // 批量插入新题目
        for (int i = 0; i < newProblemIds.size(); i++) {
            ExamProblem examProblem = new ExamProblem();
            examProblem.setExamId(examId);
            examProblem.setProblemId(newProblemIds.get(i));
            examProblem.setScore(defaultScore);
            examProblem.setSortOrder(maxSortOrder + i + 1);
            baseMapper.insert(examProblem);
        }
        
        return true;
    }

    /**
     * 修改考试题目关联
     *
     * @param bo 考试题目关联
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(ExamProblemBo bo) {
        ExamProblem update = MapstructUtils.convert(bo, ExamProblem.class);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 校验并批量删除考试题目关联信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // 可以在这里添加删除前的校验逻辑
        }
        return baseMapper.deleteBatchIds(ids) > 0;
    }

    /**
     * 删除考试的所有题目
     *
     * @param examId 考试ID
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteByExamId(Long examId) {
        LambdaQueryWrapper<ExamProblem> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamProblem::getExamId, examId);
        return baseMapper.delete(lqw) > 0;
    }

    /**
     * 根据考试ID和题目ID删除考试题目
     *
     * @param examId 考试ID
     * @param problemId 题目ID
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteByExamIdAndProblemId(Long examId, Long problemId) {
        LambdaQueryWrapper<ExamProblem> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamProblem::getExamId, examId);
        lqw.eq(ExamProblem::getProblemId, problemId);
        return baseMapper.delete(lqw) > 0;
    }
}
