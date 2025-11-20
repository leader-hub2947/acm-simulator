package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.apache.ibatis.annotations.Param;
import org.dromara.edu.domain.Exam;
import org.dromara.edu.domain.vo.ExamVo;
import org.dromara.edu.domain.vo.StudentExamVo;
import org.dromara.common.mybatis.core.mapper.BaseMapperPlus;

/**
 * 考试Mapper接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ExamMapper extends BaseMapperPlus<Exam, ExamVo> {

    /**
     * 查询学生的考试列表（包含考试状态和得分）
     *
     * @param page   分页对象
     * @param userId 学生用户ID
     * @return 学生考试分页列表
     */
    IPage<StudentExamVo> selectStudentExamList(@Param("page") Page<StudentExamVo> page, @Param("userId") Long userId);
}
