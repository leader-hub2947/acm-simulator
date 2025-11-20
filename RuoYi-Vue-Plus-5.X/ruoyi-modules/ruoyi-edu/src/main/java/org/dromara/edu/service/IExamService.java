package org.dromara.edu.service;

import org.dromara.edu.domain.vo.ExamVo;
import org.dromara.edu.domain.vo.StudentExamVo;
import org.dromara.edu.domain.bo.ExamBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 考试Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IExamService {

    /**
     * 查询考试
     *
     * @param id 主键
     * @return 考试
     */
    ExamVo queryById(Long id);

    /**
     * 分页查询考试列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试分页列表
     */
    TableDataInfo<ExamVo> queryPageList(ExamBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的考试列表
     *
     * @param bo 查询条件
     * @return 考试列表
     */
    List<ExamVo> queryList(ExamBo bo);

    /**
     * 新增考试
     *
     * @param bo 考试
     * @return 是否新增成功
     */
    Boolean insertByBo(ExamBo bo);

    /**
     * 修改考试
     *
     * @param bo 考试
     * @return 是否修改成功
     */
    Boolean updateByBo(ExamBo bo);

    /**
     * 校验并批量删除考试信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);

    /**
     * 查询学生的考试列表（包含考试状态和得分）
     *
     * @param userId    学生用户ID
     * @param pageQuery 分页参数
     * @return 学生考试分页列表
     */
    TableDataInfo<StudentExamVo> queryStudentExamList(Long userId, PageQuery pageQuery);
}
