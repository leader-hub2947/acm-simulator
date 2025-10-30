package org.dromara.edu.service;

import org.dromara.edu.domain.vo.KnowledgeContestVo;
import org.dromara.edu.domain.bo.KnowledgeContestBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 知识竞赛Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IKnowledgeContestService {

    /**
     * 查询知识竞赛
     *
     * @param id 主键
     * @return 知识竞赛
     */
    KnowledgeContestVo queryById(Long id);

    /**
     * 分页查询知识竞赛列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 知识竞赛分页列表
     */
    TableDataInfo<KnowledgeContestVo> queryPageList(KnowledgeContestBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的知识竞赛列表
     *
     * @param bo 查询条件
     * @return 知识竞赛列表
     */
    List<KnowledgeContestVo> queryList(KnowledgeContestBo bo);

    /**
     * 新增知识竞赛
     *
     * @param bo 知识竞赛
     * @return 是否新增成功
     */
    Boolean insertByBo(KnowledgeContestBo bo);

    /**
     * 修改知识竞赛
     *
     * @param bo 知识竞赛
     * @return 是否修改成功
     */
    Boolean updateByBo(KnowledgeContestBo bo);

    /**
     * 校验并批量删除知识竞赛信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
