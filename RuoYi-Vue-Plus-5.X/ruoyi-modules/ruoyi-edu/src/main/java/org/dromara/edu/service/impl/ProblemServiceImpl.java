package org.dromara.edu.service.impl;

import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.dromara.edu.domain.bo.ProblemBo;
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.domain.vo.KnowledgeTagVo;
import org.dromara.edu.domain.Problem;
import org.dromara.edu.domain.Submission;
import org.dromara.edu.mapper.ProblemMapper;
import org.dromara.edu.mapper.SubmissionMapper;
import org.dromara.edu.service.IProblemService;
import org.dromara.edu.service.ITestCaseService;
import org.dromara.edu.service.IKnowledgeTagService;
import org.dromara.edu.mapper.ProblemKnowledgeMapper;
import org.dromara.edu.mapper.KnowledgeTagMapper;
import org.dromara.edu.domain.ProblemKnowledge;
import org.dromara.edu.domain.KnowledgeTag;
import org.dromara.edu.domain.bo.KnowledgeTagBo;
import org.dromara.common.satoken.utils.LoginHelper;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Collection;
import java.util.ArrayList;
import java.util.stream.Collectors;

/**
 * 题目Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class ProblemServiceImpl implements IProblemService {

    private final ProblemMapper baseMapper;
    private final ITestCaseService testCaseService;
    private final ProblemKnowledgeMapper problemKnowledgeMapper;
    private final SubmissionMapper submissionMapper;
    private final IKnowledgeTagService knowledgeTagService;
    private final KnowledgeTagMapper knowledgeTagMapper;

    /**
     * 查询题目
     *
     * @param id 主键
     * @return 题目
     */
    @Override
    public ProblemVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询题目列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 题目分页列表
     */
    @Override
    public TableDataInfo<ProblemVo> queryPageList(ProblemBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<Problem> lqw = buildQueryWrapper(bo);
        if (bo.getLabel()!=null && bo.getLabel()){
            Long userId = LoginHelper.getUserId();
            lqw.eq(bo.getLabel(), Problem::getCreatorId, userId);
        }
        Page<ProblemVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        // 填充知识点标签
        fillKnowledgeTags(result.getRecords());
        // 填充用户状态
        fillUserStatus(result.getRecords());
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的题目列表
     *
     * @param bo 查询条件
     * @return 题目列表
     */
    @Override
    public List<ProblemVo> queryList(ProblemBo bo) {
        LambdaQueryWrapper<Problem> lqw = buildQueryWrapper(bo);
        List<ProblemVo> list = baseMapper.selectVoList(lqw);
        // 填充知识点标签
        fillKnowledgeTags(list);
        return list;
    }

    private LambdaQueryWrapper<Problem> buildQueryWrapper(ProblemBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<Problem> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(Problem::getId);
        lqw.eq(StringUtils.isNotBlank(bo.getTitle()), Problem::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getDescription()), Problem::getDescription, bo.getDescription());
        lqw.eq(StringUtils.isNotBlank(bo.getInputFormat()), Problem::getInputFormat, bo.getInputFormat());
        lqw.eq(StringUtils.isNotBlank(bo.getOutputFormat()), Problem::getOutputFormat, bo.getOutputFormat());
        lqw.eq(StringUtils.isNotBlank(bo.getSampleInput()), Problem::getSampleInput, bo.getSampleInput());
        lqw.eq(StringUtils.isNotBlank(bo.getSampleOutput()), Problem::getSampleOutput, bo.getSampleOutput());
        lqw.eq(StringUtils.isNotBlank(bo.getHint()), Problem::getHint, bo.getHint());
        lqw.eq(bo.getDifficulty() != null, Problem::getDifficulty, bo.getDifficulty());
        lqw.eq(bo.getTimeLimit() != null, Problem::getTimeLimit, bo.getTimeLimit());
        lqw.eq(bo.getMemoryLimit() != null, Problem::getMemoryLimit, bo.getMemoryLimit());
        lqw.eq(bo.getSubmitCount() != null, Problem::getSubmitCount, bo.getSubmitCount());
        lqw.eq(bo.getAcceptCount() != null, Problem::getAcceptCount, bo.getAcceptCount());
        lqw.eq(bo.getAcceptRate() != null, Problem::getAcceptRate, bo.getAcceptRate());
        lqw.eq(StringUtils.isNotBlank(bo.getProblemType()), Problem::getProblemType, bo.getProblemType());
        lqw.eq(bo.getCreatorId() != null, Problem::getCreatorId, bo.getCreatorId());
        lqw.eq(StringUtils.isNotBlank(bo.getStatus()), Problem::getStatus, bo.getStatus());
        lqw.eq(bo.getAuditUserId() != null, Problem::getAuditUserId, bo.getAuditUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getAuditReason()), Problem::getAuditReason, bo.getAuditReason());
        lqw.eq(bo.getAuditTime() != null, Problem::getAuditTime, bo.getAuditTime());
        return lqw;
    }

    /**
     * 新增题目
     *
     * @param bo 题目
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(ProblemBo bo) {
        Problem add = MapstructUtils.convert(bo, Problem.class);

        // 设置默认值
        if (add.getCreatorId() == null) {
            add.setCreatorId(LoginHelper.getUserId());
        }
        // 如果状态为空，设置默认状态为2（已拒绝/未发起审核）
        if (StringUtils.isBlank(add.getStatus())) {
            add.setStatus("2");
        }

        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
            // 处理知识点标签
            handleKnowledgeTags(add.getId(), bo.getKnowledgeTags());
        }
        return flag;
    }

    /**
     * 修改题目
     *
     * @param bo 题目
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(ProblemBo bo) {
        Problem update = MapstructUtils.convert(bo, Problem.class);
        validEntityBeforeSave(update);
        boolean flag = baseMapper.updateById(update) > 0;
        if (flag) {
            // 处理知识点标签
            handleKnowledgeTags(bo.getId(), bo.getKnowledgeTags());
        }
        return flag;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(Problem entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除题目信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if(isValid){
            //TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 审核题目
     *
     * @param id          题目ID
     * @param status      审核状态（1已通过 2已拒绝）
     * @param auditReason 审核意见
     * @return 是否审核成功
     */
    @Override
    public Boolean auditProblem(Long id, String status, String auditReason) {
        Problem problem = baseMapper.selectById(id);
        if (problem == null) {
            return false;
        }
        problem.setStatus(status);
        problem.setAuditReason(auditReason);
        problem.setAuditUserId(LoginHelper.getUserId());
        problem.setAuditTime(new Date());

        // 如果审核通过，将题目类型设置为系统题库
        if ("1".equals(status)) {
            problem.setProblemType("1");
        }

        return baseMapper.updateById(problem) > 0;
    }

    /**
     * 查询题目详情（包含测试用例和知识点标签）
     *
     * @param id 题目ID
     * @return 题目详情
     */
    @Override
    public ProblemVo queryDetailById(Long id) {
        ProblemVo problemVo = baseMapper.selectVoById(id);
        if (problemVo != null) {
            // 查询关联的测试用例
            problemVo.setTestCases(testCaseService.queryByProblemId(id));
            // 查询关联的知识点标签，提取标签名称
            List<KnowledgeTagVo> tagVoList = problemKnowledgeMapper.selectKnowledgeTagsByProblemId(id);
            List<String> tagNames = tagVoList.stream()
                .map(KnowledgeTagVo::getTagName)
                .collect(Collectors.toList());
            problemVo.setKnowledgeTags(tagNames);
        }
        return problemVo;
    }

    /**
     * 处理知识点标签（根据标签名称查找或创建标签，并保存关联）
     *
     * @param problemId 题目ID
     * @param tagNames  标签名称列表
     */
    private void handleKnowledgeTags(Long problemId, List<String> tagNames) {
        if (tagNames == null || tagNames.isEmpty()) {
            // 如果没有标签，删除所有关联
            saveProblemKnowledge(problemId, new ArrayList<>());
            return;
        }

        List<Long> knowledgeIds = new ArrayList<>();
        for (String tagName : tagNames) {
            if (StringUtils.isBlank(tagName)) {
                continue;
            }
            // 根据标签名称查找或创建知识点标签
            Long tagId = findOrCreateKnowledgeTag(tagName.trim());
            if (tagId != null) {
                knowledgeIds.add(tagId);
            }
        }

        // 保存题目和知识点的关联
        saveProblemKnowledge(problemId, knowledgeIds);
    }

    /**
     * 根据标签名称查找或创建知识点标签
     *
     * @param tagName 标签名称
     * @return 标签ID
     */
    private Long findOrCreateKnowledgeTag(String tagName) {
        // 先查询是否存在该标签
        LambdaQueryWrapper<KnowledgeTag> lqw = Wrappers.lambdaQuery();
        lqw.eq(KnowledgeTag::getTagName, tagName);
        lqw.eq(KnowledgeTag::getStatus, "0");
        KnowledgeTag existingTag = knowledgeTagMapper.selectOne(lqw);

        if (existingTag != null) {
            return existingTag.getId();
        }

        // 不存在则创建新标签
        KnowledgeTagBo tagBo = new KnowledgeTagBo();
        tagBo.setTagName(tagName);
        tagBo.setStatus("0");
        tagBo.setSortOrder(0);

        boolean success = knowledgeTagService.insertByBo(tagBo);
        if (success) {
            log.info("自动创建知识点标签: {}", tagName);
            return tagBo.getId();
        }

        return null;
    }

    /**
     * 保存题目知识点关联
     *
     * @param problemId     题目ID
     * @param knowledgeIds  知识点ID列表
     */
    private void saveProblemKnowledge(Long problemId, List<Long> knowledgeIds) {
        // 先删除旧的关联
        LambdaQueryWrapper<ProblemKnowledge> lqw = Wrappers.lambdaQuery();
        lqw.eq(ProblemKnowledge::getProblemId, problemId);
        problemKnowledgeMapper.delete(lqw);

        // 插入新的关联
        if (knowledgeIds != null && !knowledgeIds.isEmpty()) {
            for (Long knowledgeId : knowledgeIds) {
                ProblemKnowledge pk = new ProblemKnowledge();
                pk.setProblemId(problemId);
                pk.setKnowledgeId(knowledgeId);
                problemKnowledgeMapper.insert(pk);
            }
        }
    }

    /**
     * 批量填充题目的知识点标签
     *
     * @param problemList 题目列表
     */
    private void fillKnowledgeTags(List<ProblemVo> problemList) {
        if (problemList == null || problemList.isEmpty()) {
            return;
        }
        for (ProblemVo problemVo : problemList) {
            // 查询关联的知识点标签，提取标签名称
            List<KnowledgeTagVo> tagVoList = problemKnowledgeMapper.selectKnowledgeTagsByProblemId(problemVo.getId());
            List<String> tagNames = tagVoList.stream()
                .map(KnowledgeTagVo::getTagName)
                .collect(Collectors.toList());
            problemVo.setKnowledgeTags(tagNames);
        }
    }

    /**
     * 批量填充题目的用户状态
     *
     * @param problemList 题目列表
     */
    private void fillUserStatus(List<ProblemVo> problemList) {
        if (problemList == null || problemList.isEmpty()) {
            return;
        }

        try {
            // 获取当前用户ID
            Long userId = LoginHelper.getUserId();

            // 提取所有题目ID
            List<Long> problemIds = problemList.stream()
                .map(ProblemVo::getId)
                .collect(Collectors.toList());

            // 批量查询用户对这些题目的提交状态
            LambdaQueryWrapper<Submission> lqw = Wrappers.lambdaQuery();
            lqw.eq(Submission::getUserId, userId);
            lqw.in(Submission::getProblemId, problemIds);
            lqw.eq(Submission::getIsDraft, "0"); // 只统计非草稿的提交
            lqw.select(Submission::getProblemId, Submission::getStatus);

            List<Submission> submissions = submissionMapper.selectList(lqw);

            // 将提交记录按题目ID分组
            Map<Long, List<Submission>> submissionMap = submissions.stream()
                .collect(Collectors.groupingBy(Submission::getProblemId));

            // 为每道题目设置用户状态
            for (ProblemVo problemVo : problemList) {
                List<Submission> userSubmissions = submissionMap.get(problemVo.getId());
                if (userSubmissions == null || userSubmissions.isEmpty()) {
                    // 没有提交记录，保持null（前端显示"未尝试"）
                    continue;
                }

                // 检查是否有通过的提交（status=2）
                boolean hasAccepted = userSubmissions.stream()
                    .anyMatch(s -> "2".equals(s.getStatus()));

                if (hasAccepted) {
                    problemVo.setUserStatus("accepted");
                } else {
                    problemVo.setUserStatus("attempted");
                }
            }
        } catch (Exception e) {
            // 获取用户ID失败（未登录）或其他异常，忽略用户状态填充
            log.debug("填充用户状态失败: {}", e.getMessage());
        }
    }

    /**
     * 申请题目入库（将状态从2改为0）
     *
     * @param ids 题目ID列表
     * @return 是否申请成功
     */
    @Override
    public Boolean applyToSystem(Collection<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return false;
        }

        try {
            Long currentUserId = LoginHelper.getUserId();

            for (Long id : ids) {
                Problem problem = baseMapper.selectById(id);
                if (problem == null) {
                    log.warn("题目不存在: {}", id);
                    continue;
                }

                // 检查题目是否属于当前用户
                if (!currentUserId.equals(problem.getCreatorId())) {
                    log.warn("用户 {} 尝试申请不属于自己的题目 {}", currentUserId, id);
                    continue;
                }

                // 检查题目状态是否为2（已拒绝/未发起审核）
                if (!"2".equals(problem.getStatus())) {
                    log.warn("题目 {} 当前状态为 {}，无法申请入库", id, problem.getStatus());
                    continue;
                }

                // 将状态改为0（待审核）
                problem.setStatus("0");
                problem.setAuditUserId(null);  // 清除之前的审核信息
                problem.setAuditReason(null);
                problem.setAuditTime(null);

                baseMapper.updateById(problem);
                log.info("题目 {} 已申请入库，状态更新为待审核", id);
            }

            return true;
        } catch (Exception e) {
            log.error("申请题目入库失败", e);
            return false;
        }
    }
}
