package org.dromara.edu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.satoken.utils.LoginHelper;
import org.dromara.edu.domain.AssessmentMaterial;
import org.dromara.edu.domain.bo.AssessmentMaterialBo;
import org.dromara.edu.domain.vo.AssessmentMaterialVo;
import org.dromara.edu.mapper.AssessmentMaterialMapper;
import org.dromara.edu.service.IAssessmentMaterialService;
import org.dromara.edu.service.IUserExtService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Date;
import java.util.List;

/**
 * 综测材料Service业务层处理
 *
 * @author ruoyi
 * @date 2025-11-05
 */
@RequiredArgsConstructor
@Service
public class AssessmentMaterialServiceImpl implements IAssessmentMaterialService {

    private final AssessmentMaterialMapper baseMapper;
    private final IUserExtService userExtService;

    /**
     * 查询综测材料
     */
    @Override
    public AssessmentMaterialVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询综测材料列表
     */
    @Override
    public TableDataInfo<AssessmentMaterialVo> queryPageList(AssessmentMaterialBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<AssessmentMaterial> lqw = buildQueryWrapper(bo);
        Page<AssessmentMaterialVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的综测材料列表
     */
    @Override
    public List<AssessmentMaterialVo> queryList(AssessmentMaterialBo bo) {
        LambdaQueryWrapper<AssessmentMaterial> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<AssessmentMaterial> buildQueryWrapper(AssessmentMaterialBo bo) {
        LambdaQueryWrapper<AssessmentMaterial> lqw = Wrappers.lambdaQuery();
        lqw.eq(bo.getUserId() != null, AssessmentMaterial::getUserId, bo.getUserId());
        lqw.eq(StringUtils.isNotBlank(bo.getMaterialType()), AssessmentMaterial::getMaterialType, bo.getMaterialType());
        lqw.like(StringUtils.isNotBlank(bo.getTitle()), AssessmentMaterial::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getMaterialStatus()), AssessmentMaterial::getMaterialStatus, bo.getMaterialStatus());
        lqw.orderByDesc(AssessmentMaterial::getCreateTime);
        return lqw;
    }

    /**
     * 新增综测材料
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean insertByBo(AssessmentMaterialBo bo) {
        AssessmentMaterial add = MapstructUtils.convert(bo, AssessmentMaterial.class);
        // 默认状态为学生已提交
        add.setMaterialStatus("0");
        validEntityBeforeSave(add);
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改综测材料
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateByBo(AssessmentMaterialBo bo) {
        AssessmentMaterial update = MapstructUtils.convert(bo, AssessmentMaterial.class);
        validEntityBeforeSave(update);
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 教师初审综测材料
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean teacherAudit(Long id, String status, String teacherScore, String teacherRemark) {
        AssessmentMaterial material = baseMapper.selectById(id);
        if (material == null) {
            return false;
        }

        // 只有学生已提交状态才能初审
        if (!"0".equals(material.getMaterialStatus())) {
            throw new RuntimeException("该材料不是待初审状态");
        }

        material.setMaterialStatus(status); // 1-通过 2-拒绝
        material.setTeacherScore(new BigDecimal(teacherScore));
        material.setTeacherRemark(teacherRemark);
        material.setTeacherAuditUserId(LoginHelper.getUserId());
        material.setTeacherAuditTime(new Date());

        return baseMapper.updateById(material) > 0;
    }

    /**
     * 管理员终审综测材料
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean adminAudit(Long id, String status, String finalScore, String adminRemark) {
        AssessmentMaterial material = baseMapper.selectById(id);
        if (material == null) {
            return false;
        }

        // 只有教师初审通过状态才能终审
        if (!"1".equals(material.getMaterialStatus())) {
            throw new RuntimeException("该材料未通过教师初审");
        }

        material.setMaterialStatus(status); // 3-通过 4-拒绝
        material.setFinalScore(new BigDecimal(finalScore));
        material.setAdminRemark(adminRemark);
        material.setAdminAuditUserId(LoginHelper.getUserId());
        material.setAdminAuditTime(new Date());

        boolean flag = baseMapper.updateById(material) > 0;

        // 如果终审通过,更新用户扩展表的对应分数
        if (flag && "3".equals(status)) {
            userExtService.updateAssessmentScore(material.getUserId(), material.getMaterialType(), new BigDecimal(finalScore));
        }

        return flag;
    }

    /**
     * 保存前的数据校验
     */
    private void validEntityBeforeSave(AssessmentMaterial entity) {
        // TODO 做一些数据校验,如唯一约束
    }

    /**
     * 校验并批量删除综测材料信息
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // TODO 做一些业务上的校验,判断是否需要校验
        }
        return baseMapper.deleteByIds(ids) > 0;
    }
}
