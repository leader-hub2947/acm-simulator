import React, { useState } from 'react';
import { 
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Typography,
  Space,
  Tabs,
  message,
  Tag,
  Badge,
  Descriptions,
  Tooltip,
  InputNumber,
  Row,
  Col,
  Select,
  Statistic,
  Avatar
} from 'antd';
import { 
  CheckOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FileTextOutlined,
  SearchOutlined,
  UserOutlined,
  DownloadOutlined,
  BookOutlined,
  TeamOutlined,
  HeartOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;

interface Student {
  id: string;
  name: string;
  studentId: string;
  class: string;
  academicScore: number;
  practiceScore: number;
  volunteerScore: number;
  totalScore: number;
  rank: number;
}

interface AssessmentItem {
  id: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  title: string;
  type: 'academic' | 'practice' | 'volunteer' | 'other';
  score: number;
  submissionDate: string;
  status: 'pending' | 'approved' | 'rejected';
  evidence?: string[];
  level?: string;
  comments?: string;
  rejectReason?: string;
}

const TeacherAssessment: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [isApproveModalVisible, setIsApproveModalVisible] = useState<boolean>(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState<boolean>(false);
  const [currentItem, setCurrentItem] = useState<AssessmentItem | null>(null);
  const [approveForm] = Form.useForm();
  const [rejectForm] = Form.useForm();
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [isDetailModalVisible, setIsDetailModalVisible] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // 模拟班级列表
  const classList = [
    { value: 'all', label: '全部班级' },
    { value: '计科2101', label: '计科2101' },
    { value: '计科2102', label: '计科2102' },
    { value: '计科2103', label: '计科2103' },
  ];

  // 模拟待审核申报记录
  const pendingItems: AssessmentItem[] = [
    {
      id: '1',
      studentId: '202101001',
      studentName: '张三',
      studentClass: '计科2101',
      title: '国家级程序设计大赛三等奖',
      type: 'academic',
      score: 5.0,
      submissionDate: '2023-07-20',
      status: 'pending',
      level: '国家级',
      evidence: ['certificate1.pdf'],
    },
    {
      id: '2',
      studentId: '202101002',
      studentName: '李四',
      studentClass: '计科2101',
      title: '学院文艺汇演一等奖',
      type: 'practice',
      score: 3.0,
      submissionDate: '2023-07-21',
      status: 'pending',
      level: '院级',
      evidence: ['certificate2.jpg', 'photo.jpg'],
    },
    {
      id: '3',
      studentId: '202102001',
      studentName: '王五',
      studentClass: '计科2102',
      title: '校级数学建模竞赛二等奖',
      type: 'academic',
      score: 3.0,
      submissionDate: '2023-07-22',
      status: 'pending',
      level: '校级',
      evidence: ['certificate3.pdf'],
    },
  ];

  // 模拟已审核申报记录
  const reviewedItems: AssessmentItem[] = [
    {
      id: '4',
      studentId: '202101001',
      studentName: '张三',
      studentClass: '计科2101',
      title: '发表学术论文一篇',
      type: 'academic',
      score: 5.0,
      submissionDate: '2023-07-10',
      status: 'approved',
      level: '校级',
      evidence: ['paper.pdf'],
      comments: '审核通过，证明材料齐全。',
    },
    {
      id: '5',
      studentId: '202101003',
      studentName: '赵六',
      studentClass: '计科2101',
      title: '校运会志愿者',
      type: 'volunteer',
      score: 2.0,
      submissionDate: '2023-07-15',
      status: 'approved',
      evidence: ['volunteer_cert.pdf'],
      comments: '审核通过，志愿时长已核实。',
    },
    {
      id: '6',
      studentId: '202102001',
      studentName: '王五',
      studentClass: '计科2102',
      title: '社会实践调查报告',
      type: 'practice',
      score: 0.0,
      submissionDate: '2023-07-18',
      status: 'rejected',
      evidence: ['report.doc'],
      rejectReason: '材料不完整，请提供活动证明和成果展示。',
    },
  ];

  // 模拟学生列表
  const studentList: Student[] = [
    {
      id: '1',
      name: '张三',
      studentId: '202101001',
      class: '计科2101',
      academicScore: 10.0,
      practiceScore: 5.0,
      volunteerScore: 3.0,
      totalScore: 18.0,
      rank: 1,
    },
    {
      id: '2',
      name: '李四',
      studentId: '202101002',
      class: '计科2101',
      academicScore: 5.0,
      practiceScore: 8.0,
      volunteerScore: 2.0,
      totalScore: 15.0,
      rank: 2,
    },
    {
      id: '3',
      name: '赵六',
      studentId: '202101003',
      class: '计科2101',
      academicScore: 8.0,
      practiceScore: 3.0,
      volunteerScore: 2.0,
      totalScore: 13.0,
      rank: 3,
    },
    {
      id: '4',
      name: '王五',
      studentId: '202102001',
      class: '计科2102',
      academicScore: 6.0,
      practiceScore: 4.0,
      volunteerScore: 5.0,
      totalScore: 15.0,
      rank: 1,
    },
    {
      id: '5',
      name: '钱七',
      studentId: '202102002',
      class: '计科2102',
      academicScore: 4.0,
      practiceScore: 5.0,
      volunteerScore: 4.0,
      totalScore: 13.0,
      rank: 2,
    },
  ];

  // 获取当前班级的学生列表
  const getFilteredStudents = () => {
    if (selectedClass === 'all') {
      return studentList;
    }
    return studentList.filter(student => student.class === selectedClass);
  };

  // 获取当前班级的待审核记录
  const getFilteredPendingItems = () => {
    if (selectedClass === 'all') {
      return pendingItems;
    }
    return pendingItems.filter(item => item.studentClass === selectedClass);
  };

  // 获取当前班级的已审核记录
  const getFilteredReviewedItems = () => {
    if (selectedClass === 'all') {
      return reviewedItems;
    }
    return reviewedItems.filter(item => item.studentClass === selectedClass);
  };

  // 获取申报类型对应的标签
  const getTypeTag = (type: string) => {
    switch (type) {
      case 'academic':
        return <Tag color="blue">学术成果</Tag>;
      case 'practice':
        return <Tag color="green">实践活动</Tag>;
      case 'volunteer':
        return <Tag color="purple">志愿服务</Tag>;
      case 'other':
        return <Tag>其他</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 获取审核状态对应的标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge status="processing" text="待审核" />;
      case 'approved':
        return <Badge status="success" text="已通过" />;
      case 'rejected':
        return <Badge status="error" text="已驳回" />;
      default:
        return <Badge status="default" text="未知" />;
    }
  };

  // 处理查看申报详情
  const handleViewItem = (item: AssessmentItem) => {
    setCurrentItem(item);
    setIsViewModalVisible(true);
  };

  // 处理打开通过模态框
  const handleOpenApproveModal = (item: AssessmentItem) => {
    setCurrentItem(item);
    approveForm.setFieldsValue({
      score: item.score,
      comments: '',
    });
    setIsApproveModalVisible(true);
  };

  // 处理打开驳回模态框
  const handleOpenRejectModal = (item: AssessmentItem) => {
    setCurrentItem(item);
    rejectForm.resetFields();
    setIsRejectModalVisible(true);
  };

  // 处理通过申报
  const handleApprove = () => {
    approveForm.validateFields().then(values => {
      const { score, comments } = values;
      // 实际应用中应该调用API
      message.success('申报已通过');
      setIsApproveModalVisible(false);
      approveForm.resetFields();
    });
  };

  // 处理驳回申报
  const handleReject = () => {
    rejectForm.validateFields().then(values => {
      const { rejectReason } = values;
      // 实际应用中应该调用API
      message.success('申报已驳回');
      setIsRejectModalVisible(false);
      rejectForm.resetFields();
    });
  };

  // 处理查看学生详情
  const handleViewStudentDetail = (student: Student) => {
    setSelectedStudent(student);
    setIsDetailModalVisible(true);
  };

  // 获取综测类型对应的Icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'academic':
        return <BookOutlined />;
      case 'practice':
        return <TeamOutlined />;
      case 'volunteer':
        return <HeartOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  // 待审核申报表格列
  const pendingColumns = [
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
      title: '申报项目',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: AssessmentItem) => (
        <Space>
          {getTypeIcon(record.type)}
          <a onClick={() => handleViewItem(record)}>{text}</a>
        </Space>
      ),
    },
    {
      title: '类别',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => getTypeTag(type),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (text: string) => text || '-',
    },
    {
      title: '申请加分',
      dataIndex: 'score',
      key: 'score',
      render: (score: number) => <Text type="secondary">{score}</Text>,
    },
    {
      title: '提交日期',
      dataIndex: 'submissionDate',
      key: 'submissionDate',
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: AssessmentItem) => (
        <Space>
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleViewItem(record)} 
            />
          </Tooltip>
          <Tooltip title="通过">
            <Button 
              type="text" 
              icon={<CheckOutlined style={{ color: '#52c41a' }} />} 
              onClick={() => handleOpenApproveModal(record)} 
            />
          </Tooltip>
          <Tooltip title="驳回">
            <Button 
              type="text" 
              danger 
              icon={<CloseOutlined />} 
              onClick={() => handleOpenRejectModal(record)} 
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 已审核申报表格列
  const reviewedColumns = [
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
      title: '申报项目',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: AssessmentItem) => (
        <Space>
          {getTypeIcon(record.type)}
          <a onClick={() => handleViewItem(record)}>{text}</a>
        </Space>
      ),
    },
    {
      title: '类别',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => getTypeTag(type),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (text: string) => text || '-',
    },
    {
      title: '加分',
      dataIndex: 'score',
      key: 'score',
      render: (score: number, record: AssessmentItem) => {
        if (record.status === 'approved') {
          return <Text type="success">{score}</Text>;
        } else {
          return <Text type="danger">0</Text>;
        }
      },
    },
    {
      title: '审核状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: AssessmentItem) => (
        <Tooltip title="查看详情">
          <Button 
            type="text" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewItem(record)} 
          />
        </Tooltip>
      ),
    },
  ];

  // 学生总览表格列
  const studentColumns = [
    {
      title: '学号',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Student) => (
        <Space>
          <Avatar icon={<UserOutlined />} size="small" />
          <a onClick={() => handleViewStudentDetail(record)}>{text}</a>
        </Space>
      ),
    },
    {
      title: '班级',
      dataIndex: 'class',
      key: 'class',
    },
    {
      title: '学术分数',
      dataIndex: 'academicScore',
      key: 'academicScore',
      sorter: (a: Student, b: Student) => a.academicScore - b.academicScore,
    },
    {
      title: '实践分数',
      dataIndex: 'practiceScore',
      key: 'practiceScore',
      sorter: (a: Student, b: Student) => a.practiceScore - b.practiceScore,
    },
    {
      title: '志愿分数',
      dataIndex: 'volunteerScore',
      key: 'volunteerScore',
      sorter: (a: Student, b: Student) => a.volunteerScore - b.volunteerScore,
    },
    {
      title: '综测总分',
      dataIndex: 'totalScore',
      key: 'totalScore',
      sorter: (a: Student, b: Student) => a.totalScore - b.totalScore,
      render: (score: number) => <Text strong>{score}</Text>,
    },
    {
      title: '班级排名',
      dataIndex: 'rank',
      key: 'rank',
      sorter: (a: Student, b: Student) => a.rank - b.rank,
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: Student) => (
        <Space>
          <Button 
            type="primary" 
            size="small" 
            onClick={() => handleViewStudentDetail(record)}
          >
            查看详情
          </Button>
        </Space>
      ),
    },
  ];

  // 计算平均分
  const calculateAverages = (students: Student[]) => {
    if (!students.length) return { academic: 0, practice: 0, volunteer: 0, total: 0 };
    
    const totals = students.reduce((acc, student) => {
      return {
        academic: acc.academic + student.academicScore,
        practice: acc.practice + student.practiceScore,
        volunteer: acc.volunteer + student.volunteerScore,
        total: acc.total + student.totalScore,
      };
    }, { academic: 0, practice: 0, volunteer: 0, total: 0 });
    
    const count = students.length;
    
    return {
      academic: +(totals.academic / count).toFixed(1),
      practice: +(totals.practice / count).toFixed(1),
      volunteer: +(totals.volunteer / count).toFixed(1),
      total: +(totals.total / count).toFixed(1),
    };
  };
  
  const averages = calculateAverages(getFilteredStudents());

  return (
    <div>
      <Title level={2}>综测初审管理</Title>
      
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <span>选择班级：</span>
            <Select 
              value={selectedClass}
              onChange={setSelectedClass}
              style={{ width: 150 }}
              options={classList}
            />
          </Space>
          
          <Space>
            <Input 
              placeholder="搜索学生姓名/学号" 
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
            />
            <Button icon={<DownloadOutlined />}>导出综测数据</Button>
          </Space>
        </div>
        
        <Row gutter={16}>
          <Col span={6}>
            <Statistic 
              title="平均综测分" 
              value={averages.total} 
              precision={1}
            />
          </Col>
          <Col span={6}>
            <Statistic 
              title="平均学术分" 
              value={averages.academic} 
              precision={1}
            />
          </Col>
          <Col span={6}>
            <Statistic 
              title="平均实践分" 
              value={averages.practice} 
              precision={1}
            />
          </Col>
          <Col span={6}>
            <Statistic 
              title="平均志愿分" 
              value={averages.volunteer} 
              precision={1}
            />
          </Col>
        </Row>
      </Card>
      
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab={`待审核申报 (${getFilteredPendingItems().length})`} key="pending" />
          <TabPane tab="已审核申报" key="reviewed" />
          <TabPane tab="学生总览" key="students" />
        </Tabs>
        
        {activeTab === 'pending' && (
          <Table 
            dataSource={getFilteredPendingItems()} 
            columns={pendingColumns} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
        
        {activeTab === 'reviewed' && (
          <Table 
            dataSource={getFilteredReviewedItems()} 
            columns={reviewedColumns} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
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

      {/* 申报详情模态框 */}
      {currentItem && (
        <Modal
          title="申报详情"
          open={isViewModalVisible}
          onCancel={() => setIsViewModalVisible(false)}
          footer={[
            currentItem.status === 'pending' && (
              <Button 
                danger 
                key="reject" 
                onClick={() => {
                  setIsViewModalVisible(false);
                  handleOpenRejectModal(currentItem);
                }}
              >
                驳回
              </Button>
            ),
            currentItem.status === 'pending' && (
              <Button 
                type="primary" 
                key="approve" 
                onClick={() => {
                  setIsViewModalVisible(false);
                  handleOpenApproveModal(currentItem);
                }}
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
            <Descriptions.Item label="申报项目" span={2}>{currentItem.title}</Descriptions.Item>
            <Descriptions.Item label="学生姓名">{currentItem.studentName}</Descriptions.Item>
            <Descriptions.Item label="学号">{currentItem.studentId}</Descriptions.Item>
            <Descriptions.Item label="班级">{currentItem.studentClass}</Descriptions.Item>
            <Descriptions.Item label="提交日期">{currentItem.submissionDate}</Descriptions.Item>
            <Descriptions.Item label="类别">{getTypeTag(currentItem.type)}</Descriptions.Item>
            <Descriptions.Item label="级别">{currentItem.level || '-'}</Descriptions.Item>
            <Descriptions.Item label="申请加分">{currentItem.score}</Descriptions.Item>
            <Descriptions.Item label="状态">{getStatusTag(currentItem.status)}</Descriptions.Item>
            <Descriptions.Item label="证明材料" span={2}>
              {currentItem.evidence && currentItem.evidence.length > 0 ? (
                <Space direction="vertical">
                  {currentItem.evidence.map((file, index) => (
                    <Text key={index} ellipsis style={{ maxWidth: '100%' }}>
                      <FileTextOutlined style={{ marginRight: 8 }} />
                      {file}
                    </Text>
                  ))}
                </Space>
              ) : (
                '无'
              )}
            </Descriptions.Item>
            
            {currentItem.comments && (
              <Descriptions.Item label="审核意见" span={2}>
                {currentItem.comments}
              </Descriptions.Item>
            )}
            
            {currentItem.rejectReason && (
              <Descriptions.Item label="驳回理由" span={2}>
                <Text type="danger">{currentItem.rejectReason}</Text>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Modal>
      )}

      {/* 通过审核模态框 */}
      <Modal
        title="通过申报"
        open={isApproveModalVisible}
        onOk={handleApprove}
        onCancel={() => setIsApproveModalVisible(false)}
      >
        <Form form={approveForm} layout="vertical">
          <Form.Item
            name="score"
            label="确认加分"
            rules={[{ required: true, message: '请输入确认加分' }]}
          >
            <InputNumber min={0} max={10} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            name="comments"
            label="审核意见"
          >
            <TextArea rows={4} placeholder="请输入审核意见（可选）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 驳回审核模态框 */}
      <Modal
        title="驳回申报"
        open={isRejectModalVisible}
        onOk={handleReject}
        onCancel={() => setIsRejectModalVisible(false)}
      >
        <Form form={rejectForm} layout="vertical">
          <Form.Item
            name="rejectReason"
            label="驳回理由"
            rules={[{ required: true, message: '请输入驳回理由' }]}
          >
            <TextArea rows={4} placeholder="请输入驳回理由" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 学生详情模态框 */}
      {selectedStudent && (
        <Modal
          title="学生综测详情"
          open={isDetailModalVisible}
          onCancel={() => setIsDetailModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
              关闭
            </Button>,
          ]}
          width={700}
        >
          <div style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="姓名">{selectedStudent.name}</Descriptions.Item>
              <Descriptions.Item label="学号">{selectedStudent.studentId}</Descriptions.Item>
              <Descriptions.Item label="班级">{selectedStudent.class}</Descriptions.Item>
              <Descriptions.Item label="班级排名">{selectedStudent.rank}</Descriptions.Item>
            </Descriptions>
          </div>
          
          <div style={{ marginBottom: 16 }}>
            <Title level={5}>综测得分详情</Title>
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="综测总分"
                  value={selectedStudent.totalScore}
                  suffix="/40"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="学术分"
                  value={selectedStudent.academicScore}
                  suffix="/20"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="实践分"
                  value={selectedStudent.practiceScore}
                  suffix="/10"
                />
              </Col>
            </Row>
            <Row style={{ marginTop: 16 }}>
              <Col span={8}>
                <Statistic
                  title="志愿分"
                  value={selectedStudent.volunteerScore}
                  suffix="/10"
                />
              </Col>
            </Row>
          </div>
          
          <div>
            <Title level={5}>申报记录</Title>
            <Table 
              dataSource={[
                ...pendingItems.filter(item => item.studentId === selectedStudent.studentId),
                ...reviewedItems.filter(item => item.studentId === selectedStudent.studentId),
              ]} 
              columns={[
                {
                  title: '申报项目',
                  dataIndex: 'title',
                  key: 'title',
                },
                {
                  title: '类别',
                  dataIndex: 'type',
                  key: 'type',
                  render: (type: string) => getTypeTag(type),
                },
                {
                  title: '加分',
                  dataIndex: 'score',
                  key: 'score',
                  render: (score: number, record: AssessmentItem) => {
                    if (record.status === 'approved') {
                      return <Text type="success">{score}</Text>;
                    } else if (record.status === 'pending') {
                      return <Text type="secondary">{score}</Text>;
                    } else {
                      return <Text type="danger">0</Text>;
                    }
                  },
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  key: 'status',
                  render: (status: string) => getStatusTag(status),
                },
              ]}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TeacherAssessment; 