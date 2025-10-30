package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.ExamProblemBo;
import org.dromara.edu.domain.vo.ExamProblemVo;

import java.util.Collection;
import java.util.List;

/**
 * 考试题目关联Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IExamProblemService {

    /**
     * 查询考试题目关联
     *
     * @param id 主键
     * @return 考试题目关联
     */
    ExamProblemVo queryById(Long id);

    /**
     * 分页查询考试题目关联列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试题目关联分页列表
     */
    TableDataInfo<ExamProblemVo> queryPageList(ExamProblemBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的考试题目关联列表
     *
     * @param bo 查询条件
     * @return 考试题目关联列表
     */
    List<ExamProblemVo> queryList(ExamProblemBo bo);

    /**
     * 根据考试ID查询题目列表
     *
     * @param examId 考试ID
     * @return 考试题目列表
     */
    List<ExamProblemVo> queryByExamId(Long examId);

    /**
     * 新增考试题目关联
     *
     * @param bo 考试题目关联
     * @return 是否新增成功
     */
    Boolean insertByBo(ExamProblemBo bo);

    /**
     * 批量新增考试题目
     *
     * @param examId 考试ID
     * @param problemIds 题目ID列表
     * @return 是否新增成功
     */
    Boolean batchInsert(Long examId, List<Long> problemIds);

    /**
     * 修改考试题目关联
     *
     * @param bo 考试题目关联
     * @return 是否修改成功
     */
    Boolean updateByBo(ExamProblemBo bo);

    /**
     * 校验并批量删除考试题目关联信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 删除考试的所有题目
     *
     * @param examId 考试ID
     * @return 是否删除成功
     */
    Boolean deleteByExamId(Long examId);

    /**
     * 根据考试ID和题目ID删除考试题目
     *
     * @param examId 考试ID
     * @param problemId 题目ID
     * @return 是否删除成功
     */
    Boolean deleteByExamIdAndProblemId(Long examId, Long problemId);
}

