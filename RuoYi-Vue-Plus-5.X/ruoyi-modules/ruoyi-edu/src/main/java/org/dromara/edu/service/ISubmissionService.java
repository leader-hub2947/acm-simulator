package org.dromara.edu.service;

import org.dromara.edu.domain.vo.SubmissionVo;
import org.dromara.edu.domain.bo.SubmissionBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 提交记录Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ISubmissionService {

    /**
     * 查询提交记录
     *
     * @param id 提交记录主键
     * @return 提交记录
     */
    SubmissionVo queryById(Long id);

    /**
     * 查询提交记录列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 提交记录分页列表
     */
    TableDataInfo<SubmissionVo> queryPageList(SubmissionBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的提交记录列表
     *
     * @param bo 查询条件
     * @return 提交记录列表
     */
    List<SubmissionVo> queryList(SubmissionBo bo);

    /**
     * 新增提交记录
     *
     * @param bo 提交记录
     * @return 是否成功
     */
    Boolean insertByBo(SubmissionBo bo);

    /**
     * 修改提交记录
     *
     * @param bo 提交记录
     * @return 是否成功
     */
    Boolean updateByBo(SubmissionBo bo);

    /**
     * 校验并批量删除提交记录
     *
     * @param ids 待删除的主键集合
     * @param isValid 是否校验
     * @return 是否成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 提交代码并判题
     *
     * @param bo 提交信息
     * @return 提交ID
     */
    Long submitAndJudge(SubmissionBo bo);

    /**
     * 查询用户在指定题目的提交记录
     *
     * @param problemId 题目ID
     * @param userId 用户ID
     * @param pageQuery 分页参数
     * @return 提交记录列表
     */
    TableDataInfo<SubmissionVo> queryUserSubmissions(Long problemId, Long userId, PageQuery pageQuery);

    /**
     * 保存代码草稿（不判题）
     *
     * @param bo 提交信息
     * @return 是否成功
     */
    Boolean saveDraft(SubmissionBo bo);

    /**
     * 获取用户最近的代码（优先草稿，其次最后提交）
     *
     * @param problemId 题目ID
     * @param userId 用户ID
     * @param language 编程语言
     * @return 代码内容
     */
    String getLatestCode(Long problemId, Long userId, String language);
}

