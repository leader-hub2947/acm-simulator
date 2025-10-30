package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import org.apache.ibatis.annotations.Param;
import org.dromara.common.mybatis.core.mapper.BaseMapperPlus;
import org.dromara.edu.domain.ExamStudent;
import org.dromara.edu.domain.vo.ExamStudentVo;

import java.util.List;

/**
 * 考试学生关联Mapper接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ExamStudentMapper extends BaseMapperPlus<ExamStudent, ExamStudentVo> {

    /**
     * 查询考试学生列表（带用户信息）
     *
     * @param wrapper 条件构造器
     * @return 考试学生列表
     */
    List<ExamStudentVo> selectExamStudentVoList(@Param(Constants.WRAPPER) Wrapper<ExamStudent> wrapper);

}

