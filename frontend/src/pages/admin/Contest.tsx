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
  Form, 
  Input,
  DatePicker,
  Select,
  Row,
  Col,
  Statistic,
  Tooltip,
  Descriptions,
  message,
  Upload,
  Popconfirm,
  Switch
} from 'antd';
import { 
  TrophyOutlined, 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  LinkOutlined,
  UploadOutlined,
  DownloadOutlined,
  TeamOutlined,
  FileTextOutlined,
  EyeOutlined,
  SettingOutlined,
  GlobalOutlined
} from '@ant-design/icons';
import type { RcFile } from 'antd/es/upload/interface';
import type { RangePickerProps } from 'antd/es/date-picker';
import dayjs from 'dayjs';
import type { Key } from 'antd/es/table/interface';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;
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
  isEnabled: boolean;
  status: 'upcoming' | 'registration' | 'closed' | 'in_progress' | 'completed';
  createTime: string;
}

interface ContestType {
  id: string;
  name: string;
  count: number;
}

const AdminContest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('manage');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState<boolean>(false);
  const [isTypeModalVisible, setIsTypeModalVisible] = useState<boolean>(false);
  const [currentContest, setCurrentContest] = useState<Contest | null>(null);
  const [form] = Form.useForm();
  const [typeForm] = Form.useForm();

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
      isEnabled: true,
      status: 'registration',
      createTime: '2023-07-15',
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
      isEnabled: true,
      status: 'registration',
      createTime: '2023-07-10',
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
      isEnabled: true,
      status: 'registration',
      createTime: '2023-07-18',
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
      isEnabled: true,
      status: 'registration',
      createTime: '2023-07-20',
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
      isEnabled: false,
      status: 'closed',
      createTime: '2023-06-20',
    },
  ];

  // 模拟竞赛类型数据
  const contestTypes: ContestType[] = [
    { id: '1', name: '算法编程', count: 2 },
    { id: '2', name: '数学建模', count: 1 },
    { id: '3', name: '电子设计', count: 1 },
    { id: '4', name: '创新创业', count: 1 },
    { id: '5', name: '机器人', count: 0 },
    { id: '6', name: '人工智能', count: 0 },
  ];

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
    setIsDetailModalVisible(true);
  };

  // 处理编辑竞赛
  const handleEditContest = (contest: Contest) => {
    setCurrentContest(contest);
    form.setFieldsValue({
      title: contest.title,
      type: contest.type,
      level: contest.level,
      registrationRange: [dayjs(contest.registrationStart), dayjs(contest.registrationEnd)],
      contestDate: dayjs(contest.contestDate),
      link: contest.link,
      description: contest.description,
      maxParticipants: contest.maxParticipants,
      requirements: contest.requirements.join('\n'),
      isEnabled: contest.isEnabled,
    });
    setIsModalVisible(true);
  };

  // 处理创建竞赛
  const handleCreateContest = () => {
    setCurrentContest(null);
    form.resetFields();
    form.setFieldsValue({ isEnabled: true });
    setIsModalVisible(true);
  };

  // 处理提交竞赛表单
  const handleSubmitContest = () => {
    form.validateFields().then(values => {
      const { 
        title, 
        type, 
        level, 
        registrationRange, 
        contestDate, 
        link, 
        description, 
        maxParticipants, 
        requirements, 
        isEnabled 
      } = values;

      const contest = {
        id: currentContest?.id || `new-${Date.now()}`,
        title,
        type,
        level,
        registrationStart: registrationRange[0].format('YYYY-MM-DD'),
        registrationEnd: registrationRange[1].format('YYYY-MM-DD'),
        contestDate: contestDate.format('YYYY-MM-DD'),
        link,
        description,
        participants: currentContest?.participants || 0,
        maxParticipants,
        requirements: requirements.split('\n').filter((r: string) => r.trim() !== ''),
        isEnabled,
        status: currentContest?.status || 'upcoming',
        createTime: currentContest?.createTime || new Date().toISOString().split('T')[0],
      };

      // 实际应用中应该调用API保存竞赛
      if (currentContest) {
        message.success('竞赛更新成功');
      } else {
        message.success('竞赛创建成功');
      }
      
      setIsModalVisible(false);
    });
  };

  // 处理删除竞赛
  const handleDeleteContest = (id: string) => {
    // 实际应用中应该调用API删除竞赛
    message.success('竞赛删除成功');
  };

  // 处理启用/禁用竞赛
  const handleToggleEnabled = (id: string, enabled: boolean) => {
    // 实际应用中应该调用API启用/禁用竞赛
    message.success(`竞赛${enabled ? '启用' : '禁用'}成功`);
  };

  // 处理导出参与者名单
  const handleExportParticipants = (id: string) => {
    // 实际应用中应该调用API导出名单
    message.success('参与者名单导出成功');
  };

  // 处理创建竞赛类型
  const handleCreateType = () => {
    typeForm.resetFields();
    setIsTypeModalVisible(true);
  };

  // 处理提交竞赛类型表单
  const handleSubmitType = () => {
    typeForm.validateFields().then(values => {
      // 实际应用中应该调用API保存竞赛类型
      message.success('竞赛类型创建成功');
      setIsTypeModalVisible(false);
    });
  };

  // 处理删除竞赛类型
  const handleDeleteType = (id: string) => {
    // 实际应用中应该调用API删除竞赛类型
    message.success('竞赛类型删除成功');
  };

  // 日期选择限制
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    return current && current < dayjs().startOf('day');
  };

  // 上传前检查文件
  const beforeUpload = (file: RcFile) => {
    const isImageOrPdf = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'application/pdf';
    if (!isImageOrPdf) {
      message.error('只能上传JPG/PNG图片或PDF文件!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('文件大小不能超过2MB!');
    }
    return false;
  };

  // 竞赛表格列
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
      onFilter: (value: boolean | Key, record: Contest) => record.type === (typeof value === 'string' ? value : value.toString()),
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
      onFilter: (value: boolean | Key, record: Contest) => record.level === (typeof value === 'string' ? value : value.toString()),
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
      sorter: (a: Contest, b: Contest) => new Date(a.contestDate).getTime() - new Date(b.contestDate).getTime(),
    },
    {
      title: '报名情况',
      key: 'participants',
      render: (text: any, record: Contest) => (
        <span>
          {record.participants}
          {record.maxParticipants && ` / ${record.maxParticipants}`}
        </span>
      ),
    },
    {
      title: '状态',
      key: 'status',
      render: (text: any, record: Contest) => (
        <Space>
          {getStatusTag(record.status)}
          {!record.isEnabled && <Tag color="error">已禁用</Tag>}
        </Space>
      ),
      filters: [
        { text: '即将开始', value: 'upcoming' },
        { text: '报名中', value: 'registration' },
        { text: '报名结束', value: 'closed' },
        { text: '进行中', value: 'in_progress' },
        { text: '已结束', value: 'completed' },
      ],
      onFilter: (value: boolean | Key, record: Contest) => record.status === (typeof value === 'string' ? value : value.toString()),
    },
    {
      title: '启用状态',
      key: 'enabled',
      render: (text: any, record: Contest) => (
        <Switch
          checked={record.isEnabled}
          onChange={(checked) => handleToggleEnabled(record.id, checked)}
        />
      ),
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
          <Tooltip title="编辑">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => handleEditContest(record)} 
            />
          </Tooltip>
          <Tooltip title="导出名单">
            <Button 
              type="text" 
              icon={<DownloadOutlined />} 
              onClick={() => handleExportParticipants(record.id)} 
              disabled={record.participants === 0}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Popconfirm
              title="确定要删除此竞赛吗？"
              onConfirm={() => handleDeleteContest(record.id)}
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
        </Space>
      ),
    },
  ];

  // 竞赛类型表格列
  const typeColumns = [
    {
      title: '类型名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '竞赛数量',
      dataIndex: 'count',
      key: 'count',
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: ContestType) => (
        <Space>
          <Button 
            type="link" 
            size="small"
            disabled={record.count > 0}
            onClick={() => handleDeleteType(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 统计竞赛数据
  const contestStats = {
    total: contests.length,
    active: contests.filter(c => c.isEnabled).length,
    registration: contests.filter(c => c.status === 'registration' && c.isEnabled).length,
    participants: contests.reduce((sum, c) => sum + c.participants, 0),
  };

  return (
    <div>
      <Title level={2}>知识竞赛管理</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="竞赛总数"
              value={contestStats.total}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活跃竞赛"
              value={contestStats.active}
              prefix={<GlobalOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="报名中竞赛"
              value={contestStats.registration}
              prefix={<FileTextOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总参与人次"
              value={contestStats.participants}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>
      
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="竞赛管理" key="manage" />
            <TabPane tab="类型管理" key="types" />
          </Tabs>
          
          <Space>
            {activeTab === 'manage' && (
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={handleCreateContest}
              >
                添加竞赛
              </Button>
            )}
            {activeTab === 'types' && (
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={handleCreateType}
              >
                添加类型
              </Button>
            )}
          </Space>
        </div>
        
        {activeTab === 'manage' && (
          <Table 
            dataSource={contests} 
            columns={contestColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'types' && (
          <Table 
            dataSource={contestTypes} 
            columns={typeColumns} 
            rowKey="id"
            pagination={false}
          />
        )}
      </Card>

      {/* 竞赛表单模态框 */}
      <Modal
        title={currentContest ? '编辑竞赛' : '添加竞赛'}
        open={isModalVisible}
        onOk={handleSubmitContest}
        onCancel={() => setIsModalVisible(false)}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="title"
            label="竞赛名称"
            rules={[{ required: true, message: '请输入竞赛名称' }]}
          >
            <Input placeholder="请输入竞赛名称" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="竞赛类型"
                rules={[{ required: true, message: '请选择竞赛类型' }]}
              >
                <Select placeholder="请选择竞赛类型">
                  {contestTypes.map(type => (
                    <Option key={type.id} value={type.name}>{type.name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="level"
                label="竞赛级别"
                rules={[{ required: true, message: '请选择竞赛级别' }]}
              >
                <Select placeholder="请选择竞赛级别">
                  <Option value="national">国家级</Option>
                  <Option value="provincial">省级</Option>
                  <Option value="school">校级</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="registrationRange"
                label="报名时间"
                rules={[{ required: true, message: '请选择报名时间' }]}
              >
                <RangePicker style={{ width: '100%' }} disabledDate={disabledDate} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="contestDate"
                label="比赛日期"
                rules={[{ required: true, message: '请选择比赛日期' }]}
              >
                <DatePicker style={{ width: '100%' }} disabledDate={disabledDate} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="link"
            label="竞赛链接"
            rules={[{ required: true, message: '请输入竞赛链接' }]}
          >
            <Input placeholder="请输入竞赛链接" />
          </Form.Item>
          
          <Form.Item
            name="maxParticipants"
            label="最大参与人数"
          >
            <Input type="number" placeholder="请输入最大参与人数（可选）" />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="竞赛描述"
            rules={[{ required: true, message: '请输入竞赛描述' }]}
          >
            <TextArea rows={4} placeholder="请输入竞赛描述" />
          </Form.Item>
          
          <Form.Item
            name="requirements"
            label="参赛要求（每行一条）"
            rules={[{ required: true, message: '请输入参赛要求' }]}
          >
            <TextArea rows={4} placeholder="请输入参赛要求，每行一条" />
          </Form.Item>
          
          <Form.Item
            name="attachment"
            label="附件（可选）"
          >
            <Upload
              beforeUpload={beforeUpload}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>上传附件</Button>
            </Upload>
          </Form.Item>
          
          <Form.Item
            name="isEnabled"
            valuePropName="checked"
            label="启用状态"
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 竞赛详情模态框 */}
      {currentContest && (
        <Modal
          title="竞赛详情"
          open={isDetailModalVisible}
          onCancel={() => setIsDetailModalVisible(false)}
          footer={[
            <Button key="edit" type="primary" onClick={() => {
              setIsDetailModalVisible(false);
              handleEditContest(currentContest);
            }}>
              编辑
            </Button>,
            <Button key="back" onClick={() => setIsDetailModalVisible(false)}>
              关闭
            </Button>,
          ]}
          width={700}
        >
          <div style={{ marginBottom: 20 }}>
            <Title level={3}>{currentContest.title}</Title>
            <Space>
              {getLevelTag(currentContest.level)}
              <Tag>{currentContest.type}</Tag>
              {getStatusTag(currentContest.status)}
              {!currentContest.isEnabled && <Tag color="error">已禁用</Tag>}
            </Space>
          </div>
          
          <Descriptions bordered column={2}>
            <Descriptions.Item label="报名时间" span={2}>
              {currentContest.registrationStart} 至 {currentContest.registrationEnd}
            </Descriptions.Item>
            <Descriptions.Item label="比赛日期">{currentContest.contestDate}</Descriptions.Item>
            <Descriptions.Item label="报名情况">
              {currentContest.participants}
              {currentContest.maxParticipants && ` / ${currentContest.maxParticipants}`}
            </Descriptions.Item>
            <Descriptions.Item label="竞赛链接" span={2}>
              <a href={currentContest.link} target="_blank" rel="noopener noreferrer">
                <LinkOutlined /> {currentContest.link}
              </a>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{currentContest.createTime}</Descriptions.Item>
            <Descriptions.Item label="启用状态">
              {currentContest.isEnabled ? (
                <Tag color="success">启用</Tag>
              ) : (
                <Tag color="error">禁用</Tag>
              )}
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

      {/* 竞赛类型模态框 */}
      <Modal
        title="添加竞赛类型"
        open={isTypeModalVisible}
        onOk={handleSubmitType}
        onCancel={() => setIsTypeModalVisible(false)}
      >
        <Form
          form={typeForm}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="类型名称"
            rules={[{ required: true, message: '请输入类型名称' }]}
          >
            <Input placeholder="请输入类型名称" />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="类型描述"
          >
            <TextArea rows={4} placeholder="请输入类型描述（可选）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminContest; 