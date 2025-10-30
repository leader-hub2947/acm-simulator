import React from 'react';
import { Card, Col, Row, Statistic, List, Typography, Button, Progress, Tag, Badge } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  CodeOutlined, 
  TrophyOutlined, 
  BookOutlined,
  HeartOutlined,
  FireOutlined,
  CommentOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title, Paragraph, Text } = Typography;

const StudentDashboard: React.FC = () => {
  // 模拟数据
  const statisticsData = [
    { title: '已完成题目', value: 86, icon: <CheckCircleOutlined /> },
    { title: '累计提交', value: 156, icon: <CodeOutlined /> },
    { title: '获得奖项', value: 3, icon: <TrophyOutlined /> },
    { title: '志愿时长', value: '25小时', icon: <HeartOutlined /> },
  ];

  // 模拟最近做题记录
  const recentSubmissions = [
    { id: 1, title: '快速排序', difficulty: '中等', status: 'success', time: '1小时前' },
    { id: 2, title: '二分查找', difficulty: '简单', status: 'success', time: '3小时前' },
    { id: 3, title: '动态规划', difficulty: '困难', status: 'error', time: '昨天' },
    { id: 4, title: '广度优先搜索', difficulty: '中等', status: 'warning', time: '昨天' },
    { id: 5, title: '链表操作', difficulty: '简单', status: 'success', time: '2天前' },
  ];

  // 模拟即将开始的考试
  const upcomingExams = [
    { id: 1, title: '算法期中考试', time: '2023-07-25 14:00', duration: '120分钟', tag: '必参加' },
    { id: 2, title: 'ACM校内选拔赛', time: '2023-07-28 09:00', duration: '180分钟', tag: '选择性' },
  ];

  // 模拟志愿活动
  const volunteerActivities = [
    { id: 1, title: '校园清洁日', time: '2023-07-26 08:30', location: '校园主广场', tag: '可报名' },
    { id: 2, title: '编程夏令营助教', time: '2023-07-30 09:00', location: '信息学院楼', tag: '已满' },
  ];

  // 难度分布图表选项
  const difficultyChartOption = {
    title: {
      text: '题目难度分布',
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
        name: '题目难度',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 45, name: '简单' },
          { value: 30, name: '中等' },
          { value: 11, name: '困难' }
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

  // 获取难度对应的颜色
  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case '简单':
        return 'green';
      case '中等':
        return 'orange';
      case '困难':
        return 'red';
      default:
        return 'blue';
    }
  };

  return (
    <div>
      <Title level={2}>学生仪表盘</Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        {statisticsData.map((item, index) => (
          <Col xs={24} sm={12} md={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={item.title}
                value={item.value}
                prefix={item.icon}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        {/* 学习进度 */}
        <Col xs={24} lg={16}>
          <Card title="学习进度" className="statistics-container">
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Paragraph>题库总进度</Paragraph>
                <Progress percent={25} status="active" />
              </Col>
              <Col span={8}>
                <Statistic title="简单题" value="45/150" valueStyle={{ color: 'green' }} />
                <Progress percent={30} size="small" strokeColor="green" />
              </Col>
              <Col span={8}>
                <Statistic title="中等题" value="30/250" valueStyle={{ color: 'orange' }} />
                <Progress percent={12} size="small" strokeColor="orange" />
              </Col>
              <Col span={8}>
                <Statistic title="困难题" value="11/100" valueStyle={{ color: 'red' }} />
                <Progress percent={11} size="small" strokeColor="red" />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* 题目难度分布 */}
        <Col xs={24} lg={8}>
          <Card title="完成题目难度分布" className="statistics-container">
            <ReactECharts option={difficultyChartOption} style={{ height: '320px' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        {/* 最近做题 */}
        <Col xs={24} lg={12}>
          <Card 
            title={
              <span>
                <CodeOutlined /> 最近做题记录
              </span>
            }
            extra={<Button type="link">全部记录</Button>}
          >
            <List
              itemLayout="horizontal"
              dataSource={recentSubmissions}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Badge 
                        status={item.status as 'success' | 'error' | 'warning'} 
                        style={{ marginRight: '8px' }} 
                      />
                    }
                    title={
                      <div>
                        <Text strong>{item.title}</Text>
                        <Tag color={getDifficultyColor(item.difficulty)} style={{ marginLeft: '8px' }}>
                          {item.difficulty}
                        </Tag>
                      </div>
                    }
                    description={`提交时间：${item.time}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 即将开始的考试 */}
        <Col xs={24} lg={12}>
          <Card 
            title={
              <span>
                <ClockCircleOutlined /> 即将开始的考试
              </span>
            }
            extra={<Button type="link">查看全部</Button>}
            style={{ marginBottom: '20px' }}
          >
            <List
              itemLayout="horizontal"
              dataSource={upcomingExams}
              renderItem={item => (
                <List.Item
                  actions={[<Button type="primary" size="small">准备</Button>]}
                >
                  <List.Item.Meta
                    avatar={<BookOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                    title={
                      <div>
                        <Text strong>{item.title}</Text>
                        <Tag color="red" style={{ marginLeft: '8px' }}>
                          {item.tag}
                        </Tag>
                      </div>
                    }
                    description={`时间：${item.time} | 时长：${item.duration}`}
                  />
                </List.Item>
              )}
            />
          </Card>

          {/* 志愿活动 */}
          <Card 
            title={
              <span>
                <HeartOutlined /> 志愿活动
              </span>
            }
            extra={<Button type="link">更多活动</Button>}
          >
            <List
              itemLayout="horizontal"
              dataSource={volunteerActivities}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Button 
                      type="primary" 
                      size="small"
                      disabled={item.tag === '已满'}
                    >
                      报名
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<HeartOutlined style={{ fontSize: '24px', color: '#ff4d4f' }} />}
                    title={
                      <div>
                        <Text strong>{item.title}</Text>
                        <Tag 
                          color={item.tag === '可报名' ? 'green' : 'default'} 
                          style={{ marginLeft: '8px' }}
                        >
                          {item.tag}
                        </Tag>
                      </div>
                    }
                    description={`时间：${item.time} | 地点：${item.location}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* 推荐区域 */}
      <Card 
        title={
          <span>
            <FireOutlined /> 推荐练习
          </span>
        } 
        style={{ marginTop: '24px' }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Card title="基础算法" bordered={false} extra={<Button type="primary" size="small">开始</Button>}>
              完成度: 35% 
              <Progress percent={35} size="small" />
            </Card>
          </Col>
          <Col span={8}>
            <Card title="数据结构" bordered={false} extra={<Button type="primary" size="small">开始</Button>}>
              完成度: 20%
              <Progress percent={20} size="small" />
            </Card>
          </Col>
          <Col span={8}>
            <Card title="动态规划" bordered={false} extra={<Button type="primary" size="small">开始</Button>}>
              完成度: 15%
              <Progress percent={15} size="small" />
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default StudentDashboard; 