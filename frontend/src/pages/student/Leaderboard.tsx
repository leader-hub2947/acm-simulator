import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Typography, 
  Table, 
  Tag, 
  Button, 
  Select, 
  Input, 
  Space, 
  Avatar, 
  Statistic, 
  Progress, 
  Tabs,
  List,
  Badge,
  Tooltip
} from 'antd';
import { 
  TrophyOutlined, 
  CrownOutlined, 
  FireOutlined, 
  StarOutlined,
  SearchOutlined,
  FilterOutlined,
  TrophyFilled,
  CrownFilled,
  FireFilled
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { Search } = Input;

interface LeaderboardEntry {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  rank: number;
  rankValue: number;
  rankType: string;
  college: string;
  department: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
}

interface PersonalRanking {
  rankType: string;
  rankPosition: number;
  rankValue: number;
  totalParticipants: number;
  percentile: number;
}

const Leaderboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('problem');
  const [rankType, setRankType] = useState<string>('problem');
  const [searchText, setSearchText] = useState<string>('');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [personalRanking, setPersonalRanking] = useState<PersonalRanking>({
    rankType: 'problem',
    rankPosition: 15,
    rankValue: 89,
    totalParticipants: 1250,
    percentile: 1.2
  });

  // 模拟数据
  useEffect(() => {
    const mockData: LeaderboardEntry[] = [
      {
        id: '1',
        userId: 'user1',
        username: '张三',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
        rank: 1,
        rankValue: 156,
        rankType: 'problem',
        college: '计算机学院',
        department: '软件工程',
        trend: 'stable',
        change: 0
      },
      {
        id: '2',
        userId: 'user2',
        username: '李四',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
        rank: 2,
        rankValue: 142,
        rankType: 'problem',
        college: '计算机学院',
        department: '计算机科学与技术',
        trend: 'up',
        change: 2
      },
      {
        id: '3',
        userId: 'user3',
        username: '王五',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
        rank: 3,
        rankValue: 138,
        rankType: 'problem',
        college: '软件学院',
        department: '软件工程',
        trend: 'down',
        change: 1
      },
      {
        id: '4',
        userId: 'user4',
        username: '赵六',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
        rank: 4,
        rankValue: 125,
        rankType: 'problem',
        college: '计算机学院',
        department: '人工智能',
        trend: 'up',
        change: 3
      },
      {
        id: '5',
        userId: 'user5',
        username: '钱七',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5',
        rank: 5,
        rankValue: 118,
        rankType: 'problem',
        college: '软件学院',
        department: '网络工程',
        trend: 'stable',
        change: 0
      }
    ];

    setLeaderboardData(mockData);
  }, []);

  // 获取排名图标
  const getRankIcon = (rank: number) => {
    if (rank === 1) {
      return <TrophyFilled style={{ color: '#FFD700', fontSize: '24px' }} />;
    } else if (rank === 2) {
      return <CrownFilled style={{ color: '#C0C0C0', fontSize: '24px' }} />;
    } else if (rank === 3) {
      return <FireFilled style={{ color: '#CD7F32', fontSize: '24px' }} />;
    }
    return null;
  };

  // 获取趋势标签
  const getTrendTag = (trend: string, change: number) => {
    if (trend === 'up') {
      return <Tag color="green" icon={<FireOutlined />}>↑{change}</Tag>;
    } else if (trend === 'down') {
      return <Tag color="red">↓{change}</Tag>;
    } else {
      return <Tag color="default">-</Tag>;
    }
  };

  // 获取排名类型标签
  const getRankTypeTag = (type: string) => {
    const typeMap = {
      problem: { color: '#1890ff', text: '解题排行' },
      score: { color: '#52c41a', text: '积分排行' },
      streak: { color: '#fa8c16', text: '连续天数排行' }
    };
    const typeInfo = typeMap[type as keyof typeof typeMap];
    return (
      <Tag color={typeInfo.color}>
        {typeInfo.text}
      </Tag>
    );
  };

  // 排行榜表格列定义
  const leaderboardColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Space>
          {getRankIcon(rank)}
          <Text strong style={{ fontSize: '16px' }}>
            {rank}
          </Text>
        </Space>
      )
    },
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: LeaderboardEntry) => (
        <Space>
          <Avatar src={record.avatar} size="large" />
          <div>
            <div>
              <Text strong>{record.username}</Text>
              {record.rank <= 3 && (
                <Badge 
                  count={record.rank === 1 ? '🏆' : record.rank === 2 ? '🥈' : '🥉'} 
                  style={{ marginLeft: 8 }}
                />
              )}
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.college} · {record.department}
              </Text>
            </div>
          </div>
        </Space>
      )
    },
    {
      title: '解题数量',
      dataIndex: 'rankValue',
      key: 'rankValue',
      width: 120,
      render: (value: number) => (
        <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
          {value}
        </Text>
      )
    },
    {
      title: '趋势',
      key: 'trend',
      width: 100,
      render: (_: any, record: LeaderboardEntry) => getTrendTag(record.trend, record.change)
    }
  ];

  // 积分排行榜列定义
  const scoreColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Space>
          {getRankIcon(rank)}
          <Text strong style={{ fontSize: '16px' }}>
            {rank}
          </Text>
        </Space>
      )
    },
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: LeaderboardEntry) => (
        <Space>
          <Avatar src={record.avatar} size="large" />
          <div>
            <div>
              <Text strong>{record.username}</Text>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.college} · {record.department}
              </Text>
            </div>
          </div>
        </Space>
      )
    },
    {
      title: '积分',
      dataIndex: 'rankValue',
      key: 'rankValue',
      width: 120,
      render: (value: number) => (
        <Text strong style={{ fontSize: '16px', color: '#fa8c16' }}>
          {value}
        </Text>
      )
    },
    {
      title: '趋势',
      key: 'trend',
      width: 100,
      render: (_: any, record: LeaderboardEntry) => getTrendTag(record.trend, record.change)
    }
  ];

  // 连续天数排行榜列定义
  const streakColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Space>
          {getRankIcon(rank)}
          <Text strong style={{ fontSize: '16px' }}>
            {rank}
          </Text>
        </Space>
      )
    },
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: LeaderboardEntry) => (
        <Space>
          <Avatar src={record.avatar} size="large" />
          <div>
            <div>
              <Text strong>{record.username}</Text>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.college} · {record.department}
              </Text>
            </div>
          </div>
        </Space>
      )
    },
    {
      title: '连续天数',
      dataIndex: 'rankValue',
      key: 'rankValue',
      width: 120,
      render: (value: number) => (
        <Text strong style={{ fontSize: '16px', color: '#722ed1' }}>
          {value}天
        </Text>
      )
    },
    {
      title: '趋势',
      key: 'trend',
      width: 100,
      render: (_: any, record: LeaderboardEntry) => getTrendTag(record.trend, record.change)
    }
  ];

  // 排行榜数据
  const getCurrentColumns = () => {
    switch (activeTab) {
      case 'problem':
        return leaderboardColumns;
      case 'score':
        return scoreColumns;
      case 'streak':
        return streakColumns;
      default:
        return leaderboardColumns;
    }
  };

  // 排行榜标题
  const getCurrentTitle = () => {
    switch (activeTab) {
      case 'problem':
        return '解题排行榜';
      case 'score':
        return '积分排行榜';
      case 'streak':
        return '连续天数排行榜';
      default:
        return '解题排行榜';
    }
  };

  // 搜索和筛选
  const handleSearch = (value: string) => {
    setSearchText(value);
    // TODO: 实现搜索功能
  };

  // 排行榜分布图表配置
  const distributionOption = {
    title: {
      text: '排行榜分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['前10名', '11-50名', '51-100名', '101-500名', '500名以后']
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [
      {
        name: '人数',
        type: 'bar',
        data: [10, 40, 50, 400, 750],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#1890ff' },
              { offset: 1, color: '#52c41a' }
            ]
          }
        }
      }
    ]
  };

  return (
    <div className="leaderboard-page">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Title level={2}>
            <TrophyOutlined /> 排行榜
          </Title>
        </Col>
      </Row>

      {/* 个人排名信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card>
            <Row gutter={[16, 16]} align="middle">
              <Col span={6}>
                <Statistic
                  title="当前排名"
                  value={personalRanking.rankPosition}
                  prefix={<CrownOutlined />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="超越用户"
                  value={personalRanking.totalParticipants - personalRanking.rankPosition}
                  prefix={<FireOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="前百分比"
                  value={personalRanking.percentile}
                  prefix={<StarOutlined />}
                  suffix="%"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={6}>
                <div>
                  <Text strong>排名进度</Text>
                  <Progress 
                    percent={Math.round(((personalRanking.totalParticipants - personalRanking.rankPosition) / personalRanking.totalParticipants) * 100)} 
                    status="active"
                  />
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card 
            title={getCurrentTitle()}
            extra={
              <Space>
                <Select
                  value={rankType}
                  onChange={setRankType}
                  style={{ width: 120 }}
                >
                  <Select.Option value="problem">解题排行</Select.Option>
                  <Select.Option value="score">积分排行</Select.Option>
                  <Select.Option value="streak">连续天数排行</Select.Option>
                </Select>
                <Search
                  placeholder="搜索用户"
                  onSearch={handleSearch}
                  style={{ width: 200 }}
                />
              </Space>
            }
          >
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="解题排行" key="problem">
                <Table
                  columns={getCurrentColumns()}
                  dataSource={leaderboardData}
                  rowKey="id"
                  pagination={{ pageSize: 20 }}
                  size="middle"
                  rowClassName={(record) => {
                    if (record.rank === 1) return 'rank-first';
                    if (record.rank === 2) return 'rank-second';
                    if (record.rank === 3) return 'rank-third';
                    return '';
                  }}
                />
              </TabPane>
              <TabPane tab="积分排行" key="score">
                <Table
                  columns={getCurrentColumns()}
                  dataSource={leaderboardData}
                  rowKey="id"
                  pagination={{ pageSize: 20 }}
                  size="middle"
                />
              </TabPane>
              <TabPane tab="连续天数排行" key="streak">
                <Table
                  columns={getCurrentColumns()}
                  dataSource={leaderboardData}
                  rowKey="id"
                  pagination={{ pageSize: 20 }}
                  size="middle"
                />
              </TabPane>
            </Tabs>
          </Card>
        </Col>

        <Col span={8}>
          {/* 排行榜分布图表 */}
          <Card title="排行榜分布" style={{ marginBottom: 16 }}>
            <ReactECharts option={distributionOption} style={{ height: 300 }} />
          </Card>

          {/* 排行榜说明 */}
          <Card title="排行榜说明">
            <List size="small">
              <List.Item>
                <Space>
                  <TrophyFilled style={{ color: '#FFD700' }} />
                  <Text>第1名：🏆 金牌</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <CrownFilled style={{ color: '#C0C0C0' }} />
                  <Text>第2名：🥈 银牌</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <FireFilled style={{ color: '#CD7F32' }} />
                  <Text>第3名：🥉 铜牌</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <FireOutlined style={{ color: '#52c41a' }} />
                  <Text>↑ 排名上升</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <Text style={{ color: '#ff4d4f' }}>↓ 排名下降</Text>
                </Space>
              </List.Item>
            </List>
          </Card>
        </Col>
      </Row>

      <style>{`
        .rank-first {
          background-color: rgba(255, 215, 0, 0.1) !important;
        }
        .rank-second {
          background-color: rgba(192, 192, 192, 0.1) !important;
        }
        .rank-third {
          background-color: rgba(205, 127, 50, 0.1) !important;
        }
      `}</style>
    </div>
  );
};

export default Leaderboard; 