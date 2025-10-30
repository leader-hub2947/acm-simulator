import React, { useState } from 'react';
import { 
  Card, 
  Table, 
  Tag, 
  Button, 
  Modal, 
  Typography, 
  Space, 
  Tabs, 
  Select, 
  Input,
  Row,
  Col,
  Statistic,
  DatePicker,
  Form,
  List,
  Avatar,
  Checkbox,
  message,
  Tooltip,
  Badge,
  Descriptions,
  Alert,
  Radio
} from 'antd';
import { 
  TrophyOutlined, 
  CalendarOutlined, 
  TeamOutlined, 
  SendOutlined, 
  DownloadOutlined, 
  FilterOutlined,
  UserOutlined,
  CheckCircleOutlined,
  LinkOutlined,
  BellOutlined,
  SearchOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Key } from 'react';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface Contest {
  id: string;
  title: string;
  type: string;
  level: 'national' | 'provincial' | 'school';
  registrationStart: string;
  registrationEnd: string;
  contestDate: string;
  link: string;
  description: string;
  participants: number;
  maxParticipants?: number;
  requirements: string[];
  status: 'upcoming' | 'registration' | 'closed' | 'in_progress' | 'completed';
  isPushed?: boolean;
}

interface Student {
  id: string;
  name: string;
  studentId: string;
  class: string;
  avatar?: string;
  tags: string[];
  isSelected?: boolean;
}

interface Notification {
  id: string;
  contestId: string;
  contestTitle: string;
  contestType: string;
  sendTime: string;
  targetClass: string[];
  targetStudents?: number;
  status: 'draft' | 'sent';
}

const TeacherContest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('available');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isPushModalVisible, setIsPushModalVisible] = useState<boolean>(false);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [currentContest, setCurrentContest] = useState<Contest | null>(null);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');

  // 模拟竞赛数据
  const contests: Contest[] = [
    {
      id: '1',
      title: 'ACM-ICPC国际大学生程序设计竞赛',
      type: '算法编程',
      level: 'national',
      registrationStart: '2023-08-01',
      registrationEnd: '2023-08-15',
      contestDate: '2023-09-20',
      link: 'https://icpc.global/',
      description: '国际大学生程序设计竞赛是一项旨在展示大学生创新能力、团队协作精神和在压力下编写程序、分析并解决问题能力的年度竞赛。',
      participants: 78,
      maxParticipants: 100,
      requirements: [
        '本科生在校生',
        '每队3人组队参赛',
        '需要有指导教师',
        '熟悉C/C++或Java编程'
      ],
      status: 'registration',
      isPushed: true,
    },
    {
      id: '2',
      title: '中国大学生数学建模竞赛',
      type: '数学建模',
      level: 'national',
      registrationStart: '2023-07-20',
      registrationEnd: '2023-08-25',
      contestDate: '2023-09-15',
      link: 'http://www.mcm.edu.cn/',
      description: '中国大学生数学建模竞赛是全国性的大学生竞赛，旨在培养大学生的数学建模能力和团队协作精神。',
      participants: 65,
      maxParticipants: 80,
      requirements: [
        '本科生在校生',
        '每队3人组队参赛',
        '需要有指导教师',
        '熟悉数学模型和编程'
      ],
      status: 'registration',
      isPushed: true,
    },
    {
      id: '3',
      title: '全国大学生电子设计竞赛',
      type: '电子设计',
      level: 'national',
      registrationStart: '2023-08-10',
      registrationEnd: '2023-08-30',
      contestDate: '2023-10-05',
      link: 'http://nuedc.xidian.edu.cn/',
      description: '全国大学生电子设计竞赛是旨在激发学生学习电子技术的兴趣和潜能，培养学生的创新能力、协作精神和理论联系实际的学风的竞赛。',
      participants: 42,
      maxParticipants: 60,
      requirements: [
        '本科生在校生',
        '每队3人组队参赛',
        '需要有指导教师',
        '熟悉电子设计和编程'
      ],
      status: 'registration',
    },
    {
      id: '4',
      title: '校内程序设计竞赛',
      type: '算法编程',
      level: 'school',
      registrationStart: '2023-08-05',
      registrationEnd: '2023-08-20',
      contestDate: '2023-08-25',
      link: '#',
      description: '校内程序设计竞赛是面向全校学生的算法编程比赛，也是ACM-ICPC国际大学生程序设计竞赛的校内选拔赛。',
      participants: 95,
      maxParticipants: 150,
      requirements: [
        '校内本科生',
        '个人参赛',
        '熟悉C/C++或Java编程'
      ],
      status: 'registration',
      isPushed: true,
    },
    {
      id: '5',
      title: '挑战杯大学生课外学术科技竞赛',
      type: '创新创业',
      level: 'national',
      registrationStart: '2023-07-01',
      registrationEnd: '2023-07-30',
      contestDate: '2023-11-10',
      link: 'http://www.tiaozhanbei.net/',
      description: '挑战杯中国大学生课外学术科技作品竞赛是由共青团中央、中国科协等单位主办的全国性的大学生课外学术科技活动。',
      participants: 38,
      maxParticipants: 50,
      requirements: [
        '本科生在校生',
        '团队参赛',
        '需要有指导教师',
        '有创新性科技作品'
      ],
      status: 'closed',
    },
  ];

  // 模拟通知数据
  const notifications: Notification[] = [
    {
      id: '1',
      contestId: '1',
      contestTitle: 'ACM-ICPC国际大学生程序设计竞赛',
      contestType: '算法编程',
      sendTime: '2023-07-25',
      targetClass: ['计科2101', '计科2102'],
      targetStudents: 120,
      status: 'sent',
    },
    {
      id: '2',
      contestId: '2',
      contestTitle: '中国大学生数学建模竞赛',
      contestType: '数学建模',
      sendTime: '2023-07-22',
      targetClass: ['计科2101', '计科2102', '计科2103'],
      targetStudents: 180,
      status: 'sent',
    },
    {
      id: '3',
      contestId: '4',
      contestTitle: '校内程序设计竞赛',
      contestType: '算法编程',
      sendTime: '2023-08-06',
      targetClass: ['计科2101', '计科2102', '计科2103', '计科2104'],
      targetStudents: 240,
      status: 'sent',
    },
  ];

  // 模拟学生数据
  const students: Student[] = [
    {
      id: '1',
      name: '张三',
      studentId: '202101001',
      class: '计科2101',
      tags: ['编程', 'ACM', '数学建模'],
    },
    {
      id: '2',
      name: '李四',
      studentId: '202101002',
      class: '计科2101',
      tags: ['前端开发', '设计'],
    },
    {
      id: '3',
      name: '王五',
      studentId: '202101003',
      class: '计科2101',
      tags: ['算法', '后端开发'],
    },
    {
      id: '4',
      name: '赵六',
      studentId: '202102001',
      class: '计科2102',
      tags: ['编程', '数据库'],
    },
    {
      id: '5',
      name: '钱七',
      studentId: '202102002',
      class: '计科2102',
      tags: ['人工智能', '数学建模'],
    },
    {
      id: '6',
      name: '孙八',
      studentId: '202103001',
      class: '计科2103',
      tags: ['嵌入式', '电子设计'],
    },
  ];

  // 模拟班级列表
  const classes = ['计科2101', '计科2102', '计科2103', '计科2104'];

  // 获取级别标签
  const getLevelTag = (level: string) => {
    switch (level) {
      case 'national':
        return <Tag color="red">国家级</Tag>;
      case 'provincial':
        return <Tag color="orange">省级</Tag>;
      case 'school':
        return <Tag color="green">校级</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 获取状态标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Tag color="default">即将开始</Tag>;
      case 'registration':
        return <Tag color="processing">报名中</Tag>;
      case 'closed':
        return <Tag color="warning">报名结束</Tag>;
      case 'in_progress':
        return <Tag color="blue">进行中</Tag>;
      case 'completed':
        return <Tag color="success">已结束</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 处理查看竞赛详情
  const handleViewContest = (contest: Contest) => {
    setCurrentContest(contest);
    setIsModalVisible(true);
  };

  // 处理推送竞赛信息
  const handlePushContest = (contest: Contest) => {
    setCurrentContest(contest);
    setSelectedClasses([]);
    setSelectedStudentIds([]);
    setIsPushModalVisible(true);
  };

  // 处理发送推送
  const handleSendPush = () => {
    if (selectedClasses.length === 0) {
      message.error('请至少选择一个班级');
      return;
    }

    // 实际应用中这里应该调用API发送推送
    message.success('推送成功，已发送给所选班级的学生');
    setIsPushModalVisible(false);
  };

  // 处理班级选择变化
  const handleClassChange = (checkedValues: string[]) => {
    setSelectedClasses(checkedValues);
  };

  // 处理导出名单
  const handleExportList = (contestId: string) => {
    // 实际应用中这里应该调用API导出名单
    message.success('名单导出成功');
  };

  // 获取筛选后的学生列表
  const getFilteredStudents = () => {
    if (selectedClassFilter === 'all') {
      return students;
    }
    return students.filter(student => student.class === selectedClassFilter);
  };

  // 可用竞赛表格列
  const contestColumns = [
    {
      title: '竞赛名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Contest) => (
        <a onClick={() => handleViewContest(record)}>{text}</a>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      filters: Array.from(new Set(contests.map(c => c.type))).map(type => ({ text: type, value: type })),
      onFilter: (value: string | boolean | Key, record: Contest) => record.type === value.toString(),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (level: string) => getLevelTag(level),
      filters: [
        { text: '国家级', value: 'national' },
        { text: '省级', value: 'provincial' },
        { text: '校级', value: 'school' },
      ],
      onFilter: (value: string | boolean | Key, record: Contest) => record.level === value.toString(),
    },
    {
      title: '报名时间',
      key: 'registrationTime',
      render: (text: any, record: Contest) => (
        <span>{record.registrationStart} 至 {record.registrationEnd}</span>
      ),
    },
    {
      title: '比赛日期',
      dataIndex: 'contestDate',
      key: 'contestDate',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Contest) => (
        <Space>
          {getStatusTag(status)}
          {record.isPushed && <Tag color="cyan">已推送</Tag>}
        </Space>
      ),
      filters: [
        { text: '即将开始', value: 'upcoming' },
        { text: '报名中', value: 'registration' },
        { text: '报名结束', value: 'closed' },
        { text: '进行中', value: 'in_progress' },
        { text: '已结束', value: 'completed' },
      ],
      onFilter: (value: string | boolean | Key, record: Contest) => record.status === value.toString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: Contest) => (
        <Space>
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />}
              onClick={() => handleViewContest(record)}
            />
          </Tooltip>
          <Tooltip title="推送给学生">
            <Button 
              type="text" 
              icon={<BellOutlined />}
              onClick={() => handlePushContest(record)}
              disabled={record.isPushed}
            />
          </Tooltip>
          {record.isPushed && (
            <Tooltip title="导出报名名单">
              <Button 
                type="text" 
                icon={<DownloadOutlined />}
                onClick={() => handleExportList(record.id)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  // 通知表格列
  const notificationColumns = [
    {
      title: '竞赛名称',
      dataIndex: 'contestTitle',
      key: 'contestTitle',
      render: (text: string, record: Notification) => {
        const contest = contests.find(c => c.id === record.contestId);
        return (
          <a onClick={() => contest && handleViewContest(contest)}>{text}</a>
        );
      },
    },
    {
      title: '类型',
      dataIndex: 'contestType',
      key: 'contestType',
    },
    {
      title: '发送时间',
      dataIndex: 'sendTime',
      key: 'sendTime',
    },
    {
      title: '推送班级',
      dataIndex: 'targetClass',
      key: 'targetClass',
      render: (classes: string[]) => (
        <span>{classes.join(', ')}</span>
      ),
    },
    {
      title: '推送人数',
      dataIndex: 'targetStudents',
      key: 'targetStudents',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        if (status === 'sent') {
          return <Badge status="success" text="已发送" />;
        }
        return <Badge status="default" text="草稿" />;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: Notification) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<DownloadOutlined />}
            onClick={() => handleExportList(record.contestId)}
          >
            导出名单
          </Button>
        </Space>
      ),
    },
  ];

  // 学生表格列
  const studentColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Student) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          {text}
        </Space>
      ),
    },
    {
      title: '学号',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: '班级',
      dataIndex: 'class',
      key: 'class',
      filters: classes.map(cls => ({ text: cls, value: cls })),
      onFilter: (value: string | boolean | Key, record: Student) => record.class === value.toString(),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <>
          {tags.map(tag => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </>
      ),
    },
    {
      title: '选择',
      key: 'select',
      render: (text: any, record: Student) => (
        <Checkbox 
          checked={record.isSelected} 
          onChange={(e) => {
            const newSelected = e.target.checked 
              ? [...selectedStudentIds, record.id]
              : selectedStudentIds.filter(id => id !== record.id);
            setSelectedStudentIds(newSelected);
          }}
        />
      ),
    },
  ];

  // 统计竞赛数据
  const contestStats = {
    total: contests.length,
    registration: contests.filter(c => c.status === 'registration').length,
    pushed: contests.filter(c => c.isPushed).length,
    students: students.length,
  };

  return (
    <div>
      <Title level={2}>知识竞赛推送管理</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="可报名竞赛"
              value={contestStats.registration}
              prefix={<TrophyOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已推送竞赛"
              value={contestStats.pushed}
              prefix={<BellOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总竞赛数"
              value={contestStats.total}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="学生总数"
              value={contestStats.students}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>
      
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="可用竞赛" key="available" />
            <TabPane tab="推送历史" key="history" />
            <TabPane tab="学生管理" key="students" />
          </Tabs>
          
          <Space>
            {activeTab === 'available' && (
              <Input 
                placeholder="搜索竞赛" 
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
              />
            )}
            {activeTab === 'students' && (
              <Select
                defaultValue="all"
                style={{ width: 150 }}
                onChange={setSelectedClassFilter}
              >
                <Option value="all">所有班级</Option>
                {classes.map(cls => (
                  <Option key={cls} value={cls}>{cls}</Option>
                ))}
              </Select>
            )}
          </Space>
        </div>
        
        {activeTab === 'available' && (
          <Table 
            dataSource={contests} 
            columns={contestColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'history' && (
          <Table 
            dataSource={notifications} 
            columns={notificationColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'students' && (
          <Table 
            dataSource={getFilteredStudents()} 
            columns={studentColumns} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* 竞赛详情模态框 */}
      {currentContest && (
        <Modal
          title="竞赛详情"
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={[
            <Button key="back" onClick={() => setIsModalVisible(false)}>
              关闭
            </Button>,
            !currentContest.isPushed && (
              <Button 
                key="push" 
                type="primary" 
                icon={<SendOutlined />}
                onClick={() => {
                  setIsModalVisible(false);
                  handlePushContest(currentContest);
                }}
              >
                推送给学生
              </Button>
            ),
          ]}
          width={700}
        >
          <div style={{ marginBottom: 20 }}>
            <Title level={3}>{currentContest.title}</Title>
            <Space>
              {getLevelTag(currentContest.level)}
              <Tag>{currentContest.type}</Tag>
              {getStatusTag(currentContest.status)}
              {currentContest.isPushed && <Tag color="cyan">已推送</Tag>}
            </Space>
          </div>
          
          <Descriptions bordered column={2}>
            <Descriptions.Item label="报名时间" span={2}>
              <CalendarOutlined /> {currentContest.registrationStart} 至 {currentContest.registrationEnd}
            </Descriptions.Item>
            <Descriptions.Item label="比赛日期">
              <CalendarOutlined /> {currentContest.contestDate}
            </Descriptions.Item>
            <Descriptions.Item label="报名情况">
              <TeamOutlined /> {currentContest.participants}
              {currentContest.maxParticipants && ` / ${currentContest.maxParticipants}`}
            </Descriptions.Item>
            <Descriptions.Item label="竞赛链接" span={2}>
              <a href={currentContest.link} target="_blank" rel="noopener noreferrer">
                <LinkOutlined /> {currentContest.link}
              </a>
            </Descriptions.Item>
          </Descriptions>
          
          <div style={{ margin: '16px 0' }}>
            <Title level={5}>竞赛描述</Title>
            <Paragraph>{currentContest.description}</Paragraph>
          </div>
          
          <div style={{ margin: '16px 0' }}>
            <Title level={5}>参赛要求</Title>
            <ul>
              {currentContest.requirements.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </div>
        </Modal>
      )}

      {/* 推送模态框 */}
      {currentContest && (
        <Modal
          title="推送竞赛信息"
          open={isPushModalVisible}
          onCancel={() => setIsPushModalVisible(false)}
          onOk={handleSendPush}
          okText="发送推送"
          cancelText="取消"
          width={600}
        >
          <div style={{ marginBottom: 16 }}>
            <Title level={4}>{currentContest.title}</Title>
            <Space>
              {getLevelTag(currentContest.level)}
              <Tag>{currentContest.type}</Tag>
            </Space>
            <Paragraph style={{ marginTop: 8 }}>
              报名时间: {currentContest.registrationStart} 至 {currentContest.registrationEnd}
            </Paragraph>
          </div>
          
          <Form layout="vertical">
            <Form.Item 
              label="选择推送班级" 
              required
              help="请选择需要接收此竞赛信息的班级"
            >
              <Checkbox.Group 
                options={classes} 
                onChange={handleClassChange}
                value={selectedClasses}
              />
            </Form.Item>
            
            {selectedClasses.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">
                  预计推送给 {selectedClasses.reduce((total, cls) => 
                    total + students.filter(s => s.class === cls).length, 0)} 名学生
                </Text>
              </div>
            )}
            
            <Form.Item label="附加信息">
              <Input.TextArea 
                rows={4} 
                placeholder="可以添加额外的说明或要求"
              />
            </Form.Item>
            
            <Form.Item label="推送时间">
              <Radio.Group defaultValue="now">
                <Radio value="now">立即推送</Radio>
                <Radio value="scheduled">定时推送</Radio>
              </Radio.Group>
            </Form.Item>
          </Form>
          
          <Alert
            message="推送提示"
            description="推送后，所选班级的学生将收到此竞赛信息的通知，可以直接点击查看详情并报名。"
            type="info"
            showIcon
          />
        </Modal>
      )}
    </div>
  );
};

export default TeacherContest; 