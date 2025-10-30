import React, { useState, Key } from 'react';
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
  Upload,
  Row,
  Col,
  Statistic,
  Select,
  Tag,
  Tooltip,
  Progress,
  DatePicker,
  Badge
} from 'antd';
import {
  UploadOutlined,
  DownloadOutlined,
  SearchOutlined,
  PieChartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  ImportOutlined,
  ExportOutlined,
  FileExcelOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { RcFile, UploadProps } from 'antd/es/upload/interface';
import ReactECharts from 'echarts-for-react';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface MajorData {
  name: string;
  avgScore: number;
  moralAvg: number;
  intellectualAvg: number;
  physicalAvg: number;
  studentCount: number;
  completeRate: number;
}

interface ClassData {
  id: string;
  name: string;
  major: string;
  studentCount: number;
  reviewCompleteCount: number;
  completeRate: number;
  avgScore: number;
  moralAvg: number;
  intellectualAvg: number;
  physicalAvg: number;
  status: 'pending' | 'partial' | 'completed';
}

const AdminAssessment: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isImportModalVisible, setIsImportModalVisible] = useState<boolean>(false);
  const [selectedMajor, setSelectedMajor] = useState<string>('all');
  const [dateRange, setDateRange] = useState<any>(null);
  const [importForm] = Form.useForm();

  // 模拟专业数据
  const majorData: MajorData[] = [
    {
      name: '计算机科学与技术',
      avgScore: 28.5,
      moralAvg: 15.2,
      intellectualAvg: 7.8,
      physicalAvg: 5.5,
      studentCount: 120,
      completeRate: 95,
    },
    {
      name: '物联网工程',
      avgScore: 26.8,
      moralAvg: 12.5,
      intellectualAvg: 8.4,
      physicalAvg: 5.9,
      studentCount: 110,
      completeRate: 92,
    },
    {
      name: '大数据科学与技术',
      avgScore: 27.2,
      moralAvg: 14.8,
      intellectualAvg: 7.2,
      physicalAvg: 5.2,
      studentCount: 100,
      completeRate: 87,
    },
    {
      name: '软件工程',
      avgScore: 25.9,
      moralAvg: 13.1,
      intellectualAvg: 7.5,
      physicalAvg: 5.3,
      studentCount: 130,
      completeRate: 90,
    },
  ];

  // 模拟班级数据
  const classData: ClassData[] = [
    {
      id: '1',
      name: '计科2101',
      major: '计算机科学与技术',
      studentCount: 60,
      reviewCompleteCount: 60,
      completeRate: 100,
      avgScore: 29.5,
      moralAvg: 16.2,
      intellectualAvg: 8.1,
      physicalAvg: 5.2,
      status: 'completed',
    },
    {
      id: '2',
      name: '计科2102',
      major: '计算机科学与技术',
      studentCount: 62,
      reviewCompleteCount: 58,
      completeRate: 93.5,
      avgScore: 28.7,
      moralAvg: 15.5,
      intellectualAvg: 7.8,
      physicalAvg: 5.4,
      status: 'partial',
    },
    {
      id: '3',
      name: '软工2101',
      major: '软件工程',
      studentCount: 65,
      reviewCompleteCount: 65,
      completeRate: 100,
      avgScore: 27.8,
      moralAvg: 14.5,
      intellectualAvg: 7.9,
      physicalAvg: 5.4,
      status: 'completed',
    },
    {
      id: '4',
      name: '物联2101',
      major: '物联网工程',
      studentCount: 55,
      reviewCompleteCount: 52,
      completeRate: 94.5,
      avgScore: 26.9,
      moralAvg: 12.8,
      intellectualAvg: 8.2,
      physicalAvg: 5.9,
      status: 'partial',
    },
    {
      id: '5',
      name: '大数据2101',
      major: '大数据科学与技术',
      studentCount: 58,
      reviewCompleteCount: 50,
      completeRate: 86.2,
      avgScore: 28.1,
      moralAvg: 15.3,
      intellectualAvg: 7.6,
      physicalAvg: 5.2,
      status: 'partial',
    },
    {
      id: '6',
      name: '大数据2102',
      major: '大数据科学与技术',
      studentCount: 60,
      reviewCompleteCount: 55,
      completeRate: 91.7,
      avgScore: 25.9,
      moralAvg: 13.2,
      intellectualAvg: 7.4,
      physicalAvg: 5.3,
      status: 'partial',
    },
  ];

  // 获取筛选后的班级数据
  const getFilteredClasses = () => {
    if (selectedMajor === 'all') {
      return classData;
    }
    return classData.filter(item => item.major === selectedMajor);
  };

  // 计算综测统计数据
  const calculateStats = () => {
    const majorCount = majorData.length;
    const totalStudents = majorData.reduce((sum, major) => sum + major.studentCount, 0);
    const totalComplete = majorData.reduce((sum, major) => sum + major.studentCount * (major.completeRate / 100), 0);
    const overallCompleteRate = Math.round((totalComplete / totalStudents) * 100);
    
    const totalAvgScore = majorData.reduce((sum, major) => sum + major.avgScore * major.studentCount, 0) / totalStudents;
    const totalMoralAvg = majorData.reduce((sum, major) => sum + major.moralAvg * major.studentCount, 0) / totalStudents;
    const totalIntellectualAvg = majorData.reduce((sum, major) => sum + major.intellectualAvg * major.studentCount, 0) / totalStudents;
    const totalPhysicalAvg = majorData.reduce((sum, major) => sum + major.physicalAvg * major.studentCount, 0) / totalStudents;
    
    return {
      majorCount,
      totalStudents,
      overallCompleteRate,
      totalAvgScore: totalAvgScore.toFixed(1),
      totalMoralAvg: totalMoralAvg.toFixed(1),
      totalIntellectualAvg: totalIntellectualAvg.toFixed(1),
      totalPhysicalAvg: totalPhysicalAvg.toFixed(1),
    };
  };

  const stats = calculateStats();

  // 专业平均分分布图表选项
  const majorScoreOption = {
    title: {
      text: '各专业平均分分布',
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['德育分', '智育分', '体育分'],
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
      data: majorData.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      name: '分数'
    },
    series: [
      {
        name: '德育分',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: majorData.map(item => item.moralAvg)
      },
      {
        name: '智育分',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: majorData.map(item => item.intellectualAvg)
      },
      {
        name: '体育分',
        type: 'bar',
        stack: 'total',
        emphasis: {
          focus: 'series'
        },
        data: majorData.map(item => item.physicalAvg)
      }
    ]
  };

  // 完成率雷达图选项
  const completionRateOption = {
    title: {
      text: '各专业综测完成率',
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}%'
    },
    radar: {
      radius: '60%',
      center: ['50%', '60%'],  // 将雷达图中心位置下移，避免与标题重叠
      indicator: majorData.map(item => ({ name: item.name, max: 100 }))
    },
    series: [
      {
        name: '综测完成率',
        type: 'radar',
        data: [
          {
            value: majorData.map(item => item.completeRate),
            name: '完成率(%)'
          }
        ]
      }
    ]
  };

  // 专业平均总分图表选项
  const majorAvgScoreOption = {
    title: {
      text: '各专业平均总分',
      left: 'center',
      top: 10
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
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: majorData.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      name: '分数'
    },
    series: [
      {
        name: '平均总分',
        type: 'bar',
        barWidth: '40%',
        data: majorData.map(item => item.avgScore),
        itemStyle: {
          color: '#1890ff'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}'
        }
      }
    ]
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge status="success" text="已完成" />;
      case 'partial':
        return <Badge status="processing" text="部分完成" />;
      case 'pending':
        return <Badge status="warning" text="未开始" />;
      default:
        return <Badge status="default" text="未知" />;
    }
  };

  // 处理导入成绩
  const handleImport = () => {
    importForm.validateFields().then(values => {
      const { type } = values;
      // 实际应用中这里应该处理文件上传和数据导入
      message.success(`${type}成绩导入成功`);
      setIsImportModalVisible(false);
    });
  };

  // 处理文件上传前检查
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
    
    // 返回false阻止自动上传
    return false;
  };

  // 专业数据表格列
  const majorColumns = [
    {
      title: '专业',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '学生人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      sorter: (a: MajorData, b: MajorData) => a.studentCount - b.studentCount,
    },
    {
      title: '平均总分',
      dataIndex: 'avgScore',
      key: 'avgScore',
      sorter: (a: MajorData, b: MajorData) => a.avgScore - b.avgScore,
      render: (score: number) => <Text strong>{score}</Text>,
    },
    {
      title: '德育平均分',
      dataIndex: 'moralAvg',
      key: 'moralAvg',
      sorter: (a: MajorData, b: MajorData) => a.moralAvg - b.moralAvg,
    },
    {
      title: '智育平均分',
      dataIndex: 'intellectualAvg',
      key: 'intellectualAvg',
      sorter: (a: MajorData, b: MajorData) => a.intellectualAvg - b.intellectualAvg,
    },
    {
      title: '体育平均分',
      dataIndex: 'physicalAvg',
      key: 'physicalAvg',
      sorter: (a: MajorData, b: MajorData) => a.physicalAvg - b.physicalAvg,
    },
  ];

  // 班级数据表格列
  const classColumns = [
    {
      title: '班级',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '所属专业',
      dataIndex: 'major',
      key: 'major',
      filters: majorData.map(major => ({ text: major.name, value: major.name })),
      onFilter: (value: boolean | Key, record: ClassData) => record.major === value.toString(),
    },
    {
      title: '学生人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
    },
    {
      title: '综测完成数',
      dataIndex: 'reviewCompleteCount',
      key: 'reviewCompleteCount',
    },
    {
      title: '完成率',
      dataIndex: 'completeRate',
      key: 'completeRate',
      sorter: (a: ClassData, b: ClassData) => a.completeRate - b.completeRate,
      render: (rate: number) => (
        <div>
          <Progress percent={rate} size="small" />
          <span>{rate}%</span>
        </div>
      ),
    },
    {
      title: '审核状态',
      dataIndex: 'status',
      key: 'status',
      filters: [
        { text: '已完成', value: 'completed' },
        { text: '部分完成', value: 'partial' },
        { text: '未开始', value: 'pending' },
      ],
      onFilter: (value: boolean | Key, record: ClassData) => record.status === value.toString(),
      render: (status: string) => getStatusBadge(status),
    },
    {
      title: '平均总分',
      dataIndex: 'avgScore',
      key: 'avgScore',
      sorter: (a: ClassData, b: ClassData) => a.avgScore - b.avgScore,
      render: (score: number) => <Text strong>{score}</Text>,
    },
    {
      title: '德育平均分',
      dataIndex: 'moralAvg',
      key: 'moralAvg',
    },
    {
      title: '智育平均分',
      dataIndex: 'intellectualAvg',
      key: 'intellectualAvg',
    },
    {
      title: '体育平均分',
      dataIndex: 'physicalAvg',
      key: 'physicalAvg',
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: ClassData) => (
        <Space>
          <Button type="link" size="small">详情</Button>
          <Button type="link" size="small" icon={<ExportOutlined />}>
            导出
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>综测总审核</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="专业总数"
              value={stats.majorCount}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="学生总数"
              value={stats.totalStudents}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="全校平均分"
              value={stats.totalAvgScore}
              prefix={<PieChartOutlined />}
            />
            <Text type="secondary">
              德育:{stats.totalMoralAvg} | 智育:{stats.totalIntellectualAvg} | 体育:{stats.totalPhysicalAvg}
            </Text>
          </Card>
        </Col>
      </Row>
      
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Title level={4}>综测进度</Title>
          <Space>
            <Button 
              icon={<ImportOutlined />}
              onClick={() => setIsImportModalVisible(true)}
            >
              导入成绩
            </Button>
            <Button icon={<DownloadOutlined />}>
              导出报表
            </Button>
          </Space>
        </div>
        
        <Row gutter={16}>
          <Col span={12}>
            <ReactECharts option={majorScoreOption} style={{ height: '350px' }} />
          </Col>
          <Col span={12}>
            <ReactECharts option={majorAvgScoreOption} style={{ height: '350px' }} />
          </Col>
        </Row>
      </Card>
      
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="总览" key="overview" />
          <TabPane tab="班级详情" key="classes" />
        </Tabs>
        
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            {activeTab === 'classes' && (
              <>
                <span>专业:</span>
                <Select 
                  value={selectedMajor}
                  onChange={setSelectedMajor}
                  style={{ width: 150 }}
                >
                  <Option value="all">全部</Option>
                  {majorData.map(major => (
                    <Option key={major.name} value={major.name}>{major.name}</Option>
                  ))}
                </Select>
              </>
            )}
          </Space>
          
          <Space>
            <Input 
              placeholder={activeTab === 'overview' ? "搜索专业" : "搜索班级"}
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
            />
            {activeTab === 'classes' && (
              <RangePicker 
                placeholder={['开始日期', '结束日期']} 
                value={dateRange}
                onChange={setDateRange}
              />
            )}
          </Space>
        </div>
        
        {activeTab === 'overview' && (
          <Table 
            dataSource={majorData} 
            columns={majorColumns} 
            rowKey="name"
            pagination={false}
          />
        )}
        
        {activeTab === 'classes' && (
          <Table 
            dataSource={getFilteredClasses()} 
            columns={classColumns} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* 导入成绩模态框 */}
      <Modal
        title="导入成绩"
        open={isImportModalVisible}
        onOk={handleImport}
        onCancel={() => setIsImportModalVisible(false)}
      >
        <Form form={importForm} layout="vertical">
          <Form.Item
            name="type"
            label="成绩类型"
            rules={[{ required: true, message: '请选择成绩类型' }]}
          >
            <Select placeholder="选择导入的成绩类型">
              <Option value="academic">学术成绩</Option>
              <Option value="practice">实践成绩</Option>
              <Option value="volunteer">志愿成绩</Option>
              <Option value="all">全部成绩</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="file"
            label="选择文件"
            rules={[{ required: true, message: '请选择要导入的Excel文件' }]}
          >
            <Upload
              beforeUpload={beforeUpload}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择Excel文件</Button>
            </Upload>
          </Form.Item>
          
          <Typography.Paragraph type="secondary">
            <ul>
              <li>请确保Excel文件格式正确，包含学号、姓名、分数等必要字段</li>
              <li>支持.xlsx和.xls格式文件</li>
              <li>文件大小不能超过5MB</li>
              <li>
                <a href="#">
                  <FileExcelOutlined /> 下载导入模板
                </a>
              </li>
            </ul>
          </Typography.Paragraph>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminAssessment; 