package org.dromara.edu.service.impl;

import cn.hutool.core.bean.BeanUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.domain.bo.SubmissionBo;
import org.dromara.edu.domain.vo.SubmissionVo;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.service.ISubmissionService;
import org.dromara.edu.service.IJudgeService;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 提交记录Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class SubmissionServiceImpl implements ISubmissionService {

    private final SubmissionMapper baseMapper;
    private final IJudgeService judgeService;

    /**
     * 查询提交记录
     *
     * @param id 主键
     * @return 提交记录
     */
    @Override
    public SubmissionVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询提交记录列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 提交记录分页列表
     */
    @Override
    public TableDataInfo<SubmissionVo> queryPageList(SubmissionBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<Submission> lqw = buildQueryWrapper(bo);
        Page<SubmissionVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的提交记录列表
     *
     * @param bo 查询条件
     * @return 提交记录列表
     */
    @Override
    public List<SubmissionVo> queryList(SubmissionBo bo) {
        LambdaQueryWrapper<Submission> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<Submission> buildQueryWrapper(SubmissionBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<Submission> lqw = Wrappers.lambdaQuery();
        lqw.orderByDesc(Submission::getCreateTime);
        lqw.eq(bo.getProblemId() != null, Submission::getProblemId, bo.getProblemId());
        lqw.eq(bo.getUserId() != null, Submission::getUserId, bo.getUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getLanguage()), Submission::getLanguage, bo.getLanguage());
        lqw.eq(StringUtils.isNotBlank(bo.getStatus()), Submission::getStatus, bo.getStatus());
        lqw.eq(StringUtils.isNotBlank(bo.getSubmitType()), Submission::getSubmitType, bo.getSubmitType());
        lqw.eq(bo.getExamId() != null, Submission::getExamId, bo.getExamId());
        // 默认只查询非草稿的提交记录（除非明确指定查询草稿）
        if (StringUtils.isBlank(bo.getIsDraft())) {
            lqw.eq(Submission::getIsDraft, "0");
        } else {
            lqw.eq(Submission::getIsDraft, bo.getIsDraft());
        }
        return lqw;
    }

    /**
     * 新增提交记录
     *
     * @param bo 提交记录
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean insertByBo(SubmissionBo bo) {
        Submission add = MapstructUtils.convert(bo, Submission.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改提交记录
     *
     * @param bo 提交记录
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateByBo(SubmissionBo bo) {
        Submission update = MapstructUtils.convert(bo, Submission.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(Submission entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除提交记录
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否校验
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 提交代码并判题
     *
     * @param bo 提交信息
     * @return 提交ID
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long submitAndJudge(SubmissionBo bo) {
        // 设置用户ID
        if (bo.getUserId() == null) {
            bo.setUserId(LoginHelper.getUserId());
        }
        
        // 设置初始状态为待判题
        bo.setStatus("0");
        
        // 设置为非草稿
        bo.setIsDraft("0");
        
        // 插入提交记录
        Submission submission = MapstructUtils.convert(bo, Submission.class);
        baseMapper.insert(submission);
        
        // 异步执行判题
        asyncJudge(submission.getId());
        
        return submission.getId();
    }

    /**
     * 异步判题
     */
    @Async
    public void asyncJudge(Long submissionId) {
        try {
            judgeService.judge(submissionId);
        } catch (Exception e) {
            log.error("判题失败: submissionId={}", submissionId, e);
            // 更新提交状态为系统错误
            Submission submission = new Submission();
            submission.setId(submissionId);
            submission.setStatus("8");
            submission.setErrorMessage("系统错误: " + e.getMessage());
            baseMapper.updateById(submission);
        }
    }

    /**
     * 查询用户在指定题目的提交记录
     *
     * @param problemId 题目ID
     * @param userId    用户ID
     * @param pageQuery 分页参数
     * @return 提交记录列表
     */
    @Override
    public TableDataInfo<SubmissionVo> queryUserSubmissions(Long problemId, Long userId, PageQuery pageQuery) {
        LambdaQueryWrapper<Submission> lqw = Wrappers.lambdaQuery();
        lqw.eq(Submission::getProblemId, problemId);
        lqw.eq(Submission::getUserId, userId);
        lqw.eq(Submission::getIsDraft, "0"); // 只查询非草稿的提交记录
        lqw.orderByDesc(Submission::getCreateTime);
        
        Page<SubmissionVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 保存代码草稿（不判题）
     *
     * @param bo 提交信息
     * @return 是否成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean saveDraft(SubmissionBo bo) {
        // 设置用户ID
        if (bo.getUserId() == null) {
            bo.setUserId(LoginHelper.getUserId());
        }
        
        // 查找是否已有草稿
        LambdaQueryWrapper<Submission> lqw = Wrappers.lambdaQuery();
        lqw.eq(Submission::getProblemId, bo.getProblemId());
        lqw.eq(Submission::getUserId, bo.getUserId());
        lqw.eq(Submission::getLanguage, bo.getLanguage());
        lqw.eq(Submission::getIsDraft, "1");
        lqw.eq(Submission::getSubmitType, "1"); // 练习模式
        lqw.orderByDesc(Submission::getCreateTime);
        lqw.last("LIMIT 1");
        
        Submission existDraft = baseMapper.selectOne(lqw);
        
        if (existDraft != null) {
            // 更新已有草稿
            existDraft.setCode(bo.getCode());
            existDraft.setUpdateBy(bo.getUserId());
            existDraft.setUpdateTime(new Date());
            return baseMapper.updateById(existDraft) > 0;
        } else {
            // 创建新草稿
            Submission draft = MapstructUtils.convert(bo, Submission.class);
            draft.setIsDraft("1");
            draft.setStatus("0"); // 待判题（虽然不会判题）
            draft.setSubmitType("1"); // 练习模式
            return baseMapper.insert(draft) > 0;
        }
    }

    /**
     * 获取用户最近的代码（优先草稿，其次最后提交）
     *
     * @param problemId 题目ID
     * @param userId    用户ID
     * @param language  编程语言
     * @return 代码内容
     */
    @Override
    public String getLatestCode(Long problemId, Long userId, String language) {
        // 1. 先查找草稿
        LambdaQueryWrapper<Submission> draftLqw = Wrappers.lambdaQuery();
        draftLqw.eq(Submission::getProblemId, problemId);
        draftLqw.eq(Submission::getUserId, userId);
        draftLqw.eq(Submission::getLanguage, language);
        draftLqw.eq(Submission::getIsDraft, "1");
        draftLqw.eq(Submission::getSubmitType, "1");
        draftLqw.orderByDesc(Submission::getUpdateTime);
        draftLqw.last("LIMIT 1");
        
        Submission draft = baseMapper.selectOne(draftLqw);
        if (draft != null && StringUtils.isNotBlank(draft.getCode())) {
            return draft.getCode();
        }
        
        // 2. 如果没有草稿，查找最后一次提交
        LambdaQueryWrapper<Submission> submitLqw = Wrappers.lambdaQuery();
        submitLqw.eq(Submission::getProblemId, problemId);
        submitLqw.eq(Submission::getUserId, userId);
        submitLqw.eq(Submission::getLanguage, language);
        submitLqw.eq(Submission::getIsDraft, "0");
        submitLqw.eq(Submission::getSubmitType, "1");
        submitLqw.orderByDesc(Submission::getCreateTime);
        submitLqw.last("LIMIT 1");
        
        Submission lastSubmit = baseMapper.selectOne(submitLqw);
        if (lastSubmit != null && StringUtils.isNotBlank(lastSubmit.getCode())) {
            return lastSubmit.getCode();
        }
        
        // 3. 都没有则返回null，前端显示默认模板
        return null;
    }
}

