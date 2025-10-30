import React, { useState } from 'react';
import { 
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  Typography,
  Space,
  Tabs,
  message,
  Tag,
  Tooltip,
  Row,
  Col,
  Statistic,
  Progress,
  Descriptions,
  Divider
} from 'antd';
import { 
  InboxOutlined, 
  PlusOutlined, 
  FileTextOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  ExclamationCircleOutlined,
  TrophyOutlined,
  BookOutlined,
  TeamOutlined,
  HeartOutlined
} from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Dragger } = Upload;

interface AssessmentItem {
  id: string;
  title: string;
  type: 'academic' | 'practice' | 'volunteer' | 'other';
  score: number;
  submissionDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'draft';
  evidence?: string[];
  level?: string;
  comments?: string;
  rejectReason?: string;
}

interface ScoreSummary {
  academicScore: number;
  practiceScore: number;
  volunteerScore: number;
  totalScore: number;
  rank?: number;
  totalStudents?: number;
}

const StudentAssessment: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('records');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [currentItem, setCurrentItem] = useState<AssessmentItem | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [form] = Form.useForm();

  // 模拟综测申报记录
  const assessmentRecords: AssessmentItem[] = [
    {
      id: '1',
      title: '全国大学生数学竞赛三等奖',
      type: 'academic',
      score: 5.0,
      submissionDate: '2023-07-10',
      status: 'approved',
      level: '国家级',
      evidence: ['certificate1.pdf'],
      comments: '已通过审核，加分5.0分。',
    },
    {
      id: '2',
      title: '校级编程马拉松比赛二等奖',
      type: 'academic',
      score: 3.0,
      submissionDate: '2023-07-15',
      status: 'approved',
      level: '校级',
      evidence: ['certificate2.jpg', 'award.pdf'],
      comments: '已通过审核，加分3.0分。',
    },
    {
      id: '3',
      title: '学院科技创新项目',
      type: 'practice',
      score: 4.0,
      submissionDate: '2023-07-20',
      status: 'pending',
      level: '院级',
      evidence: ['project_report.pdf'],
    },
    {
      id: '4',
      title: '校园志愿服务30小时',
      type: 'volunteer',
      score: 3.0,
      submissionDate: '2023-07-25',
      status: 'approved',
      evidence: ['volunteer_hours.pdf'],
      comments: '已通过审核，加分3.0分。',
    },
    {
      id: '5',
      title: '参加科技文化节演出',
      type: 'practice',
      score: 0,
      submissionDate: '2023-07-28',
      status: 'rejected',
      level: '校级',
      evidence: ['photo.jpg'],
      rejectReason: '证明材料不足，请提供活动通知和参与证明。',
    },
  ];

  // 模拟综测分数汇总
  const scoreSummary: ScoreSummary = {
    academicScore: 8.0,
    practiceScore: 0.0,
    volunteerScore: 3.0,
    totalScore: 11.0,
    rank: 15,
    totalStudents: 60,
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
        return <Tag color="processing">待审核</Tag>;
      case 'approved':
        return <Tag color="success">已通过</Tag>;
      case 'rejected':
        return <Tag color="error">已驳回</Tag>;
      case 'draft':
        return <Tag>草稿</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 处理查看详情
  const handleViewItem = (item: AssessmentItem) => {
    setCurrentItem(item);
    setIsViewModalVisible(true);
  };

  // 处理创建/编辑申报
  const handleCreateItem = () => {
    setCurrentItem(null);
    setFileList([]);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 处理删除申报
  const handleDeleteItem = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: '确定要删除该申报吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        // 实际应用中应调用API删除
        message.success('删除成功');
      },
    });
  };

  // 处理提交申报表单
  const handleSubmit = () => {
    form.validateFields().then(values => {
      // 实际应用中应调用API保存
      message.success('申报提交成功，请等待审核');
      setIsModalVisible(false);
      form.resetFields();
      setFileList([]);
    });
  };

  // 处理上传文件改变
  const handleUploadChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  // 上传文件前的校验
  const beforeUpload = (file: File) => {
    const isValidType = 
      file.type === 'application/pdf' || 
      file.type === 'image/jpeg' || 
      file.type === 'image/png';
    
    const isLt5M = file.size / 1024 / 1024 < 5;

    if (!isValidType) {
      message.error('只能上传PDF、JPG或PNG格式的文件!');
    }

    if (!isLt5M) {
      message.error('文件必须小于5MB!');
    }

    return false;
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

  // 申报记录表格列定义
  const columns = [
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
      sorter: (a: AssessmentItem, b: AssessmentItem) => a.score - b.score,
      render: (score: number, record: AssessmentItem) => {
        if (record.status === 'approved') {
          return <Text type="success">+{score}</Text>;
        } else if (record.status === 'rejected') {
          return <Text type="danger">0</Text>;
        } else {
          return <Text type="secondary">{score ? `+${score}` : '待定'}</Text>;
        }
      },
    },
    {
      title: '提交日期',
      dataIndex: 'submissionDate',
      key: 'submissionDate',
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
      render: (text: any, record: AssessmentItem) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleViewItem(record)} 
            />
          </Tooltip>
          
          {record.status === 'draft' && (
            <Tooltip title="删除">
              <Button 
                type="text" 
                danger 
                icon={<DeleteOutlined />} 
                onClick={() => handleDeleteItem(record.id)} 
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  // 申报类型选项
  const typeOptions = [
    { value: 'academic', label: '学术成果' },
    { value: 'practice', label: '实践活动' },
    { value: 'volunteer', label: '志愿服务' },
    { value: 'other', label: '其他' },
  ];

  // 级别选项
  const levelOptions = [
    { value: '国家级', label: '国家级' },
    { value: '省级', label: '省级' },
    { value: '市级', label: '市级' },
    { value: '校级', label: '校级' },
    { value: '院级', label: '院级' },
  ];

  return (
    <div>
      <Title level={2}>综合测评</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="综测总分"
              value={scoreSummary.totalScore}
              prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
            <Paragraph>
              排名：{scoreSummary.rank}/{scoreSummary.totalStudents}
            </Paragraph>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="学术分数"
              value={scoreSummary.academicScore}
              prefix={<BookOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
            <Progress percent={Math.min(100, (scoreSummary.academicScore / 20) * 100)} strokeColor="#1890ff" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="实践分数"
              value={scoreSummary.practiceScore}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
            <Progress percent={Math.min(100, (scoreSummary.practiceScore / 10) * 100)} strokeColor="#52c41a" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="志愿分数"
              value={scoreSummary.volunteerScore}
              prefix={<HeartOutlined style={{ color: '#eb2f96' }} />}
              valueStyle={{ color: '#eb2f96' }}
            />
            <Progress percent={Math.min(100, (scoreSummary.volunteerScore / 10) * 100)} strokeColor="#eb2f96" />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="申报记录" key="records" />
            <TabPane tab="评分细则" key="rules" />
          </Tabs>
          
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={handleCreateItem}
          >
            新增申报
          </Button>
        </div>
        
        {activeTab === 'records' && (
          <Table 
            dataSource={assessmentRecords} 
            columns={columns} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
        
        {activeTab === 'rules' && (
          <div>
            <Title level={4}>综合测评评分细则</Title>
            
            <Divider orientation="left">学术成果（最高20分）</Divider>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="国家级竞赛一等奖">10分</Descriptions.Item>
              <Descriptions.Item label="国家级竞赛二等奖">8分</Descriptions.Item>
              <Descriptions.Item label="国家级竞赛三等奖">5分</Descriptions.Item>
              <Descriptions.Item label="省级竞赛一等奖">7分</Descriptions.Item>
              <Descriptions.Item label="省级竞赛二等奖">5分</Descriptions.Item>
              <Descriptions.Item label="省级竞赛三等奖">3分</Descriptions.Item>
              <Descriptions.Item label="校级竞赛一等奖">5分</Descriptions.Item>
              <Descriptions.Item label="校级竞赛二等奖">3分</Descriptions.Item>
              <Descriptions.Item label="校级竞赛三等奖">2分</Descriptions.Item>
              <Descriptions.Item label="学术论文发表（核心期刊）">10分</Descriptions.Item>
              <Descriptions.Item label="学术论文发表（普通期刊）">5分</Descriptions.Item>
              <Descriptions.Item label="专利授权">8分</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">实践活动（最高10分）</Divider>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="国家级实践活动">5分</Descriptions.Item>
              <Descriptions.Item label="省级实践活动">4分</Descriptions.Item>
              <Descriptions.Item label="校级实践活动">3分</Descriptions.Item>
              <Descriptions.Item label="院级实践活动">2分</Descriptions.Item>
              <Descriptions.Item label="担任学生干部">1-3分</Descriptions.Item>
              <Descriptions.Item label="文艺、体育活动获奖">1-5分</Descriptions.Item>
              <Descriptions.Item label="社会实践活动">1-4分</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">志愿服务（最高10分）</Divider>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="志愿时长超过50小时">10分</Descriptions.Item>
              <Descriptions.Item label="志愿时长40-50小时">8分</Descriptions.Item>
              <Descriptions.Item label="志愿时长30-40小时">6分</Descriptions.Item>
              <Descriptions.Item label="志愿时长20-30小时">4分</Descriptions.Item>
              <Descriptions.Item label="志愿时长10-20小时">2分</Descriptions.Item>
              <Descriptions.Item label="志愿时长低于10小时">0分</Descriptions.Item>
            </Descriptions>

            <Paragraph style={{ marginTop: 16 }}>
              <Text type="secondary">
                注意：同一项目不可重复申报，如有疑问请咨询辅导员。所有申报需提供有效证明材料。
              </Text>
            </Paragraph>
          </div>
        )}
      </Card>

      {/* 新增/编辑申报模态框 */}
      <Modal
        title={currentItem ? '编辑申报' : '新增申报'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        maskClosable={false}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={currentItem || { type: 'academic' }}
        >
          <Form.Item
            name="title"
            label="申报项目"
            rules={[{ required: true, message: '请输入申报项目名称' }]}
          >
            <Input placeholder="请输入申报项目名称" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="申报类别"
                rules={[{ required: true, message: '请选择申报类别' }]}
              >
                <Select options={typeOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="level"
                label="级别"
              >
                <Select options={levelOptions} placeholder="请选择级别" allowClear />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="description"
            label="详细说明"
            rules={[{ required: true, message: '请输入详细说明' }]}
          >
            <TextArea rows={4} placeholder="请详细描述您的申报内容，包括时间、地点、参与情况等" />
          </Form.Item>
          
          <Form.Item
            name="evidence"
            label="证明材料"
            rules={[{ required: true, message: '请上传证明材料' }]}
          >
            <Dragger 
              multiple 
              beforeUpload={beforeUpload}
              onChange={handleUploadChange}
              fileList={fileList}
              accept=".pdf,.jpg,.jpeg,.png"
              showUploadList={{ showPreviewIcon: true, showRemoveIcon: true }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持PDF、JPG、PNG格式，单个文件大小不超过5MB
              </p>
            </Dragger>
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情查看模态框 */}
      {currentItem && (
        <Modal
          title="申报详情"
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
            <Descriptions.Item label="申报项目" span={2}>{currentItem.title}</Descriptions.Item>
            <Descriptions.Item label="类别">{getTypeTag(currentItem.type)}</Descriptions.Item>
            <Descriptions.Item label="级别">{currentItem.level || '-'}</Descriptions.Item>
            <Descriptions.Item label="加分">{currentItem.score}</Descriptions.Item>
            <Descriptions.Item label="状态">{getStatusTag(currentItem.status)}</Descriptions.Item>
            <Descriptions.Item label="提交日期">{currentItem.submissionDate}</Descriptions.Item>
            <Descriptions.Item label="证明材料">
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
    </div>
  );
};

export default StudentAssessment; 