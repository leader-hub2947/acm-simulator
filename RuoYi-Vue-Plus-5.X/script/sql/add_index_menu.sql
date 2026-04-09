-- 添加首页菜单（可选）
-- 如果需要在侧边栏显示首页菜单，可以执行此SQL

-- 插入首页菜单
INSERT INTO sys_menu VALUES('4', '首页', '0', '0', 'index', 'index', '', 1, 0, 'C', '0', '0', '', 'dashboard', 103, 1, sysdate(), null, null, '系统首页');

-- 为管理员角色分配首页菜单权限
INSERT INTO sys_role_menu VALUES ('1', '4');

-- 为普通角色分配首页菜单权限
INSERT INTO sys_role_menu VALUES ('2', '4');
