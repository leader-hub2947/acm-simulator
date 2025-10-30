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
import org.dromara.edu.domain.bo.KnowledgeContestBo;
import org.dromara.edu.domain.vo.KnowledgeContestVo;
import org.dromara.edu.domain.KnowledgeContest;
import org.dromara.edu.mapper.KnowledgeContestMapper;
import org.dromara.edu.service.IKnowledgeContestService;

import java.util.List;
import java.util.Map;
import java.util.Collection;

/**
 * 知识竞赛Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class KnowledgeContestServiceImpl implements IKnowledgeContestService {

    private final KnowledgeContestMapper baseMapper;

    /**
     * 查询知识竞赛
     *
     * @param id 主键
     * @return 知识竞赛
     */
    @Override
    public KnowledgeContestVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询知识竞赛列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 知识竞赛分页列表
     */
    @Override
    public TableDataInfo<KnowledgeContestVo> queryPageList(KnowledgeContestBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<KnowledgeContest> lqw = buildQueryWrapper(bo);
        Page<KnowledgeContestVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的知识竞赛列表
     *
     * @param bo 查询条件
     * @return 知识竞赛列表
     */
    @Override
    public List<KnowledgeContestVo> queryList(KnowledgeContestBo bo) {
        LambdaQueryWrapper<KnowledgeContest> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<KnowledgeContest> buildQueryWrapper(KnowledgeContestBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<KnowledgeContest> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(KnowledgeContest::getId);
        lqw.eq(StringUtils.isNotBlank(bo.getTitle()), KnowledgeContest::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getDescription()), KnowledgeContest::getDescription, bo.getDescription());
        lqw.eq(StringUtils.isNotBlank(bo.getOrganizer()), KnowledgeContest::getOrganizer, bo.getOrganizer());
        lqw.eq(bo.getContestTime() != null, KnowledgeContest::getContestTime, bo.getContestTime());
        lqw.eq(bo.getRegistrationDeadline() != null, KnowledgeContest::getRegistrationDeadline, bo.getRegistrationDeadline());
        lqw.eq(StringUtils.isNotBlank(bo.getExternalLink()), KnowledgeContest::getExternalLink, bo.getExternalLink());
        lqw.eq(StringUtils.isNotBlank(bo.getContestLevel()), KnowledgeContest::getContestLevel, bo.getContestLevel());
        lqw.eq(StringUtils.isNotBlank(bo.getContestCategory()), KnowledgeContest::getContestCategory, bo.getContestCategory());
        lqw.eq(StringUtils.isNotBlank(bo.getContestStatus()), KnowledgeContest::getContestStatus, bo.getContestStatus());
        lqw.eq(bo.getSubmitterId() != null, KnowledgeContest::getSubmitterId, bo.getSubmitterId());
        lqw.eq(bo.getAuditUserId() != null, KnowledgeContest::getAuditUserId, bo.getAuditUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getAuditReason()), KnowledgeContest::getAuditReason, bo.getAuditReason());
        lqw.eq(bo.getAuditTime() != null, KnowledgeContest::getAuditTime, bo.getAuditTime());
        lqw.eq(bo.getRegistrationCount() != null, KnowledgeContest::getRegistrationCount, bo.getRegistrationCount());
        return lqw;
    }

    /**
     * 新增知识竞赛
     *
     * @param bo 知识竞赛
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(KnowledgeContestBo bo) {
        KnowledgeContest add = MapstructUtils.convert(bo, KnowledgeContest.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改知识竞赛
     *
     * @param bo 知识竞赛
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(KnowledgeContestBo bo) {
        KnowledgeContest update = MapstructUtils.convert(bo, KnowledgeContest.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(KnowledgeContest entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除知识竞赛信息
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
}
