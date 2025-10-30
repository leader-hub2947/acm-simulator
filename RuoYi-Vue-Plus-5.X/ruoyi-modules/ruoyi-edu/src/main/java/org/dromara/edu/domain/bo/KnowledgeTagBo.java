package org.dromara.edu.domain.bo;

import io.github.linpeilie.annotations.AutoMapper;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.dromara.common.core.validate.AddGroup;
import org.dromara.common.core.validate.EditGroup;
import org.dromara.common.mybatis.core.domain.BaseEntity;
import org.dromara.edu.domain.KnowledgeTag;

/**
 * 知识点标签业务对象 tb_knowledge_tag
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Data
@EqualsAndHashCode(callSuper = true)
@AutoMapper(target = KnowledgeTag.class, reverseConvertGenerate = false)
public class KnowledgeTagBo extends BaseEntity {

    /**
     * 知识点ID
     */
    @NotNull(message = "知识点ID不能为空", groups = { EditGroup.class })
    private Long id;

    /**
     * 知识点名称
     */
    @NotBlank(message = "知识点名称不能为空", groups = { AddGroup.class, EditGroup.class })
    private String tagName;

    /**
     * 知识点分类
     */
    private String tagCategory;

    /**
     * 标签颜色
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
     * 状态（0正常 1停用）
     */
    private String status;

    /**
     * 备注
     */
    private String remark;

}

