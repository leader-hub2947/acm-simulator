import React from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

// 懒加载路由组件
const Login = React.lazy(() => import('../pages/common/Login'));

// 管理员页面
const AdminDashboard = React.lazy(() => import('../pages/admin/Dashboard'));
const UserManagement = React.lazy(() => import('../pages/admin/UserManagement'));
const AdminVolunteerActivity = React.lazy(() => import('../pages/admin/VolunteerActivity'));
const AdminAssessment = React.lazy(() => import('../pages/admin/Assessment'));
const AdminForum = React.lazy(() => import('../pages/admin/Forum'));
const AdminStatistics = React.lazy(() => import('../pages/admin/Statistics'));
const AdminSettings = React.lazy(() => import('../pages/admin/Settings'));
const AdminContest = React.lazy(() => import('../pages/admin/Contest'));

// 教师页面
const TeacherDashboard = React.lazy(() => import('../pages/teacher/Dashboard'));
const ProblemManagement = React.lazy(() => import('../pages/teacher/ProblemManagement'));
const TeacherVolunteerActivity = React.lazy(() => import('../pages/teacher/VolunteerActivity'));
const TeacherAssessment = React.lazy(() => import('../pages/teacher/Assessment'));
const TeacherForum = React.lazy(() => import('../pages/teacher/Forum'));
// 新增教师端考试管理相关页面
const ExamManagement = React.lazy(() => import('../pages/teacher/ExamManagement'));
const ExamMonitor = React.lazy(() => import('../pages/teacher/ExamMonitor'));
const ExamGrade = React.lazy(() => import('../pages/teacher/ExamGrade'));

// 学生页面
const StudentDashboard = React.lazy(() => import('../pages/student/Dashboard'));
const Practice = React.lazy(() => import('../pages/student/Practice'));
const StudentVolunteerActivity = React.lazy(() => import('../pages/student/VolunteerActivity'));
const StudentAssessment = React.lazy(() => import('../pages/student/Assessment'));
const StudentForum = React.lazy(() => import('../pages/student/Forum'));
const ForumPostDetail = React.lazy(() => import('../pages/student/ForumPostDetail'));
const ForumPostCreate = React.lazy(() => import('../pages/student/ForumPostCreate'));
// 新增学生端考试相关页面
const StudentExam = React.lazy(() => import('../pages/student/Exam'));
const StudentExamDetail = React.lazy(() => import('../pages/student/ExamDetail'));
const StudentStatistics = React.lazy(() => import('../pages/student/Statistics'));
const StudentContest = React.lazy(() => import('../pages/student/Contest'));

// 路由加载组件
const LazyLoad = (Component: React.LazyExoticComponent<any>) => {
  return (
    <React.Suspense fallback={<div>页面加载中...</div>}>
      <Component />
    </React.Suspense>
  );
};

// 管理员路由
const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    element: <MainLayout role="admin" username="管理员" />,
    children: [
      {
        path: 'dashboard',
        element: LazyLoad(AdminDashboard),
      },
      {
        path: 'users',
        element: LazyLoad(UserManagement),
      },
      {
        path: 'problems',
        element: LazyLoad(ProblemManagement),
      },
      {
        path: 'volunteer',
        element: LazyLoad(AdminVolunteerActivity),
      },
      {
        path: 'assessment',
        element: LazyLoad(AdminAssessment),
      },
      {
        path: 'forum',
        element: LazyLoad(AdminForum),
      },
      {
        path: 'statistics',
        element: LazyLoad(AdminStatistics),
      },
      {
        path: 'settings',
        element: LazyLoad(AdminSettings),
      },
      {
        path: 'contest',
        element: LazyLoad(AdminContest),
      },
      {
        path: '',
        element: <Navigate to="dashboard" replace />,
      },
    ],
  },
];

// 教师路由
const teacherRoutes: RouteObject[] = [
  {
    path: '/teacher',
    element: <MainLayout role="teacher" username="张教授" />,
    children: [
      {
        path: 'dashboard',
        element: LazyLoad(TeacherDashboard),
      },
      {
        path: 'problems',
        element: LazyLoad(ProblemManagement),
      },
      {
        path: 'volunteer',
        element: LazyLoad(TeacherVolunteerActivity),
      },
      {
        path: 'assessment',
        element: LazyLoad(TeacherAssessment),
      },
      {
        path: 'forum',
        element: LazyLoad(TeacherForum),
      },
      // 考试管理相关路由
      {
        path: 'exam',
        element: LazyLoad(ExamManagement),
      },
      {
        path: 'exam/monitor/:id',
        element: LazyLoad(ExamMonitor),
      },
      {
        path: 'exam/grade/:id',
        element: LazyLoad(ExamGrade),
      },
      {
        path: '',
        element: <Navigate to="dashboard" replace />,
      },
    ],
  },
];

// 学生路由
const studentRoutes: RouteObject[] = [
  {
    path: '/student',
    element: <MainLayout role="student" username="王同学" />,
    children: [
      {
        path: 'dashboard',
        element: LazyLoad(StudentDashboard),
      },
      {
        path: 'practice',
        element: LazyLoad(Practice),
      },
      {
        path: 'volunteer',
        element: LazyLoad(StudentVolunteerActivity),
      },
      {
        path: 'assessment',
        element: LazyLoad(StudentAssessment),
      },
      {
        path: 'forum',
        element: LazyLoad(StudentForum),
      },
      // 新增考试相关路由
      {
        path: 'exam',
        element: LazyLoad(StudentExam),
      },
      {
        path: 'exam/:id',
        element: LazyLoad(StudentExamDetail),
      },
      {
        path: 'statistics',
        element: LazyLoad(StudentStatistics),
      },
      {
        path: 'contest',
        element: LazyLoad(StudentContest),
      },
      {
        path: '',
        element: <Navigate to="dashboard" replace />,
      },
    ],
  },
];

// 论坛公共路由
const forumRoutes: RouteObject[] = [
  {
    path: '/forum/post/:postId',
    element: LazyLoad(ForumPostDetail),
  },
  {
    path: '/forum/create',
    element: LazyLoad(ForumPostCreate),
  },
];

// 修复路由代码，使用正确的路由配置
const routes: RouteObject[] = [
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: LazyLoad(Login),
  },
  ...adminRoutes,
  ...teacherRoutes,
  ...studentRoutes,
  ...forumRoutes,
];

export default routes; 