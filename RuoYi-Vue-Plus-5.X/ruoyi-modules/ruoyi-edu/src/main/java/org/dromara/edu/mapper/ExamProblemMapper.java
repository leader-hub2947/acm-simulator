package org.dromara.edu.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import org.apache.ibatis.annotations.Param;
import org.dromara.common.mybatis.core.mapper.BaseMapperPlus;
import org.dromara.edu.domain.ExamProblem;
import org.dromara.edu.domain.vo.ExamProblemVo;

import java.util.List;

/**
 * 考试题目关联Mapper接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface ExamProblemMapper extends BaseMapperPlus<ExamProblem, ExamProblemVo> {

    /**
     * 查询考试题目列表（带题目信息）
     *
     * @param wrapper 条件构造器
     * @return 考试题目列表
     */
    List<ExamProblemVo> selectExamProblemVoList(@Param(Constants.WRAPPER) Wrapper<ExamProblem> wrapper);

}

