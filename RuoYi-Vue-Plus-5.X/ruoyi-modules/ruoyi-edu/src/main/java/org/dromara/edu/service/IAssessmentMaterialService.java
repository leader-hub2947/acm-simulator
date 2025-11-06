package org.dromara.edu.service;

import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.edu.domain.vo.AssessmentMaterialVo;

import java.util.Collection;
import java.util.List;

/**
 * 综测材料Service接口
 *
 * @author ruoyi
 * @date 2025-11-05
 */
public interface IAssessmentMaterialService {

    /**
     * 查询综测材料
     */
    AssessmentMaterialVo queryById(Long id);

    /**
     * 分页查询综测材料列表
     */
    TableDataInfo<AssessmentMaterialVo> queryPageList(AssessmentMaterialBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的综测材料列表
     */
    List<AssessmentMaterialVo> queryList(AssessmentMaterialBo bo);

    /**
     * 新增综测材料
     */
    Boolean insertByBo(AssessmentMaterialBo bo);

    /**
     * 修改综测材料
     */
    Boolean updateByBo(AssessmentMaterialBo bo);

    /**
     * 教师初审综测材料
     */
    Boolean teacherAudit(Long id, String status, String teacherScore, String teacherRemark);

    /**
     * 管理员终审综测材料
     */
    Boolean adminAudit(Long id, String status, String finalScore, String adminRemark);

    /**
     * 校验并批量删除综测材料信息
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
