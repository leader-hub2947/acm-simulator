import React from 'react';
import { Card, Col, Row, Statistic, Table, Typography, Button, Select } from 'antd';
import { TeamOutlined, BookOutlined, FileTextOutlined, QuestionCircleOutlined, HeartOutlined, TrophyOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title } = Typography;
const { Option } = Select;

const TeacherDashboard: React.FC = () => {
  // 模拟数据
  const statisticsData = [
    { title: '班级总数', value: 4, icon: <TeamOutlined /> },
    { title: '学生总数', value: 156, icon: <TeamOutlined /> },
    { title: '个人题库', value: 68, icon: <BookOutlined /> },
    { title: '考试次数', value: 12, icon: <FileTextOutlined /> },
    { title: '志愿活动', value: 8, icon: <HeartOutlined /> },
    { title: '待审核综测', value: 23, icon: <TrophyOutlined /> },
  ];

  // 模拟最近学生活动
  const recentActivities = [
    { id: 1, name: '张三', class: '计科2101', action: '提交了题目', target: 'A+B问题', time: '10分钟前' },
    { id: 2, name: '李四', class: '计科2102', action: '完成了考试', target: '期中测试', time: '30分钟前' },
    { id: 3, name: '王五', class: '计科2101', action: '申报了综测', target: '一等奖学金', time: '1小时前' },
    { id: 4, name: '赵六', class: '计科2103', action: '参加了志愿活动', target: '校园清洁日', time: '2小时前' },
    { id: 5, name: '钱七', class: '计科2102', action: '提交了题目', target: '快速排序', time: '3小时前' },
  ];

  // 学生提交情况图表选项
  const submissionChartOption = {
    title: {
      text: '过去7天学生提交情况',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['计科2101', '计科2102', '计科2103', '计科2104'],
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
        name: '计科2101',
        type: 'line',
        data: [30, 42, 25, 34, 20, 45, 30]
      },
      {
        name: '计科2102',
        type: 'line',
        data: [25, 32, 21, 34, 29, 33, 19]
      },
      {
        name: '计科2103',
        type: 'line',
        data: [18, 25, 30, 22, 28, 13, 10]
      },
      {
        name: '计科2104',
        type: 'line',
        data: [15, 22, 15, 28, 16, 19, 15]
      }
    ]
  };

  // 题目通过率
  const problemPassRateOption = {
    title: {
      text: '题目通过率统计',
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
        name: '通过率',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 65, name: '通过' },
          { value: 20, name: '部分通过' },
          { value: 15, name: '未通过' }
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
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '班级',
      dataIndex: 'class',
      key: 'class',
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
      <Row justify="space-between" align="middle">
        <Title level={2}>教师仪表盘</Title>
        <Select defaultValue="all" style={{ width: 180 }}>
          <Option value="all">所有班级</Option>
          <Option value="2101">计科2101</Option>
          <Option value="2102">计科2102</Option>
          <Option value="2103">计科2103</Option>
          <Option value="2104">计科2104</Option>
        </Select>
      </Row>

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
        {/* 提交趋势图 */}
        <Col xs={24} lg={12}>
          <Card title="学生提交趋势" className="statistics-container">
            <ReactECharts option={submissionChartOption} style={{ height: '300px' }} />
          </Card>
        </Col>

        {/* 题目通过率 */}
        <Col xs={24} lg={12}>
          <Card title="题目通过率" className="statistics-container">
            <ReactECharts option={problemPassRateOption} style={{ height: '300px' }} />
          </Card>
        </Col>
      </Row>

      {/* 最近活动 */}
      <Card title="学生最近活动" style={{ marginTop: '24px' }}>
        <Table dataSource={recentActivities} columns={columns} pagination={false} />
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <Button type="primary">查看更多</Button>
        </div>
      </Card>

      {/* 快捷操作区 */}
      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col span={8}>
          <Card title="快速发布考试" extra={<Button type="primary">创建</Button>}>
            <p>快速创建新的考试，从题库中选择题目或导入自定义题目。</p>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="志愿活动管理" extra={<Button type="primary">管理</Button>}>
            <p>发布新的志愿活动或管理现有志愿活动的报名情况。</p>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="综测申报审核" extra={<Button type="primary">审核</Button>}>
            <p>您有 <b>23</b> 条综测申报材料待审核，点击进入审核页面。</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TeacherDashboard; 