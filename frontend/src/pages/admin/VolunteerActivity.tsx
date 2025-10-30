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
  Form, 
  Input, 
  Descriptions, 
  Badge, 
  Row, 
  Col,
  Statistic,
  Select,
  message,
  Tooltip,
} from 'antd';
import { 
  CheckOutlined, 
  CloseOutlined, 
  EnvironmentOutlined,
  ExportOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  HeartOutlined,
  PieChartOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

interface VolunteerActivity {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  quota: number;
  registered: number;
  hours: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  description?: string;
  createdBy: string;
  createdAt: string;
  department: string;
}

interface VolunteerStats {
  totalActivities: number;
  totalHours: number;
  totalParticipants: number;
  departmentData: {
    name: string;
    activities: number;
    hours: number;
    participants: number;
  }[];
  monthlyActivities: {
    month: string;
    activities: number;
    hours: number;
    participants: number;
  }[];
}

const AdminVolunteerActivity: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [currentActivity, setCurrentActivity] = useState<VolunteerActivity | null>(null);
  const [rejectModalVisible, setRejectModalVisible] = useState<boolean>(false);
  const [rejectForm] = Form.useForm();

  // 模拟待审核活动
  const pendingActivities: VolunteerActivity[] = [
    {
      id: '1',
      title: '校园环境保护日',
      date: '2023-08-20',
      startTime: '09:00',
      endTime: '12:00',
      location: '校园主广场',
      quota: 50,
      registered: 0,
      hours: 3,
      status: 'pending',
      description: '组织学生参与校园环境清洁和绿化工作，提高环保意识。',
      createdBy: '信息学院-张教授',
      createdAt: '2023-07-22',
      department: '信息学院',
    },
    {
      id: '2',
      title: '迎新志愿者招募',
      date: '2023-09-01',
      startTime: '08:00',
      endTime: '18:00',
      location: '校园各处',
      quota: 100,
      registered: 0,
      hours: 10,
      status: 'pending',
      description: '为新生提供校园指引、行李搬运等服务，协助学校迎新工作。',
      createdBy: '外国语学院-李教授',
      createdAt: '2023-07-20',
      department: '外国语学院',
    },
    {
      id: '3',
      title: '学术讲座志愿服务',
      date: '2023-08-15',
      startTime: '13:30',
      endTime: '16:30',
      location: '学术报告厅',
      quota: 20,
      registered: 0,
      hours: 3,
      status: 'pending',
      description: '协助学术讲座的组织工作，包括签到、资料发放、现场秩序维护等。',
      createdBy: '理学院-赵教授',
      createdAt: '2023-07-18',
      department: '理学院',
    },
  ];

  // 模拟已审核活动
  const approvedActivities: VolunteerActivity[] = [
    {
      id: '4',
      title: '校园开放日引导员',
      date: '2023-08-15',
      startTime: '08:00',
      endTime: '16:00',
      location: '校园各处',
      quota: 30,
      registered: 25,
      hours: 8,
      status: 'approved',
      description: '在校园开放日期间担任引导员，为来访者提供校园导览和信息咨询。',
      createdBy: '信息学院-张教授',
      createdAt: '2023-07-10',
      department: '信息学院',
    },
    {
      id: '5',
      title: '学院招生宣讲志愿者',
      date: '2023-08-20',
      startTime: '13:30',
      endTime: '16:30',
      location: '主教学楼',
      quota: 10,
      registered: 8,
      hours: 3,
      status: 'approved',
      description: '协助学院招生宣讲会，负责材料发放、现场引导和回答基本问题。',
      createdBy: '信息学院-王教授',
      createdAt: '2023-07-12',
      department: '信息学院',
    },
    {
      id: '6',
      title: '图书馆整理图书志愿活动',
      date: '2023-08-10',
      startTime: '14:00',
      endTime: '16:30',
      location: '图书馆三楼',
      quota: 20,
      registered: 12,
      hours: 2.5,
      status: 'approved',
      description: '整理图书馆内图书，确保图书分类正确放置，同时清理书架。',
      createdBy: '图书馆-刘馆长',
      createdAt: '2023-07-08',
      department: '图书馆',
    },
    {
      id: '7',
      title: '编程夏令营助教',
      date: '2023-07-30',
      startTime: '09:00',
      endTime: '17:00',
      location: '信息学院楼',
      quota: 10,
      registered: 10,
      hours: 8,
      status: 'completed',
      description: '协助老师教授中学生基础编程知识，指导学生完成实践项目。',
      createdBy: '信息学院-张教授',
      createdAt: '2023-07-05',
      department: '信息学院',
    },
  ];

  // 模拟统计数据
  const volunteerStats: VolunteerStats = {
    totalActivities: 15,
    totalHours: 186,
    totalParticipants: 350,
    departmentData: [
      { name: '信息学院', activities: 6, hours: 83, participants: 120 },
      { name: '外国语学院', activities: 3, hours: 32, participants: 75 },
      { name: '理学院', activities: 2, hours: 24, participants: 45 },
      { name: '图书馆', activities: 2, hours: 15, participants: 40 },
      { name: '其他', activities: 2, hours: 32, participants: 70 },
    ],
    monthlyActivities: [
      { month: '1月', activities: 0, hours: 0, participants: 0 },
      { month: '2月', activities: 1, hours: 10, participants: 15 },
      { month: '3月', activities: 2, hours: 18, participants: 35 },
      { month: '4月', activities: 3, hours: 24, participants: 50 },
      { month: '5月', activities: 2, hours: 16, participants: 40 },
      { month: '6月', activities: 1, hours: 12, participants: 30 },
      { month: '7月', activities: 3, hours: 42, participants: 80 },
      { month: '8月', activities: 3, hours: 64, participants: 100 },
      { month: '9月', activities: 0, hours: 0, participants: 0 },
      { month: '10月', activities: 0, hours: 0, participants: 0 },
      { month: '11月', activities: 0, hours: 0, participants: 0 },
      { month: '12月', activities: 0, hours: 0, participants: 0 },
    ],
  };

  // 获取活动状态标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'pending':
        return <Tag color="processing">待审核</Tag>;
      case 'approved':
        return <Tag color="success">已审核</Tag>;
      case 'rejected':
        return <Tag color="error">已驳回</Tag>;
      case 'completed':
        return <Tag color="cyan">已完成</Tag>;
      case 'cancelled':
        return <Tag color="warning">已取消</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 处理查看活动详情
  const handleViewActivity = (activity: VolunteerActivity) => {
    setCurrentActivity(activity);
    setIsViewModalVisible(true);
  };

  // 处理审核通过
  const handleApprove = (activityId: string) => {
    // 实际应用中应该调用API审核通过
    message.success('审核通过成功');
  };

  // 处理打开驳回模态框
  const handleOpenRejectModal = (activity: VolunteerActivity) => {
    setCurrentActivity(activity);
    setRejectModalVisible(true);
  };

  // 处理驳回提交
  const handleReject = () => {
    rejectForm.validateFields().then(values => {
      // 实际应用中应该调用API驳回
      message.success('驳回成功');
      setRejectModalVisible(false);
      rejectForm.resetFields();
    });
  };

  // 院系志愿活动统计图表配置
  const departmentChartOption = {
    title: {
      text: '院系志愿活动统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: volunteerStats.departmentData.map(item => item.name)
    },
    series: [
      {
        name: '志愿活动数',
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: volunteerStats.departmentData.map(item => ({
          name: item.name,
          value: item.activities
        }))
      }
    ]
  };

  // 月度志愿活动统计图表配置
  const monthlyChartOption = {
    title: {
      text: '月度志愿活动统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['活动数', '志愿时长', '参与人次'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: volunteerStats.monthlyActivities.map(item => item.month)
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        position: 'left',
      },
      {
        type: 'value',
        name: '小时',
        position: 'right',
      }
    ],
    series: [
      {
        name: '活动数',
        type: 'bar',
        data: volunteerStats.monthlyActivities.map(item => item.activities)
      },
      {
        name: '参与人次',
        type: 'bar',
        data: volunteerStats.monthlyActivities.map(item => item.participants)
      },
      {
        name: '志愿时长',
        type: 'line',
        yAxisIndex: 1,
        data: volunteerStats.monthlyActivities.map(item => item.hours)
      }
    ]
  };

  // 待审核活动表格列
  const pendingColumns = [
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
      key: 'time',
      render: (text: any, record: VolunteerActivity) => (
        <span>{record.startTime} - {record.endTime}</span>
      ),
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '名额',
      dataIndex: 'quota',
      key: 'quota',
    },
    {
      title: '时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '创建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: '院系',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '创建日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: VolunteerActivity) => (
        <Space>
          <Tooltip title="查看详情">
            <Button 
              type="primary" 
              size="small"
              onClick={() => handleViewActivity(record)}
            >
              查看
            </Button>
          </Tooltip>
          <Tooltip title="通过审核">
            <Button 
              type="primary" 
              icon={<CheckOutlined />} 
              size="small"
              onClick={() => handleApprove(record.id)}
              style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            />
          </Tooltip>
          <Tooltip title="驳回申请">
            <Button 
              danger
              icon={<CloseOutlined />} 
              size="small"
              onClick={() => handleOpenRejectModal(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 已审核活动表格列
  const approvedColumns = [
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
      key: 'time',
      render: (text: any, record: VolunteerActivity) => (
        <span>{record.startTime} - {record.endTime}</span>
      ),
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '报名情况',
      key: 'registered',
      render: (text: any, record: VolunteerActivity) => (
        <span>{record.registered}/{record.quota}</span>
      ),
    },
    {
      title: '时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '院系',
      dataIndex: 'department',
      key: 'department',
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
            查看
          </Button>
          <Button 
            icon={<ExportOutlined />} 
            size="small"
          >
            导出记录
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>志愿活动审核</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="累计志愿活动"
              value={volunteerStats.totalActivities}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="累计志愿时长"
              value={volunteerStats.totalHours}
              suffix="小时"
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="累计参与人次"
              value={volunteerStats.totalParticipants}
              prefix={<HeartOutlined />}
            />
          </Card>
        </Col>
      </Row>
      
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab={`待审核 (${pendingActivities.length})`} key="pending" />
            <TabPane tab="已审核" key="approved" />
            <TabPane tab="统计分析" key="statistics" />
          </Tabs>
          
          <Space>
            {activeTab !== 'statistics' && (
              <Input 
                placeholder="搜索活动" 
                prefix={<SearchOutlined />} 
                style={{ width: 200 }}
              />
            )}
            
            <Select defaultValue="all" style={{ width: 120 }}>
              <Option value="all">所有院系</Option>
              <Option value="info">信息学院</Option>
              <Option value="foreign">外国语学院</Option>
              <Option value="science">理学院</Option>
              <Option value="library">图书馆</Option>
            </Select>
          </Space>
        </div>
        
        {activeTab === 'pending' && (
          <Table 
            dataSource={pendingActivities} 
            columns={pendingColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'approved' && (
          <Table 
            dataSource={approvedActivities} 
            columns={approvedColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'statistics' && (
          <div>
            <Row gutter={16}>
              <Col span={12}>
                <Card title="院系志愿活动统计" className="statistics-container">
                  <ReactECharts option={departmentChartOption} style={{ height: '350px' }} />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="月度志愿活动统计" className="statistics-container">
                  <ReactECharts option={monthlyChartOption} style={{ height: '350px' }} />
                </Card>
              </Col>
            </Row>
            
            <Card title="院系志愿数据统计" style={{ marginTop: 16 }}>
              <Table 
                dataSource={volunteerStats.departmentData} 
                pagination={false}
                columns={[
                  {
                    title: '院系',
                    dataIndex: 'name',
                    key: 'name',
                  },
                  {
                    title: '活动数量',
                    dataIndex: 'activities',
                    key: 'activities',
                    sorter: (a, b) => a.activities - b.activities,
                  },
                  {
                    title: '志愿时长',
                    dataIndex: 'hours',
                    key: 'hours',
                    sorter: (a, b) => a.hours - b.hours,
                    render: (hours) => `${hours}小时`,
                  },
                  {
                    title: '参与人次',
                    dataIndex: 'participants',
                    key: 'participants',
                    sorter: (a, b) => a.participants - b.participants,
                  },
                  {
                    title: '人均时长',
                    key: 'avgHours',
                    sorter: (a, b) => (a.hours / a.participants) - (b.hours / b.participants),
                    render: (text, record) => `${(record.hours / record.participants).toFixed(1)}小时`,
                  },
                ]}
              />
            </Card>
          </div>
        )}
      </Card>

      {/* 活动详情模态框 */}
      {currentActivity && (
        <Modal
          title="活动详情"
          open={isViewModalVisible}
          onCancel={() => setIsViewModalVisible(false)}
          footer={[
            currentActivity.status === 'pending' && (
              <Button 
                danger 
                key="reject" 
                onClick={() => {
                  setIsViewModalVisible(false);
                  handleOpenRejectModal(currentActivity);
                }}
              >
                驳回
              </Button>
            ),
            currentActivity.status === 'pending' && (
              <Button 
                type="primary" 
                key="approve" 
                onClick={() => handleApprove(currentActivity.id)}
                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              >
                通过
              </Button>
            ),
            <Button key="close" onClick={() => setIsViewModalVisible(false)}>
              关闭
            </Button>,
          ]}
          width={700}
        >
          <Descriptions bordered column={2}>
            <Descriptions.Item label="活动名称" span={2}>{currentActivity.title}</Descriptions.Item>
            <Descriptions.Item label="日期">{currentActivity.date}</Descriptions.Item>
            <Descriptions.Item label="时间">{currentActivity.startTime} - {currentActivity.endTime}</Descriptions.Item>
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
            </Descriptions.Item>
            <Descriptions.Item label="院系">
              {currentActivity.department}
            </Descriptions.Item>
            <Descriptions.Item label="活动描述" span={2}>
              <Paragraph>{currentActivity.description || '暂无描述'}</Paragraph>
            </Descriptions.Item>
            <Descriptions.Item label="创建者">{currentActivity.createdBy}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{currentActivity.createdAt}</Descriptions.Item>
          </Descriptions>
        </Modal>
      )}

      {/* 驳回理由模态框 */}
      <Modal
        title="驳回理由"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => setRejectModalVisible(false)}
      >
        <Form form={rejectForm}>
          <Form.Item
            name="reason"
            rules={[{ required: true, message: '请输入驳回理由' }]}
          >
            <TextArea rows={4} placeholder="请输入驳回理由" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminVolunteerActivity; 