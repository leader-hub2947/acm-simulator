import React, { useState } from 'react';
import { Typography, Card, Tabs, Table, Tag, Button, Row, Col, Input, Select, Badge, Space, Tooltip, Modal } from 'antd';
import { 
  SearchOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  BookOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/exam.css';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { confirm } = Modal;

// 模拟考试数据
interface Exam {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  duration: number; // 分钟
  type: 'practice' | 'homework' | 'exam' | 'competition';
  status: 'upcoming' | 'in_progress' | 'ended';
  teacher: string;
  questionCount: number;
  participants: number;
  completed?: boolean;
  score?: number;
}

const examData: Exam[] = [
  {
    id: '1',
    title: 'C语言程序设计期中考试',
    startTime: '2023-10-25 14:00',
    endTime: '2023-10-25 16:00',
    duration: 120,
    type: 'exam',
    status: 'upcoming',
    teacher: '张教授',
    questionCount: 10,
    participants: 120
  },
  {
    id: '2',
    title: '数据结构与算法练习（一）',
    startTime: '2023-10-20 10:00',
    endTime: '2023-11-20 23:59',
    duration: 60,
    type: 'practice',
    status: 'in_progress',
    teacher: '李教授',
    questionCount: 5,
    participants: 85
  },
  {
    id: '3',
    title: '编程基础作业（二）',
    startTime: '2023-10-15 00:00',
    endTime: '2023-10-22 23:59',
    duration: 90,
    type: 'homework',
    status: 'in_progress',
    teacher: '张教授',
    questionCount: 8,
    participants: 110
  },
  {
    id: '4',
    title: '校级程序设计竞赛选拔赛',
    startTime: '2023-11-05 09:00',
    endTime: '2023-11-05 12:00',
    duration: 180,
    type: 'competition',
    status: 'upcoming',
    teacher: '王主任',
    questionCount: 6,
    participants: 60
  },
  {
    id: '5',
    title: 'Python程序设计基础练习',
    startTime: '2023-10-10 00:00',
    endTime: '2023-10-17 23:59',
    duration: 45,
    type: 'practice',
    status: 'ended',
    teacher: '刘教授',
    questionCount: 6,
    participants: 95,
    completed: true,
    score: 85
  },
  {
    id: '6',
    title: '面向对象程序设计期末模拟',
    startTime: '2023-10-05 14:30',
    endTime: '2023-10-05 16:30',
    duration: 120,
    type: 'exam',
    status: 'ended',
    teacher: '张教授',
    questionCount: 12,
    participants: 118,
    completed: true,
    score: 92
  }
];

const StudentExam: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');

  // 获取考试状态相关显示信息
  const getStatusInfo = (status: string) => {
    switch(status) {
      case 'upcoming':
        return { text: '即将开始', color: 'blue' };
      case 'in_progress':
        return { text: '进行中', color: 'green' };
      case 'ended':
        return { text: '已结束', color: 'gray' };
      default:
        return { text: '未知', color: 'default' };
    }
  };

  // 获取考试类型相关显示信息
  const getTypeInfo = (type: string) => {
    switch(type) {
      case 'practice':
        return { text: '练习', color: 'green' };
      case 'homework':
        return { text: '作业', color: 'blue' };
      case 'exam':
        return { text: '考试', color: 'orange' };
      case 'competition':
        return { text: '竞赛', color: 'red' };
      default:
        return { text: '其他', color: 'default' };
    }
  };

  // 处理开始/继续考试
  const handleStartExam = (exam: Exam) => {
    if (exam.status === 'ended' && !exam.completed) {
      confirm({
        title: '提示',
        icon: <ExclamationCircleOutlined />,
        content: '此考试已结束，您未能按时提交。是否查看试题？',
        okText: '查看',
        cancelText: '取消',
        onOk() {
          navigate(`/student/exam/${exam.id}`);
        }
      });
    } else {
      navigate(`/student/exam/${exam.id}`);
    }
  };

  // 获取可见的考试数据
  const getVisibleExams = () => {
    let filtered = [...examData];
    
    // 根据tab筛选
    switch (activeTab) {
      case 'upcoming':
        filtered = filtered.filter(exam => exam.status === 'upcoming');
        break;
      case 'in_progress':
        filtered = filtered.filter(exam => exam.status === 'in_progress');
        break;
      case 'ended':
        filtered = filtered.filter(exam => exam.status === 'ended');
        break;
    }
    
    // 根据类型筛选
    if (selectedType !== 'all') {
      filtered = filtered.filter(exam => exam.type === selectedType);
    }
    
    // 根据搜索文本筛选
    if (searchText) {
      const lowercaseSearch = searchText.toLowerCase();
      filtered = filtered.filter(
        exam => 
          exam.title.toLowerCase().includes(lowercaseSearch) ||
          exam.teacher.toLowerCase().includes(lowercaseSearch)
      );
    }
    
    return filtered;
  };

  // 表格列定义
  const columns = [
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Exam) => (
        <div>
          <a onClick={() => handleStartExam(record)}>{text}</a>
          <div style={{ marginTop: 4 }}>
            <Space size="small">
              <Tag color={getTypeInfo(record.type).color}>{getTypeInfo(record.type).text}</Tag>
              {record.status === 'in_progress' && (
                <Badge status="processing" text="进行中" />
              )}
              {record.status === 'upcoming' && (
                <Badge status="default" text="未开始" />
              )}
              {record.status === 'ended' && record.completed && (
                <Badge status="success" text="已完成" />
              )}
              {record.status === 'ended' && !record.completed && (
                <Badge status="error" text="未提交" />
              )}
            </Space>
          </div>
        </div>
      ),
    },
    {
      title: '时间',
      key: 'time',
      render: (text: string, record: Exam) => (
        <div>
          <div>
            <CalendarOutlined /> {record.startTime}
          </div>
          <div style={{ marginTop: 4 }}>
            <ClockCircleOutlined /> {record.duration} 分钟
          </div>
        </div>
      ),
    },
    {
      title: '出题教师',
      dataIndex: 'teacher',
      key: 'teacher',
      render: (text: string) => (
        <span>
          <UserOutlined /> {text}
        </span>
      ),
    },
    {
      title: '题目数',
      dataIndex: 'questionCount',
      key: 'questionCount',
      render: (text: number) => (
        <span>
          <BookOutlined /> {text}
        </span>
      ),
    },
    {
      title: '状态',
      key: 'status',
      render: (text: string, record: Exam) => {
        const statusInfo = getStatusInfo(record.status);
        if (record.status === 'ended' && record.completed) {
          return (
            <div>
              <Tag color="success" icon={<CheckCircleOutlined />}>
                已完成
              </Tag>
              <div style={{ marginTop: 4 }}>
                <Text type="secondary">得分：</Text>
                <Text strong>{record.score}</Text>
              </div>
            </div>
          );
        }
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: Exam) => {
        if (record.status === 'ended' && record.completed) {
          return (
            <Button type="primary" ghost onClick={() => handleStartExam(record)}>
              查看
            </Button>
          );
        } else if (record.status === 'ended' && !record.completed) {
          return (
            <Tooltip title="此考试已结束，但您未提交">
              <Button danger onClick={() => handleStartExam(record)}>
                查看
              </Button>
            </Tooltip>
          );
        } else if (record.status === 'upcoming') {
          return (
            <Tooltip title="考试还未开始">
              <Button disabled>
                未开始
              </Button>
            </Tooltip>
          );
        } else {
          return (
            <Button type="primary" onClick={() => handleStartExam(record)}>
              {record.score !== undefined ? '继续' : '开始'}
            </Button>
          );
        }
      },
    },
  ];

  return (
    <div>
      <Title level={2}>考试中心</Title>
      
      <Card>
        <div className="exam-header">
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="全部" key="all" />
            <TabPane tab="即将开始" key="upcoming" />
            <TabPane tab="进行中" key="in_progress" />
            <TabPane tab="已结束" key="ended" />
          </Tabs>
          
          <div className="exam-filters">
            <Row gutter={16}>
              <Col>
                <Input 
                  placeholder="搜索考试" 
                  prefix={<SearchOutlined />} 
                  style={{ width: 200 }}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </Col>
              <Col>
                <Select 
                  defaultValue="all"
                  style={{ width: 120 }}
                  onChange={(value) => setSelectedType(value)}
                >
                  <Option value="all">所有类型</Option>
                  <Option value="practice">练习</Option>
                  <Option value="homework">作业</Option>
                  <Option value="exam">考试</Option>
                  <Option value="competition">竞赛</Option>
                </Select>
              </Col>
            </Row>
          </div>
        </div>
        
        <Table
          columns={columns}
          dataSource={getVisibleExams()}
          rowKey="id"
          pagination={{ 
            pageSize: 8,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
        
        <div className="exam-tips">
          <Title level={5}>
            <InfoCircleOutlined /> 考试须知
          </Title>
          <ul>
            <li>请确保在考试期间网络连接稳定</li>
            <li>严禁使用非授权资料</li>
            <li>系统会定期自动保存您的答案</li>
            <li>考试结束前请点击"提交"按钮提交答案</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default StudentExam; 