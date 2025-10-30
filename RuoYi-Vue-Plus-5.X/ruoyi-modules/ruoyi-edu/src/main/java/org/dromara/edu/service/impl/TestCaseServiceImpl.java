package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.TestCase;
import org.dromara.edu.domain.bo.TestCaseBo;
import org.dromara.edu.domain.vo.TestCaseVo;
import org.dromara.edu.mapper.TestCaseMapper;
import org.dromara.edu.service.ITestCaseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;

/**
 * 测试用例Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class TestCaseServiceImpl implements ITestCaseService {

    private final TestCaseMapper baseMapper;

    /**
     * 查询测试用例
     *
     * @param id 主键
     * @return 测试用例
     */
    @Override
    public TestCaseVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 根据题目ID查询测试用例列表
     *
     * @param problemId 题目ID
     * @return 测试用例列表
     */
    @Override
    public List<TestCaseVo> queryByProblemId(Long problemId) {
        LambdaQueryWrapper<TestCase> lqw = Wrappers.lambdaQuery();
        lqw.eq(TestCase::getProblemId, problemId);
        lqw.orderByAsc(TestCase::getSortOrder);
        return baseMapper.selectVoList(lqw);
    }

    /**
     * 分页查询测试用例列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 测试用例分页列表
     */
    @Override
    public TableDataInfo<TestCaseVo> queryPageList(TestCaseBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<TestCase> lqw = buildQueryWrapper(bo);
        Page<TestCaseVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的测试用例列表
     *
     * @param bo 查询条件
     * @return 测试用例列表
     */
    @Override
    public List<TestCaseVo> queryList(TestCaseBo bo) {
        LambdaQueryWrapper<TestCase> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<TestCase> buildQueryWrapper(TestCaseBo bo) {
        LambdaQueryWrapper<TestCase> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getProblemId() != null, TestCase::getProblemId, bo.getProblemId());
        lqw.eq(bo.getIsSample() != null, TestCase::getIsSample, bo.getIsSample());
        lqw.orderByAsc(TestCase::getSortOrder);
        return lqw;
    }

    /**
     * 新增测试用例
     *
     * @param bo 测试用例
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(TestCaseBo bo) {
        TestCase add = MapstructUtils.convert(bo, TestCase.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改测试用例
     *
     * @param bo 测试用例
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(TestCaseBo bo) {
        TestCase update = MapstructUtils.convert(bo, TestCase.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(TestCase entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除测试用例信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }

    /**
     * 批量保存测试用例
     *
     * @param problemId 题目ID
     * @param testCases 测试用例列表
     * @return 是否保存成功
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean batchSave(Long problemId, List<TestCaseBo> testCases) {
        // 先删除旧的测试用例
        LambdaQueryWrapper<TestCase> lqw = Wrappers.lambdaQuery();
        lqw.eq(TestCase::getProblemId, problemId);
        baseMapper.delete(lqw);

        // 再插入新的测试用例
        if (testCases != null && !testCases.isEmpty()) {
            for (int i = 0; i < testCases.size(); i++) {
                TestCaseBo bo = testCases.get(i);
                bo.setProblemId(problemId);
                bo.setSortOrder(i + 1);
                insertByBo(bo);
            }
        }
        return true;
    }
}

