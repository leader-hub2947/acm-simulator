package org.dromara.edu.domain.vo;

import lombok.Data;
import java.io.Serial;
import java.io.Serializable;
import java.util.Date;

/**
 * 用户统计信息视图对象
 *
 * @author Lion Li
 * @date 2025-11-04
 */
@Data
public class UserStatisticsVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 题库总数
     */
    private Long totalProblems;

    /**
     * 已解决题目数
     */
    private Long solvedProblems;

    /**
     * 尝试中题目数
     */
    private Long attemptedProblems;

    /**
     * 总提交次数
     */
    private Long totalSubmissions;

    /**
     * 通过次数
     */
    private Long acceptedSubmissions;

    /**
     * 通过率
     */
    private Double acceptRate;

    /**
     * 知识点掌握情况（JSON）
     */
    private String knowledgePointMap;

    /**
     * 最后活跃时间
     */
    private Date lastActivityTime;
}

