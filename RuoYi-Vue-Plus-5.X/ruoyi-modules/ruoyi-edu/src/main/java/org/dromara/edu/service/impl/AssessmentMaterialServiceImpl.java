package org.dromara.edu.service.impl;

import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.mybatis.core.page.PageQuery;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.edu.domain.vo.AssessmentMaterialVo;
import org.dromara.edu.domain.AssessmentMaterial;
import org.dromara.edu.mapper.AssessmentMaterialMapper;
import org.dromara.edu.service.IAssessmentMaterialService;

import java.util.List;
import java.util.Map;
import java.util.Collection;

/**
 * 综测材料Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class AssessmentMaterialServiceImpl implements IAssessmentMaterialService {

    private final AssessmentMaterialMapper baseMapper;

    /**
     * 查询综测材料
     *
     * @param id 主键
     * @return 综测材料
     */
    @Override
    public AssessmentMaterialVo queryById(Long id){
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询综测材料列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 综测材料分页列表
     */
    @Override
    public TableDataInfo<AssessmentMaterialVo> queryPageList(AssessmentMaterialBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<AssessmentMaterial> lqw = buildQueryWrapper(bo);
        Page<AssessmentMaterialVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的综测材料列表
     *
     * @param bo 查询条件
     * @return 综测材料列表
     */
    @Override
    public List<AssessmentMaterialVo> queryList(AssessmentMaterialBo bo) {
        LambdaQueryWrapper<AssessmentMaterial> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<AssessmentMaterial> buildQueryWrapper(AssessmentMaterialBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<AssessmentMaterial> lqw = Wrappers.lambdaQuery();
        lqw.orderByAsc(AssessmentMaterial::getId);
        lqw.eq(bo.getUserId() != null, AssessmentMaterial::getUserId, bo.getUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getMaterialType()), AssessmentMaterial::getMaterialType, bo.getMaterialType());
        lqw.eq(StringUtils.isNotBlank(bo.getTitle()), AssessmentMaterial::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getDescription()), AssessmentMaterial::getDescription, bo.getDescription());
        lqw.eq(StringUtils.isNotBlank(bo.getFileUrls()), AssessmentMaterial::getFileUrls, bo.getFileUrls());
        lqw.eq(bo.getSelfScore() != null, AssessmentMaterial::getSelfScore, bo.getSelfScore());
        lqw.eq(bo.getTeacherScore() != null, AssessmentMaterial::getTeacherScore, bo.getTeacherScore());
        lqw.eq(bo.getFinalScore() != null, AssessmentMaterial::getFinalScore, bo.getFinalScore());
        lqw.eq(StringUtils.isNotBlank(bo.getMaterialStatus()), AssessmentMaterial::getMaterialStatus, bo.getMaterialStatus());
        lqw.eq(StringUtils.isNotBlank(bo.getTeacherRemark()), AssessmentMaterial::getTeacherRemark, bo.getTeacherRemark());
        lqw.eq(bo.getTeacherAuditUserId() != null, AssessmentMaterial::getTeacherAuditUserId, bo.getTeacherAuditUserId());
        lqw.eq(bo.getTeacherAuditTime() != null, AssessmentMaterial::getTeacherAuditTime, bo.getTeacherAuditTime());
        lqw.eq(StringUtils.isNotBlank(bo.getAdminRemark()), AssessmentMaterial::getAdminRemark, bo.getAdminRemark());
        lqw.eq(bo.getAdminAuditUserId() != null, AssessmentMaterial::getAdminAuditUserId, bo.getAdminAuditUserId());
        lqw.eq(bo.getAdminAuditTime() != null, AssessmentMaterial::getAdminAuditTime, bo.getAdminAuditTime());
        return lqw;
    }

    /**
     * 新增综测材料
     *
     * @param bo 综测材料
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(AssessmentMaterialBo bo) {
        AssessmentMaterial add = MapstructUtils.convert(bo, AssessmentMaterial.class);
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改综测材料
     *
     * @param bo 综测材料
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(AssessmentMaterialBo bo) {
        AssessmentMaterial update = MapstructUtils.convert(bo, AssessmentMaterial.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(AssessmentMaterial entity){
        //TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除综测材料信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if(isValid){
            //TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }
}
