package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.ExamStudentBo;
import org.dromara.edu.domain.vo.ExamStudentVo;

import java.util.Collection;
import java.util.List;

/**
 * 考试学生关联Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IExamStudentService {

    /**
     * 查询考试学生关联
     *
     * @param id 主键
     * @return 考试学生关联
     */
    ExamStudentVo queryById(Long id);

    /**
     * 分页查询考试学生关联列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试学生关联分页列表
     */
    TableDataInfo<ExamStudentVo> queryPageList(ExamStudentBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的考试学生关联列表
     *
     * @param bo 查询条件
     * @return 考试学生关联列表
     */
    List<ExamStudentVo> queryList(ExamStudentBo bo);

    /**
     * 根据考试ID查询学生列表（排名）
     *
     * @param examId 考试ID
     * @return 考试学生列表
     */
    List<ExamStudentVo> queryRankingByExamId(Long examId);

    /**
     * 查询学生的考试记录
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 考试学生记录
     */
    ExamStudentVo queryByExamIdAndUserId(Long examId, Long userId);

    /**
     * 新增考试学生关联
     *
     * @param bo 考试学生关联
     * @return 是否新增成功
     */
    Boolean insertByBo(ExamStudentBo bo);

    /**
     * 批量添加考试学生
     *
     * @param examId 考试ID
     * @param userIds 学生ID列表
     * @return 是否新增成功
     */
    Boolean batchInsert(Long examId, List<Long> userIds);

    /**
     * 修改考试学生关联
     *
     * @param bo 考试学生关联
     * @return 是否修改成功
     */
    Boolean updateByBo(ExamStudentBo bo);

    /**
     * 开始考试
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否成功
     */
    Boolean startExam(Long examId, Long userId);

    /**
     * 提交考试
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否成功
     */
    Boolean submitExam(Long examId, Long userId);

    /**
     * 计算考试成绩并更新排名
     *
     * @param examId 考试ID
     * @return 是否成功
     */
    Boolean calculateScore(Long examId);

    /**
     * 校验并批量删除考试学生关联信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 删除考试的所有学生
     *
     * @param examId 考试ID
     * @return 是否删除成功
     */
    Boolean deleteByExamId(Long examId);

    /**
     * 根据考试ID和用户ID删除考试学生
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否删除成功
     */
    Boolean deleteByExamIdAndUserId(Long examId, Long userId);
}

