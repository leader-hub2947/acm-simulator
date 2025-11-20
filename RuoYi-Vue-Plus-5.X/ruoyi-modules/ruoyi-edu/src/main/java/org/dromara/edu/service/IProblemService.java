package org.dromara.edu.service;

import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.domain.bo.ProblemBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 题目Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IProblemService {

    /**
     * 查询题目
     *
     * @param id 主键
     * @return 题目
     */
    ProblemVo queryById(Long id);

    /**
     * 分页查询题目列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 题目分页列表
     */
    TableDataInfo<ProblemVo> queryPageList(ProblemBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的题目列表
     *
     * @param bo 查询条件
     * @return 题目列表
     */
    List<ProblemVo> queryList(ProblemBo bo);

    /**
     * 新增题目
     *
     * @param bo 题目
     * @return 是否新增成功
     */
    Boolean insertByBo(ProblemBo bo);

    /**
     * 修改题目
     *
     * @param bo 题目
     * @return 是否修改成功
     */
    Boolean updateByBo(ProblemBo bo);

    /**
     * 校验并批量删除题目信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 审核题目
     *
     * @param id          题目ID
     * @param status      审核状态（1已通过 2已拒绝）
     * @param auditReason 审核意见
     * @return 是否审核成功
     */
    Boolean auditProblem(Long id, String status, String auditReason);

    /**
     * 查询题目详情（包含测试用例）
     *
     * @param id 题目ID
     * @return 题目详情
     */
    ProblemVo queryDetailById(Long id);

    /**
     * 申请题目入库（将状态从2改为0）
     *
     * @param ids 题目ID列表
     * @return 是否申请成功
     */
    Boolean applyToSystem(Collection<Long> ids);
}
