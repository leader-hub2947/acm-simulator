package org.dromara.edu.service;

import org.dromara.edu.domain.vo.AssessmentMaterialVo;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;

import java.util.Collection;
import java.util.List;

/**
 * 综测材料Service接口
 *
 * @author Lion Li
 * @date 2025-10-28
 */
public interface IAssessmentMaterialService {

    /**
     * 查询综测材料
     *
     * @param id 主键
     * @return 综测材料
     */
    AssessmentMaterialVo queryById(Long id);

    /**
     * 分页查询综测材料列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 综测材料分页列表
     */
    TableDataInfo<AssessmentMaterialVo> queryPageList(AssessmentMaterialBo bo, PageQuery pageQuery);

    /**
     * 查询符合条件的综测材料列表
     *
     * @param bo 查询条件
     * @return 综测材料列表
     */
    List<AssessmentMaterialVo> queryList(AssessmentMaterialBo bo);

    /**
     * 新增综测材料
     *
     * @param bo 综测材料
     * @return 是否新增成功
     */
    Boolean insertByBo(AssessmentMaterialBo bo);

    /**
     * 修改综测材料
     *
     * @param bo 综测材料
     * @return 是否修改成功
     */
    Boolean updateByBo(AssessmentMaterialBo bo);

    /**
     * 校验并批量删除综测材料信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid);
}
