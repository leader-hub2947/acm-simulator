package org.dromara.edu.domain.bo;

import org.dromara.edu.domain.KnowledgeContest;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import io.github.linpeilie.annotations.AutoMapper;
import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.validation.constraints.*;
import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 知识竞赛业务对象 tb_knowledge_contest
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = KnowledgeContest.class, reverseConvertGenerate = false)
public class KnowledgeContestBo extends BaseEntity {

    /**
     * 竞赛ID
     */
    @NotNull(message = "竞赛ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 竞赛名称
     */
    @NotBlank(message = "竞赛名称不能为空", groups = { AddGroup.class, EditGroup.class })
    private String title;

    /**
     * 竞赛描述
     */
    private String description;

    /**
     * 主办方
     */
    private String organizer;

    /**
     * 竞赛时间
     */
    private Date contestTime;

    /**
     * 报名截止时间
     */
    private Date registrationDeadline;

    /**
     * 外部报名链接
     */
    private String externalLink;

    /**
     * 竞赛级别（校级/省级/国家级/国际级）
     */
    private String contestLevel;

    /**
     * 竞赛类别
     */
    private String contestCategory;

    /**
     * 竞赛状态（0待审核 1已发布 2已拒绝 3已结束）
     */
    private String contestStatus;

    /**
     * 提交人ID（教师）
     */
    private Long submitterId;

    /**
     * 审核人ID（管理员）
     */
    private Long auditUserId;

    /**
     * 审核意见
     */
    private String auditReason;

    /**
     * 审核时间
     */
    private Date auditTime;

    /**
     * 报名人数统计
     */
    private Long registrationCount;

    /**
     * 备注
     */
    private String remark;


}
