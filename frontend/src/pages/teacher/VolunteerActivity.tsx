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
  DatePicker, 
  TimePicker, 
  InputNumber,
  Select,
  Row,
  Col,
  Descriptions,
  Badge,
  Tooltip,
  message
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  CheckOutlined, 
  CloseOutlined,
  ExportOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

const { Title, Paragraph } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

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
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  description?: string;
  createdBy: string;
  createdAt: string;
  class?: string;
}

interface VolunteerRecord {
  id: string;
  activityId: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  hours: number;
  status: 'registered' | 'attended' | 'absent' | 'verified';
  feedback?: string;
}

const TeacherVolunteerActivity: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('myActivities');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [currentActivity, setCurrentActivity] = useState<VolunteerActivity | null>(null);
  const [form] = Form.useForm();
  const [recordsModalVisible, setRecordsModalVisible] = useState<boolean>(false);
  const [currentActivityId, setCurrentActivityId] = useState<string>('');
  const [isAttendanceModalVisible, setIsAttendanceModalVisible] = useState<boolean>(false);

  // 模拟我创建的活动数据
  const myActivities: VolunteerActivity[] = [
    {
      id: '1',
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
      createdBy: '张教授',
      createdAt: '2023-07-15',
      class: '计科2101',
    },
    {
      id: '2',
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
      createdBy: '张教授',
      createdAt: '2023-07-18',
      class: '计科2102',
    },
    {
      id: '3',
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
      createdBy: '张教授',
      createdAt: '2023-07-10',
      class: '计科2101,计科2102',
    },
    {
      id: '4',
      title: '实验室开放日',
      date: '2023-09-05',
      startTime: '13:30',
      endTime: '17:30',
      location: '信息学院实验楼',
      quota: 15,
      registered: 0,
      hours: 4,
      status: 'draft',
      description: '在实验室开放日协助展示实验项目，向参观者介绍实验室研究成果。',
      createdBy: '张教授',
      createdAt: '2023-07-20',
    },
  ];

  // 模拟学院其他活动数据
  const collegeActivities: VolunteerActivity[] = [
    {
      id: '5',
      title: '科技创新展志愿者',
      date: '2023-08-25',
      startTime: '09:00',
      endTime: '17:00',
      location: '学校体育馆',
      quota: 20,
      registered: 15,
      hours: 8,
      status: 'approved',
      description: '在科技创新展上担任展位志愿者，介绍学校科技创新成果。',
      createdBy: '李教授',
      createdAt: '2023-07-15',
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
      createdBy: '王教授',
      createdAt: '2023-07-12',
    },
  ];

  // 模拟志愿活动记录
  const volunteerRecords: VolunteerRecord[] = [
    {
      id: '1',
      activityId: '3',
      studentId: '2021010101',
      studentName: '张三',
      studentClass: '计科2101',
      hours: 8,
      status: 'verified',
    },
    {
      id: '2',
      activityId: '3',
      studentId: '2021010102',
      studentName: '李四',
      studentClass: '计科2101',
      hours: 8,
      status: 'verified',
    },
    {
      id: '3',
      activityId: '3',
      studentId: '2021010103',
      studentName: '王五',
      studentClass: '计科2101',
      hours: 6,
      status: 'verified',
      feedback: '迟到2小时',
    },
    {
      id: '4',
      activityId: '3',
      studentId: '2021010201',
      studentName: '赵六',
      studentClass: '计科2102',
      hours: 0,
      status: 'absent',
      feedback: '未参加',
    },
    {
      id: '5',
      activityId: '3',
      studentId: '2021010202',
      studentName: '钱七',
      studentClass: '计科2102',
      hours: 8,
      status: 'verified',
    },
    {
      id: '6',
      activityId: '2',
      studentId: '2021010101',
      studentName: '张三',
      studentClass: '计科2101',
      hours: 3,
      status: 'registered',
    },
    {
      id: '7',
      activityId: '2',
      studentId: '2021010102',
      studentName: '李四',
      studentClass: '计科2101',
      hours: 3,
      status: 'registered',
    },
  ];

  // 获取活动记录
  const getActivityRecords = (activityId: string) => {
    return volunteerRecords.filter(record => record.activityId === activityId);
  };

  // 获取活动状态标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'draft':
        return <Tag color="default">草稿</Tag>;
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

  // 获取记录状态标签
  const getRecordStatusTag = (status: string) => {
    switch (status) {
      case 'registered':
        return <Badge status="processing" text="已报名" />;
      case 'attended':
        return <Badge status="success" text="已参加" />;
      case 'absent':
        return <Badge status="error" text="缺席" />;
      case 'verified':
        return <Badge status="success" text="已认证" />;
      default:
        return <Badge status="default" text="未知" />;
    }
  };

  // 处理查看活动详情
  const handleViewActivity = (activity: VolunteerActivity) => {
    setCurrentActivity(activity);
    setIsViewModalVisible(true);
  };

  // 处理创建/编辑活动
  const handleEditActivity = (activity?: VolunteerActivity) => {
    setCurrentActivity(activity || null);
    if (activity) {
      form.setFieldsValue({
        title: activity.title,
        date: dayjs(activity.date),
        timeRange: [dayjs(activity.startTime, 'HH:mm'), dayjs(activity.endTime, 'HH:mm')],
        location: activity.location,
        quota: activity.quota,
        hours: activity.hours,
        description: activity.description,
        class: activity.class ? activity.class.split(',') : undefined,
      });
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  // 处理删除活动
  const handleDeleteActivity = (activityId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该志愿活动吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        // 实际应用中应该调用API删除活动
        message.success('活动已删除');
      },
    });
  };

  // 处理提交活动表单
  const handleFormSubmit = () => {
    form.validateFields().then(values => {
      const { title, date, timeRange, location, quota, hours, description, class: classes } = values;
      
      const activity = {
        id: currentActivity?.id || `new-${Date.now()}`,
        title,
        date: date.format('YYYY-MM-DD'),
        startTime: timeRange[0].format('HH:mm'),
        endTime: timeRange[1].format('HH:mm'),
        location,
        quota,
        hours,
        registered: currentActivity?.registered || 0,
        status: currentActivity?.status || 'draft',
        description,
        createdBy: '张教授',
        createdAt: currentActivity?.createdAt || new Date().toISOString().split('T')[0],
        class: classes ? classes.join(',') : undefined,
      };
      
      // 实际应用中应该调用API保存活动
      if (currentActivity) {
        message.success('活动已更新');
      } else {
        message.success('活动已创建');
      }
      
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  // 处理查看活动报名记录
  const handleViewRecords = (activityId: string) => {
    setCurrentActivityId(activityId);
    setRecordsModalVisible(true);
  };

  // 处理管理考勤
  const handleManageAttendance = (activityId: string) => {
    setCurrentActivityId(activityId);
    setIsAttendanceModalVisible(true);
  };

  // 处理更新学生参与状态
  const handleUpdateStudentStatus = (recordId: string, newStatus: string) => {
    // 实际应用中应该调用API更新状态
    message.success('状态已更新');
  };

  // 处理提交活动审核
  const handleSubmitForReview = (activityId: string) => {
    // 实际应用中应该调用API提交审核
    message.success('活动已提交审核');
  };

  // 活动表格列
  const activityColumns = [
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
      title: '时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '报名人数',
      key: 'registered',
      render: (text: any, record: VolunteerActivity) => (
        <span>{record.registered}/{record.quota}</span>
      ),
    },
    {
      title: '班级',
      dataIndex: 'class',
      key: 'class',
      render: (text: string) => text || '全部',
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
          {record.status !== 'completed' && record.status !== 'cancelled' && (
            <Tooltip title="编辑">
              <Button 
                type="text" 
                icon={<EditOutlined />} 
                onClick={() => handleEditActivity(record)}
              />
            </Tooltip>
          )}
          
          <Tooltip title="查看报名记录">
            <Button 
              type="text" 
              icon={<ExportOutlined />} 
              onClick={() => handleViewRecords(record.id)}
            />
          </Tooltip>
          
          {record.status === 'approved' && (
            <Tooltip title="管理考勤">
              <Button 
                type="text" 
                icon={<CheckOutlined />} 
                onClick={() => handleManageAttendance(record.id)}
              />
            </Tooltip>
          )}
          
          {record.status === 'draft' && (
            <>
              <Tooltip title="提交审核">
                <Button 
                  type="text" 
                  onClick={() => handleSubmitForReview(record.id)}
                >
                  提交审核
                </Button>
              </Tooltip>
              <Tooltip title="删除">
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />} 
                  onClick={() => handleDeleteActivity(record.id)}
                />
              </Tooltip>
            </>
          )}
        </Space>
      ),
    },
  ];

  // 记录表格列
  const recordColumns = [
    {
      title: '学号',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: '姓名',
      dataIndex: 'studentName',
      key: 'studentName',
    },
    {
      title: '班级',
      dataIndex: 'studentClass',
      key: 'studentClass',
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
    {
      title: '备注',
      dataIndex: 'feedback',
      key: 'feedback',
      render: (text: string) => text || '-',
    },
  ];

  // 考勤记录表格列
  const attendanceColumns = [
    {
      title: '学号',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: '姓名',
      dataIndex: 'studentName',
      key: 'studentName',
    },
    {
      title: '班级',
      dataIndex: 'studentClass',
      key: 'studentClass',
    },
    {
      title: '志愿时长',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number, record: VolunteerRecord) => (
        <InputNumber 
          min={0} 
          defaultValue={hours} 
          disabled={record.status === 'absent'} 
          onChange={(value) => {
            // 实际应用中这里应该更新hours值
          }}
        />
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: VolunteerRecord) => (
        <Select 
          defaultValue={status} 
          style={{ width: 100 }} 
          onChange={(value) => handleUpdateStudentStatus(record.id, value)}
        >
          <Option value="registered">已报名</Option>
          <Option value="attended">已参加</Option>
          <Option value="absent">缺席</Option>
          <Option value="verified">已认证</Option>
        </Select>
      ),
    },
    {
      title: '备注',
      dataIndex: 'feedback',
      key: 'feedback',
      render: (text: string, record: VolunteerRecord) => (
        <Input 
          defaultValue={text} 
          placeholder="添加备注" 
          onChange={(e) => {
            // 实际应用中这里应该更新feedback值
          }}
        />
      ),
    },
  ];

  // 获取当前活动的记录
  const currentRecords = getActivityRecords(currentActivityId);
  
  // 查找当前查看的活动
  const findActivity = (id: string) => {
    return [...myActivities, ...collegeActivities].find(a => a.id === id);
  };

  return (
    <div>
      <Title level={2}>志愿活动管理</Title>
      
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="我的活动" key="myActivities" />
            <TabPane tab="学院活动" key="collegeActivities" />
          </Tabs>
          
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => handleEditActivity()}
          >
            创建活动
          </Button>
        </div>
        
        <Table 
          dataSource={activeTab === 'myActivities' ? myActivities : collegeActivities} 
          columns={activityColumns} 
          rowKey="id"
          pagination={{ pageSize: 5 }}
        />
      </Card>

      {/* 创建/编辑活动表单模态框 */}
      <Modal
        title={currentActivity ? '编辑志愿活动' : '创建志愿活动'}
        open={isModalVisible}
        onOk={handleFormSubmit}
        onCancel={() => setIsModalVisible(false)}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="title"
            label="活动名称"
            rules={[{ required: true, message: '请输入活动名称' }]}
          >
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label="活动日期"
                rules={[{ required: true, message: '请选择活动日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="timeRange"
                label="活动时间"
                rules={[{ required: true, message: '请选择活动时间' }]}
              >
                <TimePicker.RangePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="location"
            label="活动地点"
            rules={[{ required: true, message: '请输入活动地点' }]}
          >
            <Input placeholder="请输入活动地点" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="quota"
                label="活动名额"
                rules={[{ required: true, message: '请输入活动名额' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hours"
                label="志愿时长(小时)"
                rules={[{ required: true, message: '请输入志愿时长' }]}
              >
                <InputNumber min={0.5} step={0.5} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="class"
            label="面向班级"
            extra="不选择则面向所有班级"
          >
            <Select mode="multiple" placeholder="选择面向的班级">
              <Option value="计科2101">计科2101</Option>
              <Option value="计科2102">计科2102</Option>
              <Option value="计科2103">计科2103</Option>
              <Option value="计科2104">计科2104</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="description"
            label="活动描述"
            rules={[{ required: true, message: '请输入活动描述' }]}
          >
            <TextArea rows={4} placeholder="请输入活动描述" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 活动详情模态框 */}
      {currentActivity && (
        <Modal
          title="活动详情"
          open={isViewModalVisible}
          onCancel={() => setIsViewModalVisible(false)}
          footer={[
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
            <Descriptions.Item label="面向班级">
              {currentActivity.class || '全部班级'}
            </Descriptions.Item>
            <Descriptions.Item label="活动描述" span={2}>
              <Paragraph>{currentActivity.description || '暂无描述'}</Paragraph>
            </Descriptions.Item>
            <Descriptions.Item label="创建者">{currentActivity.createdBy}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{currentActivity.createdAt}</Descriptions.Item>
          </Descriptions>
          
          <div style={{ marginTop: 16 }}>
            <Space>
              <Button onClick={() => handleViewRecords(currentActivity.id)}>
                查看报名记录
              </Button>
              {currentActivity.status === 'approved' && (
                <Button type="primary" onClick={() => handleManageAttendance(currentActivity.id)}>
                  管理考勤
                </Button>
              )}
            </Space>
          </div>
        </Modal>
      )}

      {/* 报名记录模态框 */}
      <Modal
        title="报名记录"
        open={recordsModalVisible}
        onCancel={() => setRecordsModalVisible(false)}
        footer={[
          <Button key="export" type="primary" icon={<ExportOutlined />}>
            导出名单
          </Button>,
          <Button key="close" onClick={() => setRecordsModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        <Table 
          dataSource={currentRecords} 
          columns={recordColumns} 
          rowKey="id"
          pagination={false}
        />
      </Modal>

      {/* 管理考勤模态框 */}
      <Modal
        title="管理考勤"
        open={isAttendanceModalVisible}
        onCancel={() => setIsAttendanceModalVisible(false)}
        footer={[
          <Button key="save" type="primary" onClick={() => {
            message.success('考勤记录已保存');
            setIsAttendanceModalVisible(false);
          }}>
            保存
          </Button>,
          <Button key="close" onClick={() => setIsAttendanceModalVisible(false)}>
            取消
          </Button>,
        ]}
        width={900}
      >
        <Paragraph>
          活动：{findActivity(currentActivityId)?.title}
          <br />
          日期：{findActivity(currentActivityId)?.date}
          <br />
          时长：{findActivity(currentActivityId)?.hours}小时
        </Paragraph>
        
        <Table 
          dataSource={currentRecords} 
          columns={attendanceColumns} 
          rowKey="id"
          pagination={false}
        />
      </Modal>
    </div>
  );
};

export default TeacherVolunteerActivity; 