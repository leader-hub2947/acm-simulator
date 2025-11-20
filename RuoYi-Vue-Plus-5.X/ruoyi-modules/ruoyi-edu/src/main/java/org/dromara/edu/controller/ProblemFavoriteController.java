package org.dromara.edu.controller;

import cn.dev33.satoken.annotation.SaCheckRole;
import lombok.RequiredArgsConstructor;
import org.dromara.common.core.domain.R;
import org.dromara.common.log.annotation.Log;
import org.dromara.common.log.enums.BusinessType;
import org.dromara.common.mybatis.core.page.PageQuery;
import org.dromara.common.mybatis.core.page.TableDataInfo;
import org.dromara.common.web.core.BaseController;
import org.dromara.edu.domain.vo.ProblemVo;
import org.dromara.edu.service.IProblemFavoriteService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 题目收藏控制器
 *
 * @author Lion Li
 * @date 2025-11-07
 */
@Validated
@RequiredArgsConstructor
@RestController
@RequestMapping("/edu/favorite")
public class ProblemFavoriteController extends BaseController {

    private final IProblemFavoriteService problemFavoriteService;

    /**
     * 查询收藏题目列表
     */
    @GetMapping("/list")
    public TableDataInfo<ProblemVo> list(
        @RequestParam(required = false) String title,
        @RequestParam(required = false) Long difficulty,
        @RequestParam(required = false) String knowledgeTag,
        PageQuery pageQuery
    ) {
        return problemFavoriteService.queryFavoriteProblemList(title, difficulty, knowledgeTag, pageQuery);
    }

    /**
     * 检查题目是否已收藏
     *
     * @param problemId 题目ID
     */
    @GetMapping("/check/{problemId}")
    public R<Boolean> check(@PathVariable Long problemId) {
        Boolean isFavorite = problemFavoriteService.checkFavorite(problemId);
        return R.ok(isFavorite);
    }

    /**
     * 批量查询题目收藏状态
     */
    @PostMapping("/batchCheck")
    public R<Map<Long, Boolean>> batchCheck(@RequestBody Map<String, List<Long>> params) {
        List<Long> problemIds = params.get("problemIds");
        if (problemIds == null || problemIds.isEmpty()) {
            return R.ok(Map.of());
        }
        Map<Long, Boolean> result = problemFavoriteService.batchCheckFavorite(problemIds);
        return R.ok(result);
    }

    /**
     * 添加收藏
     */
    @Log(title = "题目收藏", businessType = BusinessType.INSERT)
    @PostMapping
    public R<Void> add(@RequestBody Map<String, Long> params) {
        Long problemId = params.get("problemId");
        if (problemId == null) {
            return R.fail("题目ID不能为空");
        }
        problemFavoriteService.addFavorite(problemId);
        return R.ok();
    }

    /**
     * 取消收藏
     *
     * @param problemId 题目ID
     */
    @Log(title = "题目收藏", businessType = BusinessType.DELETE)
    @DeleteMapping("/{problemId}")
    public R<Void> remove(@PathVariable Long problemId) {
        problemFavoriteService.removeFavorite(problemId);
        return R.ok();
    }

}

