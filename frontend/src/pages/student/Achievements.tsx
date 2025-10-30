import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Typography, 
  Progress, 
  Statistic, 
  List, 
  Tag, 
  Button, 
  Modal, 
  Space, 
  Divider, 
  Avatar, 
  Badge,
  Tooltip,
  message,
  Select
} from 'antd';
import { 
  TrophyOutlined, 
  StarOutlined, 
  FireOutlined, 
  CheckCircleOutlined,
  LockOutlined,
  ShareAltOutlined,
  GiftOutlined,
  CrownOutlined,
  RocketOutlined,
  HeartOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title, Text, Paragraph } = Typography;

interface Achievement {
  id: string;
  achievementType: string;
  achievementName: string;
  description: string;
  icon: string;
  unlockCondition: string;
  isUnlocked: boolean;
  unlockTime?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
}

interface AchievementStats {
  totalAchievements: number;
  unlockedAchievements: number;
  totalPoints: number;
  completionRate: number;
  recentUnlocks: number;
  streakDays: number;
}

const Achievements: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [achievementStats, setAchievementStats] = useState<AchievementStats>({
    totalAchievements: 0,
    unlockedAchievements: 0,
    totalPoints: 0,
    completionRate: 0,
    recentUnlocks: 0,
    streakDays: 0
  });
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');

  // 模拟数据
  useEffect(() => {
    const mockAchievements: Achievement[] = [
      {
        id: '1',
        achievementType: 'first_problem',
        achievementName: '初出茅庐',
        description: '解决第一道题目，迈出编程学习的第一步',
        icon: '🎯',
        unlockCondition: '解决1道题目',
        isUnlocked: true,
        unlockTime: '2024-01-01 10:30',
        rarity: 'common',
        points: 10
      },
      {
        id: '2',
        achievementType: 'problem_master',
        achievementName: '解题达人',
        description: '解决100道题目，展现强大的解题能力',
        icon: '🏆',
        unlockCondition: '解决100道题目',
        isUnlocked: false,
        rarity: 'rare',
        points: 50
      },
      {
        id: '3',
        achievementType: 'streak_7',
        achievementName: '坚持一周',
        description: '连续学习7天，培养良好的学习习惯',
        icon: '🔥',
        unlockCondition: '连续学习7天',
        isUnlocked: true,
        unlockTime: '2024-01-07 23:59',
        rarity: 'common',
        points: 20
      },
      {
        id: '4',
        achievementType: 'streak_30',
        achievementName: '月度之星',
        description: '连续学习30天，展现非凡的毅力',
        icon: '⭐',
        unlockCondition: '连续学习30天',
        isUnlocked: false,
        rarity: 'epic',
        points: 100
      },
      {
        id: '5',
        achievementType: 'perfect_score',
        achievementName: '完美解答',
        description: '获得满分，展现完美的解题技巧',
        icon: '💯',
        unlockCondition: '获得满分',
        isUnlocked: true,
        unlockTime: '2024-01-10 15:45',
        rarity: 'rare',
        points: 30
      },
      {
        id: '6',
        achievementType: 'speed_demon',
        achievementName: '速度之王',
        description: '5分钟内解决题目，展现惊人的解题速度',
        icon: '⚡',
        unlockCondition: '5分钟内解决题目',
        isUnlocked: false,
        rarity: 'epic',
        points: 80
      },
      {
        id: '7',
        achievementType: 'contest_winner',
        achievementName: '竞赛冠军',
        description: '获得竞赛第一名，成为真正的编程高手',
        icon: '🥇',
        unlockCondition: '获得竞赛第一名',
        isUnlocked: false,
        rarity: 'legendary',
        points: 200
      },
      {
        id: '8',
        achievementType: 'helpful_user',
        achievementName: '乐于助人',
        description: '帮助其他用户，展现团队合作精神',
        icon: '🤝',
        unlockCondition: '帮助其他用户',
        isUnlocked: true,
        unlockTime: '2024-01-12 14:20',
        rarity: 'common',
        points: 15
      }
    ];

    setAchievements(mockAchievements);
    
    // 计算统计数据
    const unlockedCount = mockAchievements.filter(a => a.isUnlocked).length;
    const totalPoints = mockAchievements.filter(a => a.isUnlocked).reduce((sum, a) => sum + a.points, 0);
    
    setAchievementStats({
      totalAchievements: mockAchievements.length,
      unlockedAchievements: unlockedCount,
      totalPoints: totalPoints,
      completionRate: Math.round((unlockedCount / mockAchievements.length) * 100),
      recentUnlocks: 3,
      streakDays: 7
    });
  }, []);

  // 获取稀有度标签
  const getRarityTag = (rarity: string) => {
    const rarityMap = {
      common: { color: '#d9d9d9', text: '普通' },
      rare: { color: '#1890ff', text: '稀有' },
      epic: { color: '#722ed1', text: '史诗' },
      legendary: { color: '#fa8c16', text: '传说' }
    };
    const rarityInfo = rarityMap[rarity as keyof typeof rarityMap];
    return (
      <Tag color={rarityInfo.color}>
        {rarityInfo.text}
      </Tag>
    );
  };

  // 获取稀有度颜色
  const getRarityColor = (rarity: string) => {
    const colorMap = {
      common: '#d9d9d9',
      rare: '#1890ff',
      epic: '#722ed1',
      legendary: '#fa8c16'
    };
    return colorMap[rarity as keyof typeof colorMap];
  };

  // 查看成就详情
  const handleViewDetail = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setIsDetailModalVisible(true);
  };

  // 分享成就
  const handleShare = (achievement: Achievement) => {
    if (achievement.isUnlocked) {
      message.success(`分享成就：${achievement.achievementName}`);
      // TODO: 实现分享功能
    } else {
      message.warning('未解锁的成就无法分享');
    }
  };

  // 过滤成就
  const filteredAchievements = achievements.filter(achievement => {
    if (filterType === 'all') return true;
    if (filterType === 'unlocked') return achievement.isUnlocked;
    if (filterType === 'locked') return !achievement.isUnlocked;
    return achievement.rarity === filterType;
  });

  // 成就分布图表配置
  const achievementDistributionOption = {
    title: {
      text: '成就分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: ['普通', '稀有', '史诗', '传说']
    },
    series: [
      {
        name: '成就类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: achievements.filter(a => a.rarity === 'common').length, name: '普通' },
          { value: achievements.filter(a => a.rarity === 'rare').length, name: '稀有' },
          { value: achievements.filter(a => a.rarity === 'epic').length, name: '史诗' },
          { value: achievements.filter(a => a.rarity === 'legendary').length, name: '传说' }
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

  // 成就解锁进度图表配置
  const unlockProgressOption = {
    title: {
      text: '解锁进度',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['普通', '稀有', '史诗', '传说']
    },
    yAxis: {
      type: 'value',
      name: '解锁数量'
    },
    series: [
      {
        name: '已解锁',
        type: 'bar',
        data: [
          achievements.filter(a => a.rarity === 'common' && a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'rare' && a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'epic' && a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'legendary' && a.isUnlocked).length
        ],
        itemStyle: {
          color: '#52c41a'
        }
      },
      {
        name: '未解锁',
        type: 'bar',
        data: [
          achievements.filter(a => a.rarity === 'common' && !a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'rare' && !a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'epic' && !a.isUnlocked).length,
          achievements.filter(a => a.rarity === 'legendary' && !a.isUnlocked).length
        ],
        itemStyle: {
          color: '#d9d9d9'
        }
      }
    ]
  };

  return (
    <div className="achievements-page">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Title level={2}>
            <TrophyOutlined /> 我的成就
          </Title>
        </Col>
      </Row>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总成就数"
              value={achievementStats.totalAchievements}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已解锁"
              value={achievementStats.unlockedAchievements}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总积分"
              value={achievementStats.totalPoints}
              prefix={<StarOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="完成率"
              value={achievementStats.completionRate}
              prefix={<CrownOutlined />}
              suffix="%"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 完成进度 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card title="成就完成进度">
            <Progress 
              percent={achievementStats.completionRate} 
              status="active"
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <Text type="secondary">
              已解锁 {achievementStats.unlockedAchievements} / {achievementStats.totalAchievements} 个成就
            </Text>
          </Card>
        </Col>
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card 
            title="成就列表"
            extra={
              <Space>
                <Select
                  value={filterType}
                  onChange={setFilterType}
                  style={{ width: 120 }}
                >
                  <Select.Option value="all">全部</Select.Option>
                  <Select.Option value="unlocked">已解锁</Select.Option>
                  <Select.Option value="locked">未解锁</Select.Option>
                  <Select.Option value="common">普通</Select.Option>
                  <Select.Option value="rare">稀有</Select.Option>
                  <Select.Option value="epic">史诗</Select.Option>
                  <Select.Option value="legendary">传说</Select.Option>
                </Select>
              </Space>
            }
          >
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 2, xl: 3, xxl: 4 }}
              dataSource={filteredAchievements}
              renderItem={(achievement) => (
                <List.Item>
                  <Card
                    hoverable
                    style={{ 
                      textAlign: 'center',
                      border: achievement.isUnlocked ? `2px solid ${getRarityColor(achievement.rarity)}` : '2px solid #d9d9d9',
                      opacity: achievement.isUnlocked ? 1 : 0.6
                    }}
                    actions={[
                      <Tooltip title="查看详情">
                        <Button 
                          type="text" 
                          icon={<StarOutlined />}
                          onClick={() => handleViewDetail(achievement)}
                        />
                      </Tooltip>,
                      <Tooltip title="分享成就">
                        <Button 
                          type="text" 
                          icon={<ShareAltOutlined />}
                          onClick={() => handleShare(achievement)}
                        />
                      </Tooltip>
                    ]}
                  >
                    <div style={{ fontSize: '48px', marginBottom: 16 }}>
                      {achievement.isUnlocked ? achievement.icon : '🔒'}
                    </div>
                    <Title level={4} style={{ marginBottom: 8 }}>
                      {achievement.achievementName}
                    </Title>
                    <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 16 }}>
                      {achievement.description}
                    </Paragraph>
                    <Space direction="vertical" size="small">
                      {getRarityTag(achievement.rarity)}
                      <Text type="secondary">
                        {achievement.isUnlocked ? `+${achievement.points} 积分` : achievement.unlockCondition}
                      </Text>
                      {achievement.isUnlocked && (
                        <Text type="success" style={{ fontSize: '12px' }}>
                          解锁时间：{achievement.unlockTime}
                        </Text>
                      )}
                    </Space>
                  </Card>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col span={8}>
          {/* 成就分布图表 */}
          <Card title="成就分布" style={{ marginBottom: 16 }}>
            <ReactECharts option={achievementDistributionOption} style={{ height: 300 }} />
          </Card>

          {/* 解锁进度图表 */}
          <Card title="解锁进度">
            <ReactECharts option={unlockProgressOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      {/* 成就详情弹窗 */}
      <Modal
        title={
          <Space>
            <span style={{ fontSize: '24px' }}>{selectedAchievement?.icon}</span>
            <span>{selectedAchievement?.achievementName}</span>
          </Space>
        }
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedAchievement?.isUnlocked && (
            <Button 
              key="share" 
              type="primary" 
              icon={<ShareAltOutlined />}
              onClick={() => handleShare(selectedAchievement!)}
            >
              分享成就
            </Button>
          )
        ]}
        width={600}
      >
        {selectedAchievement && (
          <div>
            <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 24 }}>
              <Col span={8} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '64px' }}>
                  {selectedAchievement.isUnlocked ? selectedAchievement.icon : '🔒'}
                </div>
              </Col>
              <Col span={16}>
                <Space direction="vertical" size="small">
                  {getRarityTag(selectedAchievement.rarity)}
                  <Text strong>+{selectedAchievement.points} 积分</Text>
                  <Text type={selectedAchievement.isUnlocked ? 'success' : 'secondary'}>
                    {selectedAchievement.isUnlocked ? '已解锁' : '未解锁'}
                  </Text>
                </Space>
              </Col>
            </Row>
            
            <Divider />
            
            <Paragraph>
              <Text strong>成就描述：</Text>
              <br />
              {selectedAchievement.description}
            </Paragraph>
            
            <Paragraph>
              <Text strong>解锁条件：</Text>
              <br />
              {selectedAchievement.unlockCondition}
            </Paragraph>
            
            {selectedAchievement.isUnlocked && (
              <Paragraph>
                <Text strong>解锁时间：</Text>
                <br />
                {selectedAchievement.unlockTime}
              </Paragraph>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Achievements; 