package org.dromara.edu.domain;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.tenant.core.TenantEntity;

import java.io.Serial;

/**
 * 知识点标签对象 tb_knowledge_tag
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tb_knowledge_tag")
public class KnowledgeTag extends TenantEntity {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 知识点ID
     */
    @TableId(value = "id")
    private Long id;

    /**
     * 知识点名称
     */
    private String tagName;

    /**
     * 知识点分类（如：数据结构、算法、语法等）
     */
    private String tagCategory;

    /**
     * 标签颜色（用于前端展示）
     */
    private String tagColor;

    /**
     * 知识点描述
     */
    private String description;

    /**
     * 排序顺序
     */
    private Integer sortOrder;

    /**
     * 关联题目数量
     */
    private Integer problemCount;

    /**
     * 状态（0正常 1停用）
     */
    private String status;

    /**
     * 删除标志（0代表存在 1代表删除）
     */
    @TableLogic
    private String delFlag;

    /**
     * 备注
     */
    private String remark;

}

