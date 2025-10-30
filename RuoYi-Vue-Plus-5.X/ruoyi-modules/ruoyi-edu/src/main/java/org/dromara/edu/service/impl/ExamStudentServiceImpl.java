package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.exception.ServiceException;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.Exam;
import org.dromara.edu.domain.ExamStudent;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.domain.bo.ExamStudentBo;
import org.dromara.edu.domain.vo.ExamProblemVo;
import org.dromara.edu.domain.vo.ExamStudentVo;
import org.dromara.edu.mapper.ExamMapper;
import org.dromara.edu.mapper.ExamStudentMapper;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.service.IExamProblemService;
import org.dromara.edu.service.IExamStudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Date;
import java.util.List;

/**
 * 考试学生关联Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@RequiredArgsConstructor
@Service
public class ExamStudentServiceImpl implements IExamStudentService {

    private final ExamStudentMapper baseMapper;
    private final ExamMapper examMapper;
    private final SubmissionMapper submissionMapper;
    private final IExamProblemService examProblemService;

    /**
     * 查询考试学生关联
     *
     * @param id 主键
     * @return 考试学生关联
     */
    @Override
    public ExamStudentVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询考试学生关联列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试学生关联分页列表
     */
    @Override
    public TableDataInfo<ExamStudentVo> queryPageList(ExamStudentBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<ExamStudent> lqw = buildQueryWrapper(bo);
        Page<ExamStudentVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的考试学生关联列表
     *
     * @param bo 查询条件
     * @return 考试学生关联列表
     */
    @Override
    public List<ExamStudentVo> queryList(ExamStudentBo bo) {
        LambdaQueryWrapper<ExamStudent> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    /**
     * 根据考试ID查询学生列表（排名）
     *
     * @param examId 考试ID
     * @return 考试学生列表
     */
    @Override
    public List<ExamStudentVo> queryRankingByExamId(Long examId) {
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        lqw.orderByAsc(ExamStudent::getRanking);
        lqw.orderByDesc(ExamStudent::getTotalScore);
        return baseMapper.selectExamStudentVoList(lqw);
    }

    /**
     * 查询学生的考试记录
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 考试学生记录
     */
    @Override
    public ExamStudentVo queryByExamIdAndUserId(Long examId, Long userId) {
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        lqw.eq(ExamStudent::getUserId, userId);
        return baseMapper.selectVoOne(lqw);
    }

    private LambdaQueryWrapper<ExamStudent> buildQueryWrapper(ExamStudentBo bo) {
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getExamId() != null, ExamStudent::getExamId, bo.getExamId());
        lqw.eq(bo.getUserId() != null, ExamStudent::getUserId, bo.getUserId());
        lqw.eq(bo.getExamStatus() != null, ExamStudent::getExamStatus, bo.getExamStatus());
        return lqw;
    }

    /**
     * 新增考试学生关联
     *
     * @param bo 考试学生关联
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(ExamStudentBo bo) {
        ExamStudent add = MapstructUtils.convert(bo, ExamStudent.class);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 批量添加考试学生
     *
     * @param examId  考试ID
     * @param userIds 学生ID列表
     * @return 是否新增成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean batchInsert(Long examId, List<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return false;
        }
        
        for (Long userId : userIds) {
            // 检查是否已经添加过
            LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
            lqw.eq(ExamStudent::getExamId, examId);
            lqw.eq(ExamStudent::getUserId, userId);
            Long count = baseMapper.selectCount(lqw);
            if (count > 0) {
                continue; // 已存在，跳过
            }
            
            ExamStudent examStudent = new ExamStudent();
            examStudent.setExamId(examId);
            examStudent.setUserId(userId);
            examStudent.setExamStatus("0"); // 未开始
            examStudent.setTotalScore(BigDecimal.ZERO);
            examStudent.setRanking(0);
            baseMapper.insert(examStudent);
        }
        
        return true;
    }

    /**
     * 修改考试学生关联
     *
     * @param bo 考试学生关联
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(ExamStudentBo bo) {
        ExamStudent update = MapstructUtils.convert(bo, ExamStudent.class);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 开始考试
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean startExam(Long examId, Long userId) {
        // 检查考试是否存在
        Exam exam = examMapper.selectById(examId);
        if (exam == null) {
            throw new ServiceException("考试不存在");
        }
        
        // 检查考试是否已开始
        Date now = new Date();
        if (exam.getStartTime() != null && now.before(exam.getStartTime())) {
            throw new ServiceException("考试还未开始");
        }
        
        // 检查考试是否已结束
        if (exam.getEndTime() != null && now.after(exam.getEndTime())) {
            throw new ServiceException("考试已结束");
        }
        
        // 检查学生是否已报名
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        lqw.eq(ExamStudent::getUserId, userId);
        ExamStudent examStudent = baseMapper.selectOne(lqw);
        
        if (examStudent == null) {
            throw new ServiceException("您未报名此考试");
        }
        
        // 检查是否已经开始过
        if ("1".equals(examStudent.getExamStatus()) || "2".equals(examStudent.getExamStatus())) {
            return true; // 已经开始，直接返回成功
        }
        
        // 更新考试状态
        examStudent.setExamStatus("1"); // 进行中
        examStudent.setStartTime(new Date());
        return baseMapper.updateById(examStudent) > 0;
    }

    /**
     * 提交考试
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean submitExam(Long examId, Long userId) {
        // 查询学生考试记录
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        lqw.eq(ExamStudent::getUserId, userId);
        ExamStudent examStudent = baseMapper.selectOne(lqw);
        
        if (examStudent == null) {
            throw new ServiceException("考试记录不存在");
        }
        
        // 检查考试状态
        if ("2".equals(examStudent.getExamStatus())) {
            return true; // 已提交
        }
        
        // 更新考试状态
        examStudent.setExamStatus("2"); // 已提交
        examStudent.setSubmitTime(new Date());
        
        return baseMapper.updateById(examStudent) > 0;
    }

    /**
     * 计算考试成绩并更新排名
     *
     * @param examId 考试ID
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean calculateScore(Long examId) {
        // 获取考试题目列表
        List<ExamProblemVo> problems = examProblemService.queryByExamId(examId);
        
        // 获取所有考试学生
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        List<ExamStudent> students = baseMapper.selectList(lqw);
        
        // 计算每个学生的成绩
        for (ExamStudent student : students) {
            BigDecimal totalScore = BigDecimal.ZERO;
            
            // 遍历每道题目
            for (ExamProblemVo problem : problems) {
                // 查询该学生对该题目的最佳提交
                LambdaQueryWrapper<Submission> submissionLqw = Wrappers.lambdaQuery();
                submissionLqw.eq(Submission::getExamId, examId);
                submissionLqw.eq(Submission::getUserId, student.getUserId());
                submissionLqw.eq(Submission::getProblemId, problem.getProblemId());
                submissionLqw.eq(Submission::getStatus, "2"); // 通过（根据Submission实体，2表示通过）
                submissionLqw.orderByDesc(Submission::getScore);
                submissionLqw.last("LIMIT 1");
                
                Submission submission = submissionMapper.selectOne(submissionLqw);
                if (submission != null && submission.getScore() != null) {
                    totalScore = totalScore.add(new BigDecimal(submission.getScore()));
                }
            }
            
            // 更新学生成绩
            student.setTotalScore(totalScore);
            baseMapper.updateById(student);
        }
        
        // 重新查询并更新排名
        List<ExamStudent> rankedStudents = baseMapper.selectList(lqw);
        rankedStudents.sort((s1, s2) -> s2.getTotalScore().compareTo(s1.getTotalScore()));
        
        for (int i = 0; i < rankedStudents.size(); i++) {
            ExamStudent student = rankedStudents.get(i);
            student.setRanking(i + 1);
            baseMapper.updateById(student);
        }
        
        return true;
    }

    /**
     * 校验并批量删除考试学生关联信息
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
     * 删除考试的所有学生
     *
     * @param examId 考试ID
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteByExamId(Long examId) {
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        return baseMapper.delete(lqw) > 0;
    }

    /**
     * 根据考试ID和用户ID删除考试学生
     *
     * @param examId 考试ID
     * @param userId 用户ID
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteByExamIdAndUserId(Long examId, Long userId) {
        LambdaQueryWrapper<ExamStudent> lqw = Wrappers.lambdaQuery();
        lqw.eq(ExamStudent::getExamId, examId);
        lqw.eq(ExamStudent::getUserId, userId);
        return baseMapper.delete(lqw) > 0;
    }
}
