package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.KnowledgeTag;
import org.dromara.edu.domain.bo.KnowledgeTagBo;
import org.dromara.edu.domain.vo.KnowledgeTagVo;
import org.dromara.edu.mapper.KnowledgeTagMapper;
import org.dromara.edu.service.IKnowledgeTagService;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;

/**
 * 知识点标签Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class KnowledgeTagServiceImpl implements IKnowledgeTagService {

    private final KnowledgeTagMapper baseMapper;

    /**
     * 查询知识点标签
     *
     * @param id 主键
     * @return 知识点标签
     */
    @Override
    public KnowledgeTagVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询知识点标签列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 知识点标签分页列表
     */
    @Override
    public TableDataInfo<KnowledgeTagVo> queryPageList(KnowledgeTagBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<KnowledgeTag> lqw = buildQueryWrapper(bo);
        Page<KnowledgeTagVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的知识点标签列表
     *
     * @param bo 查询条件
     * @return 知识点标签列表
     */
    @Override
    public List<KnowledgeTagVo> queryList(KnowledgeTagBo bo) {
        LambdaQueryWrapper<KnowledgeTag> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    /**
     * 查询所有正常状态的知识点标签（用于下拉选择）
     *
     * @return 知识点标签列表
     */
    @Override
    public List<KnowledgeTagVo> queryAllTags() {
        LambdaQueryWrapper<KnowledgeTag> lqw = Wrappers.lambdaQuery();
        lqw.eq(KnowledgeTag::getStatus, "0");
        lqw.orderByAsc(KnowledgeTag::getSortOrder);
        return baseMapper.selectVoList(lqw);
    }

    /**
     * 根据分类查询知识点标签
     *
     * @param category 分类
     * @return 知识点标签列表
     */
    @Override
    public List<KnowledgeTagVo> queryByCategory(String category) {
        LambdaQueryWrapper<KnowledgeTag> lqw = Wrappers.lambdaQuery();
        lqw.eq(StringUtils.isNotBlank(category), KnowledgeTag::getTagCategory, category);
        lqw.eq(KnowledgeTag::getStatus, "0");
        lqw.orderByAsc(KnowledgeTag::getSortOrder);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<KnowledgeTag> buildQueryWrapper(KnowledgeTagBo bo) {
        LambdaQueryWrapper<KnowledgeTag> lqw = Wrappers.lambdaQuery();
        lqw.like(StringUtils.isNotBlank(bo.getTagName()), KnowledgeTag::getTagName, bo.getTagName());
        lqw.eq(StringUtils.isNotBlank(bo.getTagCategory()), KnowledgeTag::getTagCategory, bo.getTagCategory());
        lqw.eq(StringUtils.isNotBlank(bo.getStatus()), KnowledgeTag::getStatus, bo.getStatus());
        lqw.orderByAsc(KnowledgeTag::getSortOrder);
        return lqw;
    }

    /**
     * 新增知识点标签
     *
     * @param bo 知识点标签
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(KnowledgeTagBo bo) {
        KnowledgeTag add = MapstructUtils.convert(bo, KnowledgeTag.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改知识点标签
     *
     * @param bo 知识点标签
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(KnowledgeTagBo bo) {
        KnowledgeTag update = MapstructUtils.convert(bo, KnowledgeTag.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(KnowledgeTag entity) {
        // 可以添加唯一性校验等
    }

    /**
     * 校验并批量删除知识点标签信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // 可以添加校验：如果该标签关联了题目，则不允许删除
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

}

