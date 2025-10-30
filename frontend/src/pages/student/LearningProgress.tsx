import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Typography, 
  Progress, 
  Statistic, 
  Table, 
  Tag, 
  Button, 
  Modal, 
  Form, 
  Input, 
  DatePicker, 
  Select,
  Tabs,
  List,
  Avatar,
  Space,
  Divider,
  Calendar,
  Badge
} from 'antd';
import { 
  BookOutlined, 
  TrophyOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FireOutlined,
  StarOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

interface LearningProgress {
  id: string;
  problemId: string;
  problemTitle: string;
  status: number; // 0-未开始 1-进行中 2-已完成 3-已掌握
  attemptCount: number;
  lastAttemptTime: string;
  bestScore: number;
  timeSpent: number;
}

interface StudyPlan {
  id: string;
  planName: string;
  description: string;
  startDate: string;
  endDate: string;
  dailyTarget: number;
  status: number; // 0-暂停 1-进行中 2-已完成
  progress: number;
}

interface LearningStats {
  totalProblems: number;
  completedProblems: number;
  inProgressProblems: number;
  totalTimeSpent: number;
  averageScore: number;
  streakDays: number;
  weeklyProgress: number[];
}

const LearningProgress: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [learningStats, setLearningStats] = useState<LearningStats>({
    totalProblems: 0,
    completedProblems: 0,
    inProgressProblems: 0,
    totalTimeSpent: 0,
    averageScore: 0,
    streakDays: 0,
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0]
  });
  const [progressList, setProgressList] = useState<LearningProgress[]>([]);
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [isPlanModalVisible, setIsPlanModalVisible] = useState(false);
  const [planForm] = Form.useForm();

  // 模拟数据
  useEffect(() => {
    // 模拟获取学习统计数据
    setLearningStats({
      totalProblems: 150,
      completedProblems: 89,
      inProgressProblems: 23,
      totalTimeSpent: 2840,
      averageScore: 85.6,
      streakDays: 7,
      weeklyProgress: [5, 8, 6, 9, 7, 10, 8]
    });

    // 模拟获取学习进度数据
    setProgressList([
      {
        id: '1',
        problemId: '1',
        problemTitle: '两数之和',
        status: 3,
        attemptCount: 2,
        lastAttemptTime: '2024-01-15 14:30',
        bestScore: 100,
        timeSpent: 45
      },
      {
        id: '2',
        problemId: '2',
        problemTitle: '有效括号',
        status: 2,
        attemptCount: 3,
        lastAttemptTime: '2024-01-14 16:20',
        bestScore: 90,
        timeSpent: 60
      },
      {
        id: '3',
        problemId: '3',
        problemTitle: '反转链表',
        status: 1,
        attemptCount: 1,
        lastAttemptTime: '2024-01-13 10:15',
        bestScore: 0,
        timeSpent: 30
      }
    ]);

    // 模拟获取学习计划数据
    setStudyPlans([
      {
        id: '1',
        planName: '算法基础训练',
        description: '每天练习5道基础算法题，巩固算法基础',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        dailyTarget: 5,
        status: 1,
        progress: 65.0
      },
      {
        id: '2',
        planName: '数据结构专项',
        description: '专注数据结构相关题目，提高解题效率',
        startDate: '2024-01-15',
        endDate: '2024-02-15',
        dailyTarget: 3,
        status: 1,
        progress: 20.0
      }
    ]);
  }, []);

  // 获取状态标签
  const getStatusTag = (status: number) => {
    const statusMap = {
      0: { color: 'default', text: '未开始', icon: <ClockCircleOutlined /> },
      1: { color: 'processing', text: '进行中', icon: <PlayCircleOutlined /> },
      2: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
      3: { color: 'warning', text: '已掌握', icon: <TrophyOutlined /> }
    };
    const statusInfo = statusMap[status as keyof typeof statusMap];
    return (
      <Tag color={statusInfo.color} icon={statusInfo.icon}>
        {statusInfo.text}
      </Tag>
    );
  };

  // 获取状态进度条颜色
  const getProgressColor = (status: number) => {
    const colorMap = {
      0: '#d9d9d9',
      1: '#1890ff',
      2: '#52c41a',
      3: '#faad14'
    };
    return colorMap[status as keyof typeof colorMap];
  };

  // 创建学习计划
  const handleCreatePlan = () => {
    planForm.validateFields().then(values => {
      const newPlan: StudyPlan = {
        id: Date.now().toString(),
        planName: values.planName,
        description: values.description,
        startDate: values.dateRange[0].format('YYYY-MM-DD'),
        endDate: values.dateRange[1].format('YYYY-MM-DD'),
        dailyTarget: values.dailyTarget,
        status: 1,
        progress: 0
      };
      setStudyPlans([...studyPlans, newPlan]);
      setIsPlanModalVisible(false);
      planForm.resetFields();
    });
  };

  // 学习进度表格列定义
  const progressColumns = [
    {
      title: '题目',
      dataIndex: 'problemTitle',
      key: 'problemTitle',
      render: (text: string, record: LearningProgress) => (
        <Space>
          <Text strong>{text}</Text>
          {record.status === 3 && <StarOutlined style={{ color: '#faad14' }} />}
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => getStatusTag(status)
    },
    {
      title: '尝试次数',
      dataIndex: 'attemptCount',
      key: 'attemptCount',
      render: (count: number) => <Text>{count}次</Text>
    },
    {
      title: '最佳得分',
      dataIndex: 'bestScore',
      key: 'bestScore',
      render: (score: number) => (
        <Text strong style={{ color: score > 0 ? '#52c41a' : '#d9d9d9' }}>
          {score}分
        </Text>
      )
    },
    {
      title: '耗时',
      dataIndex: 'timeSpent',
      key: 'timeSpent',
      render: (time: number) => <Text>{time}分钟</Text>
    },
    {
      title: '最后尝试',
      dataIndex: 'lastAttemptTime',
      key: 'lastAttemptTime',
      render: (time: string) => <Text>{time}</Text>
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: LearningProgress) => (
        <Space size="middle">
          <Button type="link" icon={<EyeOutlined />} size="small">
            查看
          </Button>
          <Button type="link" icon={<PlayCircleOutlined />} size="small">
            继续
          </Button>
        </Space>
      )
    }
  ];

  // 学习计划表格列定义
  const planColumns = [
    {
      title: '计划名称',
      dataIndex: 'planName',
      key: 'planName',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <Text>{text}</Text>
    },
    {
      title: '时间范围',
      key: 'dateRange',
      render: (_: any, record: StudyPlan) => (
        <Text>{record.startDate} ~ {record.endDate}</Text>
      )
    },
    {
      title: '每日目标',
      dataIndex: 'dailyTarget',
      key: 'dailyTarget',
      render: (target: number) => <Text>{target}题</Text>
    },
    {
      title: '进度',
      key: 'progress',
      render: (_: any, record: StudyPlan) => (
        <Progress percent={record.progress} size="small" />
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => {
        const statusMap = {
          0: <Tag color="default">暂停</Tag>,
          1: <Tag color="processing">进行中</Tag>,
          2: <Tag color="success">已完成</Tag>
        };
        return statusMap[status as keyof typeof statusMap];
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: StudyPlan) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} size="small">
            编辑
          </Button>
          <Button type="link" icon={<DeleteOutlined />} size="small">
            删除
          </Button>
        </Space>
      )
    }
  ];

  // 周进度图表配置
  const weeklyProgressOption = {
    title: {
      text: '本周学习进度',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value',
      name: '解题数量'
    },
    series: [
      {
        name: '解题数量',
        type: 'line',
        data: learningStats.weeklyProgress,
        smooth: true,
        lineStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
            ]
          }
        }
      }
    ]
  };

  return (
    <div className="learning-progress-page">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Title level={2}>
            <BookOutlined /> 学习进度
          </Title>
        </Col>
      </Row>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总题目数"
              value={learningStats.totalProblems}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={learningStats.completedProblems}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总学习时长"
              value={learningStats.totalTimeSpent}
              prefix={<ClockCircleOutlined />}
              suffix="分钟"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="连续学习"
              value={learningStats.streakDays}
              prefix={<FireOutlined />}
              suffix="天"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="学习进度" key="progress">
                <Table
                  columns={progressColumns}
                  dataSource={progressList}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  size="middle"
                />
              </TabPane>
              <TabPane tab="学习计划" key="plans">
                <div style={{ marginBottom: 16 }}>
                  <Button 
                    type="primary" 
                    icon={<PlusOutlined />}
                    onClick={() => setIsPlanModalVisible(true)}
                  >
                    创建学习计划
                  </Button>
                </div>
                <Table
                  columns={planColumns}
                  dataSource={studyPlans}
                  rowKey="id"
                  pagination={false}
                  size="middle"
                />
              </TabPane>
            </Tabs>
          </Card>
        </Col>

        <Col span={8}>
          {/* 周进度图表 */}
          <Card title="本周学习进度" style={{ marginBottom: 16 }}>
            <ReactECharts option={weeklyProgressOption} style={{ height: 300 }} />
          </Card>

          {/* 学习日历 */}
          <Card title="学习日历">
            <Calendar
              fullscreen={false}
              dateCellRender={(date) => {
                const day = date.date();
                const hasProgress = day <= 15 && day % 3 === 0; // 模拟有学习进度的日期
                return hasProgress ? (
                  <Badge color="green" text="✓" />
                ) : null;
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* 创建学习计划弹窗 */}
      <Modal
        title="创建学习计划"
        open={isPlanModalVisible}
        onOk={handleCreatePlan}
        onCancel={() => setIsPlanModalVisible(false)}
        width={600}
      >
        <Form form={planForm} layout="vertical">
          <Form.Item
            name="planName"
            label="计划名称"
            rules={[{ required: true, message: '请输入计划名称' }]}
          >
            <Input placeholder="请输入计划名称" />
          </Form.Item>
          <Form.Item
            name="description"
            label="计划描述"
            rules={[{ required: true, message: '请输入计划描述' }]}
          >
            <Input.TextArea rows={3} placeholder="请输入计划描述" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="dateRange"
                label="时间范围"
                rules={[{ required: true, message: '请选择时间范围' }]}
              >
                <DatePicker.RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="dailyTarget"
                label="每日目标"
                rules={[{ required: true, message: '请输入每日目标' }]}
              >
                <Input placeholder="题数" suffix="题" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default LearningProgress; 