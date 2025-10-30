import React, { useState } from 'react';
import { 
  Card, 
  Table, 
  Tag, 
  Button, 
  Modal, 
  Typography, 
  Tabs, 
  Space, 
  Descriptions, 
  Badge, 
  Progress, 
  Statistic,
  Row,
  Col,
  Timeline,
  Divider,
  Input,
  DatePicker,
  Alert
} from 'antd';
import { 
  HeartOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  TeamOutlined,
  EnvironmentOutlined,
  SearchOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

interface VolunteerActivity {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  quota: number;
  registered: number;
  hours: number;
  status: 'open' | 'full' | 'ongoing' | 'completed' | 'cancelled';
  description?: string;
  isRegistered?: boolean;
  isCompleted?: boolean;
}

interface ActivityRecord {
  id: string;
  activityId: string;
  activityTitle: string;
  date: string;
  hours: number;
  status: 'completed' | 'verified' | 'rejected';
  feedback?: string;
}

const StudentVolunteerActivity: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('available');
  const [activityDetailVisible, setActivityDetailVisible] = useState<boolean>(false);
  const [currentActivity, setCurrentActivity] = useState<VolunteerActivity | null>(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState<boolean>(false);

  // 模拟可报名的志愿活动
  const availableActivities: VolunteerActivity[] = [
    {
      id: '1',
      title: '校园清洁日',
      date: '2023-07-25',
      time: '09:00-11:00',
      location: '校园主广场',
      quota: 50,
      registered: 32,
      hours: 2,
      status: 'open',
      description: '维护校园环境清洁，清理公共区域垃圾，美化校园环境。',
    },
    {
      id: '2',
      title: '图书馆整理图书志愿活动',
      date: '2023-07-26',
      time: '14:00-16:30',
      location: '图书馆三楼',
      quota: 20,
      registered: 20,
      hours: 2.5,
      status: 'full',
      description: '整理图书馆内图书，确保图书分类正确放置，同时清理书架。',
    },
    {
      id: '3',
      title: '编程夏令营助教',
      date: '2023-07-30',
      time: '09:00-17:00',
      location: '信息学院楼',
      quota: 10,
      registered: 8,
      hours: 8,
      status: 'open',
      description: '协助老师教授中学生基础编程知识，指导学生完成实践项目。',
    },
    {
      id: '4',
      title: '校园网络维护',
      date: '2023-08-01',
      time: '13:30-16:30',
      location: '信息中心',
      quota: 15,
      registered: 5,
      hours: 3,
      status: 'open',
      description: '协助学校信息中心维护校园网络设备，排查网络故障。',
    },
  ];

  // 模拟已报名活动
  const myActivities: VolunteerActivity[] = [
    {
      id: '5',
      title: '校园开放日引导员',
      date: '2023-07-15',
      time: '08:00-16:00',
      location: '校园各处',
      quota: 30,
      registered: 30,
      hours: 8,
      status: 'completed',
      isRegistered: true,
      isCompleted: true,
    },
    {
      id: '6',
      title: '学院招生宣讲志愿者',
      date: '2023-07-20',
      time: '13:30-16:30',
      location: '主教学楼',
      quota: 10,
      registered: 10,
      hours: 3,
      status: 'ongoing',
      isRegistered: true,
      isCompleted: false,
    },
    {
      id: '3',
      title: '编程夏令营助教',
      date: '2023-07-30',
      time: '09:00-17:00',
      location: '信息学院楼',
      quota: 10,
      registered: 8,
      hours: 8,
      status: 'open',
      isRegistered: true,
      isCompleted: false,
    },
  ];

  // 模拟志愿记录
  const volunteerRecords: ActivityRecord[] = [
    {
      id: '1',
      activityId: '5',
      activityTitle: '校园开放日引导员',
      date: '2023-07-15',
      hours: 8,
      status: 'verified',
    },
    {
      id: '2',
      activityId: '7',
      activityTitle: '爱心义卖活动',
      date: '2023-07-10',
      hours: 4,
      status: 'verified',
    },
    {
      id: '3',
      activityId: '8',
      activityTitle: '社区敬老院慰问',
      date: '2023-07-05',
      hours: 3,
      status: 'verified',
    },
    {
      id: '4',
      activityId: '9',
      activityTitle: '环保宣传活动',
      date: '2023-07-01',
      hours: 2,
      status: 'verified',
    },
    {
      id: '5',
      activityId: '10',
      activityTitle: '校运会志愿者',
      date: '2023-06-20',
      hours: 8,
      status: 'verified',
    },
  ];

  // 处理查看活动详情
  const handleViewActivity = (activity: VolunteerActivity) => {
    setCurrentActivity(activity);
    setActivityDetailVisible(true);
  };

  // 处理报名活动
  const handleRegisterActivity = () => {
    if (!currentActivity) return;
    setConfirmModalVisible(true);
  };

  // 确认报名
  const confirmRegistration = () => {
    setConfirmModalVisible(false);
    setActivityDetailVisible(false);
    // 在实际应用中这里应该调用API来完成报名
    // 这里我们只是显示成功消息
    Modal.success({
      title: '报名成功',
      content: `您已成功报名"${currentActivity?.title}"志愿活动，请按时参加。`,
    });
  };

  // 获取活动状态标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'open':
        return <Tag color="green">可报名</Tag>;
      case 'full':
        return <Tag color="volcano">已满</Tag>;
      case 'ongoing':
        return <Tag color="blue">进行中</Tag>;
      case 'completed':
        return <Tag color="gray">已结束</Tag>;
      case 'cancelled':
        return <Tag color="red">已取消</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 获取记录状态标签
  const getRecordStatusTag = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge status="warning" text="待审核" />;
      case 'verified':
        return <Badge status="success" text="已认证" />;
      case 'rejected':
        return <Badge status="error" text="已驳回" />;
      default:
        return <Badge status="default" text="未知" />;
    }
  };

  // 可用活动的表格列
  const availableColumns = [
    {
      title: '活动名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: VolunteerActivity) => (
        <a onClick={() => handleViewActivity(record)}>{text}</a>
      ),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '名额',
      key: 'quota',
      render: (text: any, record: VolunteerActivity) => (
        <span>{record.registered}/{record.quota}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: VolunteerActivity) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={() => handleViewActivity(record)}
            disabled={record.status === 'full' || record.status === 'completed' || record.status === 'cancelled'}
          >
            查看详情
          </Button>
        </Space>
      ),
    },
  ];

  // 我的活动表格列
  const myActivityColumns = [
    {
      title: '活动名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: VolunteerActivity) => (
        <a onClick={() => handleViewActivity(record)}>{text}</a>
      ),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: VolunteerActivity) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={() => handleViewActivity(record)}
          >
            查看详情
          </Button>
          {record.status === 'open' && (
            <Button 
              danger
              size="small"
            >
              取消报名
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 志愿记录表格列
  const recordColumns = [
    {
      title: '活动名称',
      dataIndex: 'activityTitle',
      key: 'activityTitle',
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '志愿时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getRecordStatusTag(status),
    },
  ];

  // 计算总志愿时长
  const calculateTotalHours = () => {
    return volunteerRecords
      .filter(record => record.status === 'verified')
      .reduce((total, record) => total + record.hours, 0);
  };

  const totalHours = calculateTotalHours();
  // 模拟所需志愿时长
  const requiredHours = 40;

  return (
    <div>
      <Title level={2}>志愿活动</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="已完成志愿时长"
              value={totalHours}
              suffix="/ 40小时"
              prefix={<HeartOutlined style={{ color: '#ff4d4f' }} />}
            />
            <Progress 
              percent={Math.min(100, (totalHours / requiredHours) * 100)} 
              status="active" 
              strokeColor="#ff4d4f"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="已参与活动次数"
              value={volunteerRecords.length}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="已报名未完成活动"
              value={myActivities.filter(activity => 
                activity.status === 'open' || activity.status === 'ongoing'
              ).length}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="可报名活动" key="available" />
          <TabPane tab="我的活动" key="myActivities" />
          <TabPane tab="志愿记录" key="records" />
        </Tabs>

        {activeTab === 'available' && (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
              <Space>
                <Input placeholder="搜索活动名称" prefix={<SearchOutlined />} style={{ width: 200 }} />
                <RangePicker placeholder={['开始日期', '结束日期']} />
              </Space>
            </div>
            <Table 
              dataSource={availableActivities} 
              columns={availableColumns} 
              rowKey="id"
              pagination={{ pageSize: 5 }}
            />
          </div>
        )}

        {activeTab === 'myActivities' && (
          <Table 
            dataSource={myActivities} 
            columns={myActivityColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}

        {activeTab === 'records' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Timeline mode="left">
                {volunteerRecords.map(record => (
                  <Timeline.Item 
                    key={record.id}
                    color={record.status === 'verified' ? 'green' : record.status === 'rejected' ? 'red' : 'blue'}
                  >
                    <p>{record.date}: {record.activityTitle} ({record.hours}小时)</p>
                  </Timeline.Item>
                ))}
              </Timeline>
            </div>
            <Divider />
            <Table 
              dataSource={volunteerRecords} 
              columns={recordColumns} 
              rowKey="id"
              pagination={{ pageSize: 5 }}
            />
          </div>
        )}
      </Card>

      {/* 活动详情模态框 */}
      {currentActivity && (
        <Modal
          title="活动详情"
          open={activityDetailVisible}
          onCancel={() => setActivityDetailVisible(false)}
          footer={
            currentActivity.status === 'open' && !currentActivity.isRegistered ? [
              <Button key="cancel" onClick={() => setActivityDetailVisible(false)}>
                取消
              </Button>,
              <Button 
                key="register" 
                type="primary" 
                onClick={handleRegisterActivity}
                disabled={currentActivity.status !== 'open'}
              >
                立即报名
              </Button>,
            ] : [
              <Button key="close" onClick={() => setActivityDetailVisible(false)}>
                关闭
              </Button>,
            ]
          }
          width={700}
        >
          <Descriptions bordered column={2}>
            <Descriptions.Item label="活动名称" span={2}>{currentActivity.title}</Descriptions.Item>
            <Descriptions.Item label="日期">{currentActivity.date}</Descriptions.Item>
            <Descriptions.Item label="时间">{currentActivity.time}</Descriptions.Item>
            <Descriptions.Item label="地点" span={2}>
              <Space>
                <EnvironmentOutlined />
                {currentActivity.location}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="志愿时长">{currentActivity.hours}小时</Descriptions.Item>
            <Descriptions.Item label="状态">{getStatusTag(currentActivity.status)}</Descriptions.Item>
            <Descriptions.Item label="报名情况">
              {currentActivity.registered}/{currentActivity.quota}
              <Progress 
                percent={(currentActivity.registered / currentActivity.quota) * 100} 
                size="small" 
                status={currentActivity.registered === currentActivity.quota ? 'exception' : 'active'}
              />
            </Descriptions.Item>
            <Descriptions.Item label="已报名">
              {currentActivity.isRegistered ? <Tag color="green">是</Tag> : <Tag color="default">否</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="活动描述" span={2}>
              <Paragraph>{currentActivity.description || '暂无描述'}</Paragraph>
            </Descriptions.Item>
          </Descriptions>

          {currentActivity.isRegistered && (
            <div style={{ marginTop: 16 }}>
              <Alert
                message="报名成功"
                description="您已成功报名此活动，请按时参加。"
                type="success"
                showIcon
              />
            </div>
          )}
        </Modal>
      )}

      {/* 确认报名模态框 */}
      <Modal
        title="确认报名"
        open={confirmModalVisible}
        onOk={confirmRegistration}
        onCancel={() => setConfirmModalVisible(false)}
      >
        <p>您确定要报名"{currentActivity?.title}"活动吗？</p>
        <p>活动时间：{currentActivity?.date} {currentActivity?.time}</p>
        <p>活动地点：{currentActivity?.location}</p>
        <p>志愿时长：{currentActivity?.hours}小时</p>
      </Modal>
    </div>
  );
};

export default StudentVolunteerActivity; 