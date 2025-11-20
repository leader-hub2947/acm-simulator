package org.dromara.edu.service.impl;

import cn.hutool.core.bean.BeanUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.utils.MapstructUtils;
import org.dromara.common.core.utils.StringUtils;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.edu.domain.Exam;
import org.dromara.edu.domain.bo.ExamBo;
import org.dromara.edu.domain.vo.ExamVo;
import org.dromara.edu.domain.vo.StudentExamVo;
import org.dromara.edu.mapper.ExamMapper;
import org.dromara.edu.service.IExamService;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 考试Service业务层处理
 *
 * @author Lion Li
 * @date 2025-10-28
 */
@RequiredArgsConstructor
@Service
public class ExamServiceImpl implements IExamService {

    private final ExamMapper baseMapper;

    /**
     * 查询考试
     *
     * @param id 主键
     * @return 考试
     */
    @Override
    public ExamVo queryById(Long id) {
        return baseMapper.selectVoById(id);
    }

    /**
     * 分页查询考试列表
     *
     * @param bo        查询条件
     * @param pageQuery 分页参数
     * @return 考试分页列表
     */
    @Override
    public TableDataInfo<ExamVo> queryPageList(ExamBo bo, PageQuery pageQuery) {
        LambdaQueryWrapper<Exam> lqw = buildQueryWrapper(bo);
        Page<ExamVo> result = baseMapper.selectVoPage(pageQuery.build(), lqw);
        return TableDataInfo.build(result);
    }

    /**
     * 查询符合条件的考试列表
     *
     * @param bo 查询条件
     * @return 考试列表
     */
    @Override
    public List<ExamVo> queryList(ExamBo bo) {
        LambdaQueryWrapper<Exam> lqw = buildQueryWrapper(bo);
        return baseMapper.selectVoList(lqw);
    }

    private LambdaQueryWrapper<Exam> buildQueryWrapper(ExamBo bo) {
        Map<String, Object> params = bo.getParams();
        LambdaQueryWrapper<Exam> lqw = Wrappers.lambdaQuery();
        lqw.like(StringUtils.isNotBlank(bo.getTitle()), Exam::getTitle, bo.getTitle());
        lqw.eq(StringUtils.isNotBlank(bo.getExamType()), Exam::getExamType, bo.getExamType());
        lqw.eq(StringUtils.isNotBlank(bo.getExamStatus()), Exam::getExamStatus, bo.getExamStatus());
        lqw.eq(bo.getCreatorId() != null, Exam::getCreatorId, bo.getCreatorId());
        lqw.between(params.get("beginStartTime") != null && params.get("endStartTime") != null,
            Exam::getStartTime, params.get("beginStartTime"), params.get("endStartTime"));
        lqw.orderByDesc(Exam::getCreateTime);
        return lqw;
    }

    /**
     * 新增考试
     *
     * @param bo 考试
     * @return 是否新增成功
     */
    @Override
    public Boolean insertByBo(ExamBo bo) {
        Exam add = MapstructUtils.convert(bo, Exam.class);
        // 根据开始时间和结束时间自动设置考试状态
        Date now = new Date();
        Date startTime = add.getStartTime();
        Date endTime = add.getEndTime();
        
        if (startTime != null && endTime != null) {
            if (now.before(startTime)) {
                add.setExamStatus("0"); // 未开始
            } else if (now.after(endTime)) {
                add.setExamStatus("2"); // 已结束
            } else {
                add.setExamStatus("1"); // 进行中
            }
        }
        
        boolean flag = baseMapper.insert(add) > 0;
        if (flag) {
            bo.setId(add.getId());
        }
        return flag;
    }

    /**
     * 修改考试
     *
     * @param bo 考试
     * @return 是否修改成功
     */
    @Override
    public Boolean updateByBo(ExamBo bo) {
        Exam update = MapstructUtils.convert(bo, Exam.class);
        
        // 根据开始时间和结束时间自动更新考试状态
        Date now = new Date();
        Date startTime = update.getStartTime();
        Date endTime = update.getEndTime();
        
        if (startTime != null && endTime != null) {
            if (now.before(startTime)) {
                update.setExamStatus("0"); // 未开始
            } else if (now.after(endTime)) {
                update.setExamStatus("2"); // 已结束
            } else {
                update.setExamStatus("1"); // 进行中
            }
        }
        
        return baseMapper.updateById(update) > 0;
    }

    /**
     * 校验并批量删除考试信息
     *
     * @param ids     待删除的主键集合
     * @param isValid 是否进行有效性校验
     * @return 是否删除成功
     */
    @Override
    public Boolean deleteWithValidByIds(Collection<Long> ids, Boolean isValid) {
        if (isValid) {
            // 可以在这里添加删除前的校验逻辑
            // 例如：检查是否有学生正在考试等
        }
        return baseMapper.deleteBatchIds(ids) > 0;
    }

    /**
     * 查询学生的考试列表（包含考试状态和得分）
     *
     * @param userId    学生用户ID
     * @param pageQuery 分页参数
     * @return 学生考试分页列表
     */
    @Override
    public TableDataInfo<StudentExamVo> queryStudentExamList(Long userId, PageQuery pageQuery) {
        Page<StudentExamVo> page = pageQuery.build();
        IPage<StudentExamVo> result = baseMapper.selectStudentExamList(page, userId);
        return TableDataInfo.build(result);
    }
}
