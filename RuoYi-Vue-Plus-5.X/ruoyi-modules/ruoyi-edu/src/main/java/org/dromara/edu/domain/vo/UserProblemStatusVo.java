package org.dromara.edu.domain.vo;

import lombok.Data;
import java.io.Serial;
import java.io.Serializable;
import java.util.Date;

/**
 * 用户题目状态视图对象
 *
 * @author Lion Li
 * @date 2025-11-04
 */
@Data
public class UserProblemStatusVo implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 题目ID
     */
    private Long problemId;

    /**
     * 用户状态：SOLVED-已解决，ATTEMPTED-尝试中，UNSOLVED-未开始
     */
    private String status;

    /**
     * 提交次数
     */
    private Integer submitCount;

    /**
     * 是否通过
     */
    private Boolean isAccepted;

    /**
     * 最后提交时间
     */
    private Date lastSubmitTime;
}

