package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.KnowledgeTagBo;
import org.dromara.edu.domain.vo.KnowledgeTagVo;

import java.util.Collection;
import java.util.List;

/**
 * 知识点标签Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IKnowledgeTagService {

    /**
     * 查询知识点标签
     *
     * @param id 主键
     * @return 知识点标签
     */
    KnowledgeTagVo queryById(Long id);

    /**
     * 分页查询知识点标签列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 知识点标签分页列表
     */
    TableDataInfo<KnowledgeTagVo> queryPageList(KnowledgeTagBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的知识点标签列表
     *
     * @param bo 查询条件
     * @return 知识点标签列表
     */
    List<KnowledgeTagVo> queryList(KnowledgeTagBo bo);

    /**
     * 查询所有正常状态的知识点标签（用于下拉选择）
     *
     * @return 知识点标签列表
     */
    List<KnowledgeTagVo> queryAllTags();

    /**
     * 根据分类查询知识点标签
     *
     * @param category 分类
     * @return 知识点标签列表
     */
    List<KnowledgeTagVo> queryByCategory(String category);

    /**
     * 新增知识点标签
     *
     * @param bo 知识点标签
     * @return 是否新增成功
     */
    Boolean insertByBo(KnowledgeTagBo bo);

    /**
     * 修改知识点标签
     *
     * @param bo 知识点标签
     * @return 是否修改成功
     */
    Boolean updateByBo(KnowledgeTagBo bo);

    /**
     * 校验并批量删除知识点标签信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

}

