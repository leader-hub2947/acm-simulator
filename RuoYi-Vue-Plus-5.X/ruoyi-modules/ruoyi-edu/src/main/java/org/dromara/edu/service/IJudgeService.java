package org.dromara.edu.service;

import org.dromara.edu.domain.vo.JudgeResultVo;

/**
 * 判题服务接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IJudgeService {

    /**
     * 执行判题
     *
     * @param submissionId 提交ID
     * @return 判题结果
     */
    JudgeResultVo judge(Long submissionId);
}

