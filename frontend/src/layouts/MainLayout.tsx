import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, theme } from 'antd';
import {
  UserOutlined,
  DashboardOutlined,
  BookOutlined,
  FileTextOutlined,
  TeamOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  CommentOutlined,
  BarChartOutlined,
  HeartOutlined,
  TrophyOutlined,
  GlobalOutlined,
  CodeOutlined,
  FileOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import '../assets/css/global.css';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  role: 'admin' | 'teacher' | 'student';
  username: string;
}

const MainLayout: React.FC<MainLayoutProps> = ({ role, username }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // 不同角色的菜单项
  const menuItems = {
    admin: [
      { key: '/admin/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
      { key: '/admin/users', icon: <TeamOutlined />, label: '用户管理' },
      { key: '/admin/problems', icon: <BookOutlined />, label: '题库管理' },
      { key: '/admin/forum', icon: <CommentOutlined />, label: '论坛管理' },
      { key: '/admin/statistics', icon: <BarChartOutlined />, label: '统计管理' },
      { key: '/admin/volunteer', icon: <HeartOutlined />, label: '志愿活动审核' },
      { key: '/admin/assessment', icon: <TrophyOutlined />, label: '综测总审核' },
      { key: '/admin/contest', icon: <GlobalOutlined />, label: '知识竞赛管理' },
      { key: '/admin/settings', icon: <SettingOutlined />, label: '系统设置' },
    ],
    teacher: [
      {
        key: '/teacher/dashboard',
        icon: <DashboardOutlined />,
        label: '控制面板',
      },
      {
        key: '/teacher/problems',
        icon: <CodeOutlined />,
        label: '题库管理',
      },
      {
        key: '/teacher/exam',
        icon: <FileOutlined />,
        label: '考试管理',
      },
      {
        key: '/teacher/volunteer',
        icon: <HeartOutlined />,
        label: '志愿活动',
      },
      {
        key: '/teacher/assessment',
        icon: <TrophyOutlined />,
        label: '综测评定',
      },
      {
        key: '/teacher/forum',
        icon: <CommentOutlined />,
        label: '学习交流',
      },
    ],
    student: [
      { key: '/student/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
      { key: '/student/practice', icon: <CodeOutlined />, label: '练习' },
      { key: '/student/exam', icon: <FileOutlined />, label: '考试' },
      { key: '/student/forum', icon: <CommentOutlined />, label: '论坛交流' },
      { key: '/student/statistics', icon: <BarChartOutlined />, label: '学习数据' },
      { key: '/student/volunteer', icon: <HeartOutlined />, label: '志愿活动' },
      { key: '/student/assessment', icon: <TrophyOutlined />, label: '综测申报' },
      { key: '/student/contest', icon: <GlobalOutlined />, label: '知识竞赛' },
    ],
  };

  const userMenu = (
    <Menu
      items={[
        {
          key: '1',
          label: '个人信息',
          icon: <UserOutlined />,
        },
        {
          key: '2',
          label: '退出登录',
          icon: <LogoutOutlined />,
          onClick: () => navigate('/login'),
        },
      ]}
    />
  );

  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key);
  };

  // 获取当前选中的菜单项
  const getSelectedKey = () => {
    const pathname = location.pathname;
    const menuList = menuItems[role];
    const found = menuList.find(item => pathname.startsWith(item.key));
    return found ? [found.key] : [menuList[0].key];
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
        <div className="logo">
          {!collapsed ? '程序设计实践管理系统' : 'PDMS'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKey()}
          items={menuItems[role]}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            className: 'trigger',
            style: { fontSize: '18px', padding: '0 24px', cursor: 'pointer' },
            onClick: () => setCollapsed(!collapsed),
          })}
          <div style={{ marginLeft: 'auto', marginRight: '16px' }}>
            <Dropdown overlay={userMenu} placement="bottomRight">
              <div style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
                <span>{username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className="content-container" style={{ margin: '24px 16px', background: colorBgContainer }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout; 