import React, { useState } from 'react';
import {
  Typography,
  Card,
  Button,
  Table,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Row,
  Col,
  Statistic,
  Tooltip,
  message,
  Tabs,
  Upload,
  Popconfirm,
  Divider,
  Badge
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FileDoneOutlined,
  FileExcelOutlined,
  ImportOutlined,
  ExportOutlined,
  SendOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  UserOutlined,
  BarChartOutlined,
  UploadOutlined,
  DownloadOutlined,
  TeamOutlined,
  InfoCircleOutlined,
  SearchOutlined
} from '@ant-design/icons';
import type { RcFile, UploadProps } from 'antd/es/upload/interface';
import type { ColumnsType } from 'antd/es/table';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/exam.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

// 考试数据接口
interface Exam {
  id: string;
  title: string;
  type: string;
  subject: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalScore: number;
  passingScore: number;
  questions: number;
  participants: number;
  maxParticipants: number;
  class: string[];
  status: 'draft' | 'published' | 'in_progress' | 'ended' | 'graded';
  createdAt: string;
  isRandomized: boolean;
  allowReview: boolean;
  description?: string;
}

const TeacherExamManagement: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('upcoming');
  const [examModalVisible, setExamModalVisible] = useState<boolean>(false);
  const [examDetailVisible, setExamDetailVisible] = useState<boolean>(false);
  const [importModalVisible, setImportModalVisible] = useState<boolean>(false);
  const [currentExam, setCurrentExam] = useState<Exam | null>(null);
  const [examForm] = Form.useForm();
  const [importForm] = Form.useForm();
  const [searchText, setSearchText] = useState<string>('');

  // 模拟班级数据
  const classes = [
    { id: '1', name: '计科2101' },
    { id: '2', name: '计科2102' },
    { id: '3', name: '软工2101' },
    { id: '4', name: '软工2102' },
    { id: '5', name: '大数据2101' },
    { id: '6', name: '物联网2101' }
  ];

  // 模拟考试数据
  const exams: Exam[] = [
    {
      id: '1',
      title: '计算机网络期中考试',
      type: '期中考试',
      subject: '计算机网络',
      startTime: '2023-11-15 14:00',
      endTime: '2023-11-15 16:00',
      duration: 120,
      totalScore: 100,
      passingScore: 60,
      questions: 30,
      participants: 58,
      maxParticipants: 60,
      class: ['计科2101', '计科2102'],
      status: 'ended',
      createdAt: '2023-11-01',
      isRandomized: true,
      allowReview: true,
      description: '本次考试包括选择题、填空题和简答题三部分，考察计算机网络基础知识。'
    },
    {
      id: '2',
      title: '数据结构期末考试',
      type: '期末考试',
      subject: '数据结构',
      startTime: '2023-12-20 09:00',
      endTime: '2023-12-20 11:00',
      duration: 120,
      totalScore: 100,
      passingScore: 60,
      questions: 25,
      participants: 0,
      maxParticipants: 120,
      class: ['计科2101', '计科2102', '软工2101', '软工2102'],
      status: 'published',
      createdAt: '2023-11-10',
      isRandomized: true,
      allowReview: false,
      description: '本次考试主要考察链表、树、图、排序等数据结构的基本概念和算法实现。'
    },
    {
      id: '3',
      title: '操作系统原理阶段测试',
      type: '阶段测试',
      subject: '操作系统',
      startTime: '2023-11-10 10:00',
      endTime: '2023-11-10 11:30',
      duration: 90,
      totalScore: 50,
      passingScore: 30,
      questions: 20,
      participants: 60,
      maxParticipants: 60,
      class: ['软工2101', '软工2102'],
      status: 'graded',
      createdAt: '2023-10-25',
      isRandomized: false,
      allowReview: true,
      description: '本次测试覆盖进程管理和内存管理相关内容。'
    },
    {
      id: '4',
      title: '数据库原理课堂测验',
      type: '课堂测验',
      subject: '数据库原理',
      startTime: '2023-11-25 14:00',
      endTime: '2023-11-25 15:00',
      duration: 60,
      totalScore: 30,
      passingScore: 18,
      questions: 15,
      participants: 0,
      maxParticipants: 60,
      class: ['计科2101', '计科2102'],
      status: 'draft',
      createdAt: '2023-11-15',
      isRandomized: true,
      allowReview: true,
      description: '测试SQL语句和关系代数的基础知识。'
    },
    {
      id: '5',
      title: '算法设计与分析期中考试',
      type: '期中考试',
      subject: '算法设计与分析',
      startTime: '2023-11-18 09:00',
      endTime: '2023-11-18 11:00',
      duration: 120,
      totalScore: 100,
      passingScore: 60,
      questions: 20,
      participants: 55,
      maxParticipants: 60,
      class: ['软工2101', '软工2102'],
      status: 'in_progress',
      createdAt: '2023-11-05',
      isRandomized: true,
      allowReview: false,
      description: '考察分治法、动态规划、贪心算法等基础算法设计方法。'
    }
  ];

  // 获取考试状态标签
  const getStatusTag = (status: string) => {
    switch (status) {
      case 'draft':
        return <Tag color="default">草稿</Tag>;
      case 'published':
        return <Tag color="blue">已发布</Tag>;
      case 'in_progress':
        return <Tag color="processing">进行中</Tag>;
      case 'ended':
        return <Tag color="warning">已结束</Tag>;
      case 'graded':
        return <Tag color="success">已批改</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 根据状态筛选考试
  const getFilteredExams = () => {
    let filteredExams = [...exams];
    
    // 根据tab筛选
    if (activeTab === 'upcoming') {
      filteredExams = filteredExams.filter(
        exam => exam.status === 'draft' || exam.status === 'published'
      );
    } else if (activeTab === 'in_progress') {
      filteredExams = filteredExams.filter(exam => exam.status === 'in_progress');
    } else if (activeTab === 'ended') {
      filteredExams = filteredExams.filter(
        exam => exam.status === 'ended' || exam.status === 'graded'
      );
    }
    
    // 搜索筛选
    if (searchText) {
      const text = searchText.toLowerCase();
      filteredExams = filteredExams.filter(
        exam => 
          exam.title.toLowerCase().includes(text) || 
          exam.subject.toLowerCase().includes(text) ||
          exam.class.some(cls => cls.toLowerCase().includes(text))
      );
    }
    
    return filteredExams;
  };

  // 考试管理表格列定义
  const examColumns: ColumnsType<Exam> = [
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Exam) => (
        <a onClick={() => handleViewExam(record)}>{text}</a>
      ),
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      filters: [
        { text: '期中考试', value: '期中考试' },
        { text: '期末考试', value: '期末考试' },
        { text: '阶段测试', value: '阶段测试' },
        { text: '课堂测验', value: '课堂测验' },
      ],
      onFilter: (value: any, record: Exam) => record.type === value,
    },
    {
      title: '班级',
      dataIndex: 'class',
      key: 'class',
      render: (classes: string[]) => (
        <>
          {classes.map(cls => (
            <Tag key={cls}>{cls}</Tag>
          ))}
        </>
      ),
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      sorter: (a: Exam, b: Exam) => 
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: number) => `${duration}分钟`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
      filters: [
        { text: '草稿', value: 'draft' },
        { text: '已发布', value: 'published' },
        { text: '进行中', value: 'in_progress' },
        { text: '已结束', value: 'ended' },
        { text: '已批改', value: 'graded' },
      ],
      onFilter: (value: any, record: Exam) => record.status === value,
    },
    {
      title: '参与人数',
      key: 'participants',
      render: (text: any, record: Exam) => (
        <span>
          {record.participants} / {record.maxParticipants}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: Exam) => (
        <Space size="middle">
          {(record.status === 'draft' || record.status === 'published') && (
            <Tooltip title="编辑">
              <Button 
                type="text" 
                icon={<EditOutlined />} 
                onClick={() => handleEditExam(record)}
              />
            </Tooltip>
          )}
          
          {record.status === 'draft' && (
            <Tooltip title="发布">
              <Button 
                type="text" 
                icon={<SendOutlined />} 
                onClick={() => handlePublishExam(record.id)}
              />
            </Tooltip>
          )}
          
          {record.status === 'published' && (
            <Tooltip title="取消发布">
              <Button 
                type="text" 
                icon={<ClockCircleOutlined />}
                onClick={() => handleUnpublishExam(record.id)}
              />
            </Tooltip>
          )}
          
          {(record.status === 'ended' || record.status === 'in_progress') && (
            <Tooltip title="查看实时">
              <Button 
                type="text" 
                icon={<BarChartOutlined />} 
                onClick={() => handleMonitorExam(record.id)}
              />
            </Tooltip>
          )}
          
          {(record.status === 'ended' || record.status === 'graded') && (
            <Tooltip title="批改">
              <Button 
                type="text" 
                icon={<FileDoneOutlined />}
                onClick={() => handleGradeExam(record.id)}
              />
            </Tooltip>
          )}
          
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleViewExam(record)}
            />
          </Tooltip>
          
          {record.status === 'draft' && (
            <Tooltip title="删除">
              <Popconfirm
                title="确定删除此考试吗？"
                onConfirm={() => handleDeleteExam(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />}
                />
              </Popconfirm>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  // 计算统计数据
  const examStats = {
    total: exams.length,
    draft: exams.filter(exam => exam.status === 'draft').length,
    published: exams.filter(exam => exam.status === 'published').length,
    inProgress: exams.filter(exam => exam.status === 'in_progress').length,
    ended: exams.filter(exam => exam.status === 'ended').length,
    graded: exams.filter(exam => exam.status === 'graded').length,
    totalStudents: exams.reduce((sum, exam) => sum + exam.maxParticipants, 0),
    avgScore: 78.5, // 模拟数据
    passRate: 85.2, // 模拟数据
  };

  // 处理创建考试
  const handleCreateExam = () => {
    setCurrentExam(null);
    examForm.resetFields();
    examForm.setFieldsValue({
      type: '期末考试',
      totalScore: 100,
      passingScore: 60,
      isRandomized: true,
      allowReview: true,
    });
    setExamModalVisible(true);
  };

  // 处理编辑考试
  const handleEditExam = (exam: Exam) => {
    setCurrentExam(exam);
    examForm.setFieldsValue({
      ...exam,
      examTime: [
        dayjs(exam.startTime),
        dayjs(exam.endTime),
      ],
    });
    setExamModalVisible(true);
  };

  // 处理查看考试详情
  const handleViewExam = (exam: Exam) => {
    setCurrentExam(exam);
    setExamDetailVisible(true);
  };

  // 处理提交考试表单
  const handleSubmitExamForm = () => {
    examForm.validateFields().then(values => {
      console.log('Form values:', values);
      // 实际应用中这里会调用API保存数据
      message.success(`${currentExam ? '更新' : '创建'}考试成功！`);
      setExamModalVisible(false);
    });
  };

  // 处理删除考试
  const handleDeleteExam = (examId: string) => {
    console.log('Delete exam:', examId);
    // 实际应用中这里会调用API删除数据
    message.success('考试已删除');
  };

  // 处理发布考试
  const handlePublishExam = (examId: string) => {
    console.log('Publish exam:', examId);
    // 实际应用中这里会调用API发布考试
    message.success('考试已发布');
  };

  // 处理取消发布考试
  const handleUnpublishExam = (examId: string) => {
    console.log('Unpublish exam:', examId);
    // 实际应用中这里会调用API取消发布考试
    message.success('考试已取消发布');
  };

  // 处理监控考试
  const handleMonitorExam = (examId: string) => {
    console.log('Monitor exam:', examId);
    navigate(`/teacher/exam/monitor/${examId}`);
  };

  // 处理批改考试
  const handleGradeExam = (examId: string) => {
    console.log('Grade exam:', examId);
    navigate(`/teacher/exam/grade/${examId}`);
  };

  // 处理导入题目
  const handleImportQuestions = () => {
    setImportModalVisible(true);
  };

  // 提交导入表单
  const handleSubmitImportForm = () => {
    importForm.validateFields().then(values => {
      console.log('Import form values:', values);
      // 实际应用中这里会处理文件上传和解析
      message.success('题目导入成功');
      setImportModalVisible(false);
    });
  };

  // 处理上传前检查
  const beforeUpload = (file: RcFile) => {
    const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                    file.type === 'application/vnd.ms-excel';
    
    if (!isExcel) {
      message.error('只能上传Excel文件!');
    }
    
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('文件必须小于5MB!');
    }
    
    return false;
  };

  // 生成考试类型统计图表选项
  const examTypeChartOption = {
    title: {
      text: '考试类型分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: ['期中考试', '期末考试', '阶段测试', '课堂测验']
    },
    series: [
      {
        name: '考试类型',
        type: 'pie',
        radius: '60%',
        center: ['50%', '50%'],
        data: [
          { value: 2, name: '期中考试' },
          { value: 1, name: '期末考试' },
          { value: 1, name: '阶段测试' },
          { value: 1, name: '课堂测验' }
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

  // 生成考试状态统计图表选项
  const examStatusChartOption = {
    title: {
      text: '考试状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['草稿', '已发布', '进行中', '已结束', '已批改'],
      axisLabel: {
        interval: 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '考试数量',
        type: 'bar',
        data: [
          examStats.draft,
          examStats.published,
          examStats.inProgress,
          examStats.ended,
          examStats.graded
        ],
        itemStyle: {
          color: function(params: any) {
            const colors = ['#999999', '#1890ff', '#52c41a', '#faad14', '#52c41a'];
            return colors[params.dataIndex];
          }
        }
      }
    ]
  };

  return (
    <div className="exam-management">
      <Title level={2}>考试管理</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={4}>
          <Card>
            <Statistic
              title="考试总数"
              value={examStats.total}
              prefix={<FileDoneOutlined />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="未开始考试"
              value={examStats.published}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="进行中考试"
              value={examStats.inProgress}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="参与学生"
              value={examStats.totalStudents}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="平均分数"
              value={examStats.avgScore}
              precision={1}
              prefix={<BarChartOutlined />}
              suffix="分"
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="通过率"
              value={examStats.passRate}
              precision={1}
              prefix={<TeamOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title="考试类型分布">
            <ReactECharts option={examTypeChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="考试状态分布">
            <ReactECharts option={examStatusChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
      
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="即将开始" key="upcoming" />
            <TabPane tab="进行中" key="in_progress" />
            <TabPane tab="已结束" key="ended" />
            <TabPane tab="全部" key="all" />
          </Tabs>
          
          <Space>
            <Input
              placeholder="搜索考试"
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
            />
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={handleCreateExam}
            >
              创建考试
            </Button>
            <Button
              icon={<ImportOutlined />}
              onClick={handleImportQuestions}
            >
              导入题目
            </Button>
          </Space>
        </div>
        
        <Table
          columns={examColumns}
          dataSource={getFilteredExams()}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
      
      {/* 创建/编辑考试模态框 */}
      <Modal
        title={currentExam ? '编辑考试' : '创建考试'}
        open={examModalVisible}
        onCancel={() => setExamModalVisible(false)}
        onOk={handleSubmitExamForm}
        width={800}
        destroyOnClose
      >
        <Form
          form={examForm}
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item
                name="title"
                label="考试名称"
                rules={[{ required: true, message: '请输入考试名称' }]}
              >
                <Input placeholder="请输入考试名称" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="type"
                label="考试类型"
                rules={[{ required: true, message: '请选择考试类型' }]}
              >
                <Select placeholder="请选择考试类型">
                  <Option value="期中考试">期中考试</Option>
                  <Option value="期末考试">期末考试</Option>
                  <Option value="阶段测试">阶段测试</Option>
                  <Option value="课堂测验">课堂测验</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="subject"
                label="科目"
                rules={[{ required: true, message: '请输入科目' }]}
              >
                <Input placeholder="请输入科目" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="class"
                label="参与班级"
                rules={[{ required: true, message: '请选择参与班级' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="请选择参与班级"
                  style={{ width: '100%' }}
                >
                  {classes.map(cls => (
                    <Option key={cls.id} value={cls.name}>{cls.name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item
                name="examTime"
                label="考试时间"
                rules={[{ required: true, message: '请选择考试时间' }]}
              >
                <RangePicker 
                  showTime 
                  format="YYYY-MM-DD HH:mm"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="duration"
                label="考试时长(分钟)"
                rules={[{ required: true, message: '请输入考试时长' }]}
              >
                <Input type="number" placeholder="请输入考试时长" min={1} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="totalScore"
                label="总分"
                rules={[{ required: true, message: '请输入总分' }]}
              >
                <Input type="number" placeholder="请输入总分" min={1} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="passingScore"
                label="及格分数"
                rules={[{ required: true, message: '请输入及格分数' }]}
              >
                <Input type="number" placeholder="请输入及格分数" min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="questions"
                label="题目数量"
                rules={[{ required: true, message: '请输入题目数量' }]}
              >
                <Input type="number" placeholder="请输入题目数量" min={1} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="isRandomized"
                label="随机出题"
                valuePropName="checked"
              >
                <Select>
                  <Option value={true}>是</Option>
                  <Option value={false}>否</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="allowReview"
                label="允许考后复查"
                valuePropName="checked"
              >
                <Select>
                  <Option value={true}>是</Option>
                  <Option value={false}>否</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="description"
            label="考试说明"
          >
            <TextArea rows={4} placeholder="请输入考试说明" />
          </Form.Item>
        </Form>
      </Modal>
      
      {/* 考试详情模态框 */}
      <Modal
        title="考试详情"
        open={examDetailVisible}
        onCancel={() => setExamDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setExamDetailVisible(false)}>
            关闭
          </Button>,
          currentExam && (currentExam.status === 'ended' || currentExam.status === 'graded') && (
            <Button 
              key="grade" 
              type="primary"
              onClick={() => {
                setExamDetailVisible(false);
                if (currentExam) handleGradeExam(currentExam.id);
              }}
            >
              进入批改
            </Button>
          ),
          currentExam && currentExam.status === 'in_progress' && (
            <Button 
              key="monitor" 
              type="primary"
              onClick={() => {
                setExamDetailVisible(false);
                if (currentExam) handleMonitorExam(currentExam.id);
              }}
            >
              实时监控
            </Button>
          )
        ]}
        width={700}
      >
        {currentExam && (
          <div>
            <Divider orientation="left">基本信息</Divider>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong style={{ fontSize: 16 }}>{currentExam.title}</Text>
                    <Tag color="blue" style={{ marginLeft: 8 }}>{currentExam.type}</Tag>
                    {getStatusTag(currentExam.status)}
                  </div>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><Text strong>科目：</Text>{currentExam.subject}</p>
                      <p><Text strong>开始时间：</Text>{currentExam.startTime}</p>
                      <p><Text strong>结束时间：</Text>{currentExam.endTime}</p>
                      <p><Text strong>考试时长：</Text>{currentExam.duration}分钟</p>
                    </Col>
                    <Col span={12}>
                      <p><Text strong>总分：</Text>{currentExam.totalScore}分</p>
                      <p><Text strong>及格分数：</Text>{currentExam.passingScore}分</p>
                      <p><Text strong>题目数量：</Text>{currentExam.questions}题</p>
                      <p><Text strong>参与人数：</Text>{currentExam.participants} / {currentExam.maxParticipants}</p>
                    </Col>
                  </Row>
                  <Divider dashed />
                  <p><Text strong>参与班级：</Text>
                    {currentExam.class.map(cls => (
                      <Tag key={cls}>{cls}</Tag>
                    ))}
                  </p>
                  <p><Text strong>随机出题：</Text>{currentExam.isRandomized ? '是' : '否'}</p>
                  <p><Text strong>允许复查：</Text>{currentExam.allowReview ? '是' : '否'}</p>
                  <p><Text strong>考试说明：</Text>{currentExam.description || '无'}</p>
                </Card>
              </Col>
            </Row>
            
            {(currentExam.status === 'ended' || currentExam.status === 'graded') && (
              <>
                <Divider orientation="left">考试统计</Divider>
                <Row gutter={16}>
                  <Col span={8}>
                    <Card>
                      <Statistic title="平均分" value={76.5} suffix="分" />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card>
                      <Statistic title="最高分" value={98} suffix="分" />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card>
                      <Statistic title="通过率" value={82} suffix="%" />
                    </Card>
                  </Col>
                </Row>
              </>
            )}
          </div>
        )}
      </Modal>
      
      {/* 导入题目模态框 */}
      <Modal
        title="导入题目"
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        onOk={handleSubmitImportForm}
      >
        <Form
          form={importForm}
          layout="vertical"
        >
          <Form.Item
            name="examId"
            label="选择考试"
            rules={[{ required: true, message: '请选择考试' }]}
          >
            <Select placeholder="请选择考试">
              {exams
                .filter(exam => exam.status === 'draft')
                .map(exam => (
                  <Option key={exam.id} value={exam.id}>{exam.title}</Option>
                ))
              }
            </Select>
          </Form.Item>
          
          <Form.Item
            name="file"
            label="选择文件"
            rules={[{ required: true, message: '请选择Excel文件' }]}
          >
            <Upload
              beforeUpload={beforeUpload}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择Excel文件</Button>
            </Upload>
          </Form.Item>
          
          <Text type="secondary">
            请确保Excel文件格式正确，包含题目、选项、答案等信息。
            <a href="#">下载导入模板</a>
          </Text>
        </Form>
      </Modal>
    </div>
  );
};

export default TeacherExamManagement; 