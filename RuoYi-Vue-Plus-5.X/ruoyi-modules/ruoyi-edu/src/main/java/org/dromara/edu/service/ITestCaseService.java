package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.TestCaseBo;
import org.dromara.edu.domain.vo.TestCaseVo;

import java.util.Collection;
import java.util.List;

/**
 * 测试用例Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ITestCaseService {

    /**
     * 查询测试用例
     *
     * @param id 主键
     * @return 测试用例
     */
    TestCaseVo queryById(Long id);

    /**
     * 根据题目ID查询测试用例列表
     *
     * @param problemId 题目ID
     * @return 测试用例列表
     */
    List<TestCaseVo> queryByProblemId(Long problemId);

    /**
     * 分页查询测试用例列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 测试用例分页列表
     */
    TableDataInfo<TestCaseVo> queryPageList(TestCaseBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的测试用例列表
     *
     * @param bo 查询条件
     * @return 测试用例列表
     */
    List<TestCaseVo> queryList(TestCaseBo bo);

    /**
     * 新增测试用例
     *
     * @param bo 测试用例
     * @return 是否新增成功
     */
    Boolean insertByBo(TestCaseBo bo);

    /**
     * 修改测试用例
     *
     * @param bo 测试用例
     * @return 是否修改成功
     */
    Boolean updateByBo(TestCaseBo bo);

    /**
     * 校验并批量删除测试用例信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 批量保存测试用例
     *
     * @param problemId 题目ID
     * @param testCases 测试用例列表
     * @return 是否保存成功
     */
    Boolean batchSave(Long problemId, List<TestCaseBo> testCases);
}

