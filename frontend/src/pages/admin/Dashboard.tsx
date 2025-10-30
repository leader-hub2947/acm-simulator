import React from 'react';
import { Card, Col, Row, Statistic, Table, Typography, Button } from 'antd';
import { UserOutlined, BookOutlined, FileTextOutlined, TeamOutlined, HeartOutlined, TrophyOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title } = Typography;

const AdminDashboard: React.FC = () => {
  // 模拟数据
  const statisticsData = [
    { title: '总用户数', value: 1250, icon: <UserOutlined /> },
    { title: '题库数量', value: 856, icon: <BookOutlined /> },
    { title: '今日提交', value: 124, icon: <FileTextOutlined /> },
    { title: '活跃用户', value: 89, icon: <TeamOutlined /> },
    { title: '志愿活动', value: 12, icon: <HeartOutlined /> },
    { title: '综测申报', value: 45, icon: <TrophyOutlined /> },
  ];

  // 模拟最近活动
  const recentActivities = [
    { id: 1, name: '张三', action: '提交了题目', target: 'A+B问题', time: '10分钟前' },
    { id: 2, name: '李四', action: '创建了考试', target: '期中测试', time: '30分钟前' },
    { id: 3, name: '王五', action: '申报了综测', target: '一等奖学金', time: '1小时前' },
    { id: 4, name: '赵六', action: '参加了志愿活动', target: '校园清洁日', time: '2小时前' },
    { id: 5, name: '钱七', action: '发布了帖子', target: '如何高效刷题', time: '3小时前' },
  ];

  // 活动数据图表选项
  const activityChartOption = {
    title: {
      text: '过去7天活动数据',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['代码提交', '论坛帖子', '志愿活动', '综测申报'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '代码提交',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210]
      },
      {
        name: '论坛帖子',
        type: 'line',
        data: [20, 32, 21, 34, 29, 33, 19]
      },
      {
        name: '志愿活动',
        type: 'line',
        data: [5, 3, 6, 2, 8, 3, 0]
      },
      {
        name: '综测申报',
        type: 'line',
        data: [10, 12, 15, 8, 16, 9, 5]
      }
    ]
  };

  // 用户角色分布
  const userDistributionOption = {
    title: {
      text: '用户角色分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '用户角色',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1100, name: '学生' },
          { value: 130, name: '教师' },
          { value: 20, name: '管理员' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };

  // 最近活动列
  const columns = [
    {
      title: '用户',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '活动',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: '对象',
      dataIndex: 'target',
      key: 'target',
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
    }
  ];

  return (
    <div>
      <Title level={2}>管理员仪表盘</Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="card-container">
        {statisticsData.map((item, index) => (
          <Col xs={24} sm={12} md={8} lg={8} xl={4} key={index}>
            <Card className="dashboard-card">
              <Statistic
                title={item.title}
                value={item.value}
                prefix={item.icon}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        {/* 活动趋势图 */}
        <Col xs={24} lg={12}>
          <Card title="活动趋势" className="statistics-container">
            <ReactECharts option={activityChartOption} style={{ height: '300px' }} />
          </Card>
        </Col>

        {/* 用户分布 */}
        <Col xs={24} lg={12}>
          <Card title="用户分布" className="statistics-container">
            <ReactECharts option={userDistributionOption} style={{ height: '300px' }} />
          </Card>
        </Col>
      </Row>

      {/* 最近活动 */}
      <Card title="最近活动" style={{ marginTop: '24px' }}>
        <Table dataSource={recentActivities} columns={columns} pagination={false} />
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <Button type="primary">查看更多</Button>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard; 