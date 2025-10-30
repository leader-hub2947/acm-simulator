import React, { useState } from 'react';
import {
  Typography,
  Card,
  Row,
  Col,
  Tabs,
  Table,
  Select,
  DatePicker,
  Statistic,
  Progress,
  Space,
  Button,
  Tag,
  Divider,
  Badge,
  Tooltip,
  Alert
} from 'antd';
import {
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  TeamOutlined,
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SolutionOutlined,
  HeartOutlined,
  TrophyOutlined,
  DownloadOutlined,
  UserOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import '../../assets/css/statistics.css';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 学院/专业数据接口
interface DepartmentData {
  id: string;
  name: string;
  studentCount: number;
  problemSolvedCount: number;
  averageSolvedCount: number;
  examAverageScore: number;
  volunteerHours: number;
  assessmentAverageScore: number;
}

// 班级数据接口
interface ClassData {
  id: string;
  name: string;
  department: string;
  studentCount: number;
  problemSolvedCount: number;
  averageSolvedCount: number;
  examAverageScore: number;
  volunteerHours: number;
  assessmentAverageScore: {
    moral: number;
    intellectual: number;
    physical: number;
    total: number;
  };
}

// 练习统计接口
interface PracticeStatData {
  date: string;
  submissionCount: number;
  acceptedCount: number;
  acceptedRate: number;
  userCount: number;
}

// 考试统计接口
interface ExamStatData {
  id: string;
  title: string;
  date: string;
  participantCount: number;
  averageScore: number;
  maxScore: number;
  minScore: number;
  passingRate: number;
}

// 模拟学院/专业数据
const departmentData: DepartmentData[] = [
  {
    id: '1',
    name: '计算机科学与技术',
    studentCount: 320,
    problemSolvedCount: 15600,
    averageSolvedCount: 48.8,
    examAverageScore: 86.5,
    volunteerHours: 1280,
    assessmentAverageScore: 88.2
  },
  {
    id: '2',
    name: '软件工程',
    studentCount: 280,
    problemSolvedCount: 12500,
    averageSolvedCount: 44.6,
    examAverageScore: 84.3,
    volunteerHours: 1050,
    assessmentAverageScore: 86.5
  },
  {
    id: '3',
    name: '物联网工程',
    studentCount: 240,
    problemSolvedCount: 10200,
    averageSolvedCount: 42.5,
    examAverageScore: 82.8,
    volunteerHours: 960,
    assessmentAverageScore: 85.3
  },
  {
    id: '4',
    name: '大数据科学与技术',
    studentCount: 260,
    problemSolvedCount: 11500,
    averageSolvedCount: 44.2,
    examAverageScore: 85.1,
    volunteerHours: 980,
    assessmentAverageScore: 87.4
  }
];

// 模拟班级数据
const classData: ClassData[] = [
  {
    id: '1',
    name: '计算机2001班',
    department: '计算机科学与技术',
    studentCount: 40,
    problemSolvedCount: 2100,
    averageSolvedCount: 52.5,
    examAverageScore: 88.3,
    volunteerHours: 160,
    assessmentAverageScore: {
      moral: 88,
      intellectual: 90,
      physical: 86,
      total: 88.2
    }
  },
  {
    id: '2',
    name: '计算机2002班',
    department: '计算机科学与技术',
    studentCount: 38,
    problemSolvedCount: 1950,
    averageSolvedCount: 51.3,
    examAverageScore: 87.5,
    volunteerHours: 155,
    assessmentAverageScore: {
      moral: 87,
      intellectual: 89,
      physical: 85,
      total: 87.4
    }
  },
  {
    id: '3',
    name: '软件2001班',
    department: '软件工程',
    studentCount: 42,
    problemSolvedCount: 1850,
    averageSolvedCount: 44.0,
    examAverageScore: 84.8,
    volunteerHours: 168,
    assessmentAverageScore: {
      moral: 86,
      intellectual: 88,
      physical: 84,
      total: 86.5
    }
  },
  {
    id: '4',
    name: '软件2002班',
    department: '软件工程',
    studentCount: 40,
    problemSolvedCount: 1750,
    averageSolvedCount: 43.8,
    examAverageScore: 83.9,
    volunteerHours: 152,
    assessmentAverageScore: {
      moral: 85,
      intellectual: 87,
      physical: 83,
      total: 85.3
    }
  },
  {
    id: '5',
    name: '物联网2001班',
    department: '物联网工程',
    studentCount: 36,
    problemSolvedCount: 1520,
    averageSolvedCount: 42.2,
    examAverageScore: 82.5,
    volunteerHours: 140,
    assessmentAverageScore: {
      moral: 84,
      intellectual: 86,
      physical: 82,
      total: 84.2
    }
  }
];

// 模拟练习统计数据
const practiceStatData: PracticeStatData[] = [
  { date: '2023-01', submissionCount: 3250, acceptedCount: 2150, acceptedRate: 66.2, userCount: 850 },
  { date: '2023-02', submissionCount: 3420, acceptedCount: 2280, acceptedRate: 66.7, userCount: 865 },
  { date: '2023-03', submissionCount: 3850, acceptedCount: 2560, acceptedRate: 66.5, userCount: 880 },
  { date: '2023-04', submissionCount: 4120, acceptedCount: 2780, acceptedRate: 67.5, userCount: 910 },
  { date: '2023-05', submissionCount: 4350, acceptedCount: 2980, acceptedRate: 68.5, userCount: 930 },
  { date: '2023-06', submissionCount: 3980, acceptedCount: 2750, acceptedRate: 69.1, userCount: 940 },
  { date: '2023-07', submissionCount: 3650, acceptedCount: 2520, acceptedRate: 69.0, userCount: 880 },
  { date: '2023-08', submissionCount: 3850, acceptedCount: 2680, acceptedRate: 69.6, userCount: 920 },
  { date: '2023-09', submissionCount: 4520, acceptedCount: 3180, acceptedRate: 70.4, userCount: 950 },
  { date: '2023-10', submissionCount: 4780, acceptedCount: 3420, acceptedRate: 71.5, userCount: 980 }
];

// 模拟考试统计数据
const examStatData: ExamStatData[] = [
  {
    id: '1',
    title: 'C语言程序设计期中考试',
    date: '2023-04-15',
    participantCount: 280,
    averageScore: 82.5,
    maxScore: 98,
    minScore: 45,
    passingRate: 92.5
  },
  {
    id: '2',
    title: '数据结构期末考试',
    date: '2023-06-30',
    participantCount: 265,
    averageScore: 78.3,
    maxScore: 97,
    minScore: 42,
    passingRate: 88.7
  },
  {
    id: '3',
    title: '计算机组成原理期中考试',
    date: '2023-05-10',
    participantCount: 240,
    averageScore: 76.8,
    maxScore: 96,
    minScore: 40,
    passingRate: 85.4
  },
  {
    id: '4',
    title: '操作系统原理期末考试',
    date: '2023-07-05',
    participantCount: 225,
    averageScore: 74.2,
    maxScore: 95,
    minScore: 38,
    passingRate: 82.2
  }
];

// 综合统计数据
const summaryData = {
  totalStudents: 1100,
  activeStudents: 920,
  activeRate: 83.6,
  totalProblems: 850,
  totalSubmissions: 45200,
  acceptedSubmissions: 31800,
  totalExams: 45,
  totalVolunteerHours: 4270,
  averageAssessmentScore: 86.8,
  departmentCount: 4,
  classCount: 22
};

const AdminStatistics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState<any>([null, null]);
  
  // 专业统计表格列定义
  const departmentColumns = [
    {
      title: '专业名称',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: DepartmentData, b: DepartmentData) => a.name.localeCompare(b.name)
    },
    {
      title: '学生人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      sorter: (a: DepartmentData, b: DepartmentData) => a.studentCount - b.studentCount
    },
    {
      title: '题目总解题数',
      dataIndex: 'problemSolvedCount',
      key: 'problemSolvedCount',
      sorter: (a: DepartmentData, b: DepartmentData) => a.problemSolvedCount - b.problemSolvedCount
    },
    {
      title: '人均解题数',
      dataIndex: 'averageSolvedCount',
      key: 'averageSolvedCount',
      sorter: (a: DepartmentData, b: DepartmentData) => a.averageSolvedCount - b.averageSolvedCount,
      render: (text: number) => text.toFixed(1)
    },
    {
      title: '考试平均分',
      dataIndex: 'examAverageScore',
      key: 'examAverageScore',
      sorter: (a: DepartmentData, b: DepartmentData) => a.examAverageScore - b.examAverageScore,
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}分`}
          strokeColor={
            score >= 85 ? '#52c41a' :
            score >= 75 ? '#1890ff' :
            score >= 60 ? '#faad14' : '#f5222d'
          }
        />
      )
    },
    {
      title: '志愿时长',
      dataIndex: 'volunteerHours',
      key: 'volunteerHours',
      sorter: (a: DepartmentData, b: DepartmentData) => a.volunteerHours - b.volunteerHours,
    },
    {
      title: '综测平均分',
      dataIndex: 'assessmentAverageScore',
      key: 'assessmentAverageScore',
      sorter: (a: DepartmentData, b: DepartmentData) => a.assessmentAverageScore - b.assessmentAverageScore,
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}分`}
          strokeColor={
            score >= 85 ? '#52c41a' :
            score >= 75 ? '#1890ff' :
            score >= 60 ? '#faad14' : '#f5222d'
          }
        />
      )
    }
  ];
  
  // 班级统计表格列定义
  const classColumns = [
    {
      title: '班级',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: ClassData, b: ClassData) => a.name.localeCompare(b.name)
    },
    {
      title: '所属专业',
      dataIndex: 'department',
      key: 'department',
      filters: Array.from(new Set(classData.map(item => item.department))).map(dept => ({
        text: dept,
        value: dept,
      })),
      onFilter: (value: any, record: ClassData) => record.department === value,
      render: (text: string) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      sorter: (a: ClassData, b: ClassData) => a.studentCount - b.studentCount
    },
    {
      title: '解题总数',
      dataIndex: 'problemSolvedCount',
      key: 'problemSolvedCount',
      sorter: (a: ClassData, b: ClassData) => a.problemSolvedCount - b.problemSolvedCount
    },
    {
      title: '人均解题',
      dataIndex: 'averageSolvedCount',
      key: 'averageSolvedCount',
      sorter: (a: ClassData, b: ClassData) => a.averageSolvedCount - b.averageSolvedCount,
      render: (text: number) => text.toFixed(1)
    },
    {
      title: '考试均分',
      dataIndex: 'examAverageScore',
      key: 'examAverageScore',
      sorter: (a: ClassData, b: ClassData) => a.examAverageScore - b.examAverageScore,
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}分`}
          strokeColor={
            score >= 85 ? '#52c41a' :
            score >= 75 ? '#1890ff' :
            score >= 60 ? '#faad14' : '#f5222d'
          }
        />
      )
    },
    {
      title: '综测总分',
      dataIndex: ['assessmentAverageScore', 'total'],
      key: 'assessmentTotal',
      sorter: (a: ClassData, b: ClassData) => a.assessmentAverageScore.total - b.assessmentAverageScore.total,
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}分`}
          strokeColor={
            score >= 85 ? '#52c41a' :
            score >= 75 ? '#1890ff' :
            score >= 60 ? '#faad14' : '#f5222d'
          }
        />
      )
    }
  ];
  
  // 练习统计表格列定义
  const practiceColumns = [
    {
      title: '月份',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '提交次数',
      dataIndex: 'submissionCount',
      key: 'submissionCount',
      sorter: (a: PracticeStatData, b: PracticeStatData) => a.submissionCount - b.submissionCount,
    },
    {
      title: '通过次数',
      dataIndex: 'acceptedCount',
      key: 'acceptedCount',
      sorter: (a: PracticeStatData, b: PracticeStatData) => a.acceptedCount - b.acceptedCount,
    },
    {
      title: '通过率',
      dataIndex: 'acceptedRate',
      key: 'acceptedRate',
      sorter: (a: PracticeStatData, b: PracticeStatData) => a.acceptedRate - b.acceptedRate,
      render: (rate: number) => (
        <Progress 
          percent={rate} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}%`}
          strokeColor={
            rate >= 70 ? '#52c41a' :
            rate >= 60 ? '#1890ff' :
            rate >= 50 ? '#faad14' : '#f5222d'
          }
        />
      )
    },
    {
      title: '活跃用户数',
      dataIndex: 'userCount',
      key: 'userCount',
      sorter: (a: PracticeStatData, b: PracticeStatData) => a.userCount - b.userCount,
    }
  ];
  
  // 考试统计表格列定义
  const examColumns = [
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      sorter: (a: ExamStatData, b: ExamStatData) => new Date(a.date).valueOf() - new Date(b.date).valueOf(),
    },
    {
      title: '参与人数',
      dataIndex: 'participantCount',
      key: 'participantCount',
      sorter: (a: ExamStatData, b: ExamStatData) => a.participantCount - b.participantCount,
    },
    {
      title: '平均分',
      dataIndex: 'averageScore',
      key: 'averageScore',
      sorter: (a: ExamStatData, b: ExamStatData) => a.averageScore - b.averageScore,
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}分`}
          strokeColor={
            score >= 85 ? '#52c41a' :
            score >= 75 ? '#1890ff' :
            score >= 60 ? '#faad14' : '#f5222d'
          }
        />
      )
    },
    {
      title: '最高分/最低分',
      key: 'scoreRange',
      render: (text: string, record: ExamStatData) => (
        <span>{record.maxScore} / {record.minScore}</span>
      )
    },
    {
      title: '及格率',
      dataIndex: 'passingRate',
      key: 'passingRate',
      sorter: (a: ExamStatData, b: ExamStatData) => a.passingRate - b.passingRate,
      render: (rate: number) => (
        <Progress 
          percent={rate} 
          size="small" 
          format={percent => `${percent?.toFixed(1)}%`}
          strokeColor={
            rate >= 90 ? '#52c41a' :
            rate >= 80 ? '#1890ff' :
            rate >= 70 ? '#faad14' : '#f5222d'
          }
        />
      )
    }
  ];
  
  // 图表配置 - 活跃度趋势
  const getActivityTrendOption = () => {
    const months = practiceStatData.map(item => item.date);
    const submissionCounts = practiceStatData.map(item => item.submissionCount);
    const acceptedCounts = practiceStatData.map(item => item.acceptedCount);
    const userCounts = practiceStatData.map(item => item.userCount);
    
    return {
      title: {
        text: '系统活跃度趋势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['提交次数', '通过次数', '活跃用户数'],
        bottom: 0
      },
      grid: {
        top: 60,
        bottom: 60,
        left: 80,
        right: 40
      },
      xAxis: {
        type: 'category',
        data: months,
        axisLabel: {
          interval: 0,
          rotate: 45
        }
      },
      yAxis: [
        {
          type: 'value',
          name: '提交/通过次数',
          min: 0,
          axisLabel: {
            formatter: '{value}'
          }
        },
        {
          type: 'value',
          name: '活跃用户数',
          min: 0,
          axisLabel: {
            formatter: '{value}'
          }
        }
      ],
      series: [
        {
          name: '提交次数',
          type: 'bar',
          data: submissionCounts,
          itemStyle: {
            color: '#1890ff'
          }
        },
        {
          name: '通过次数',
          type: 'bar',
          data: acceptedCounts,
          itemStyle: {
            color: '#52c41a'
          }
        },
        {
          name: '活跃用户数',
          type: 'line',
          yAxisIndex: 1,
          data: userCounts,
          itemStyle: {
            color: '#fa8c16'
          },
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 3
          }
        }
      ]
    };
  };
  
  // 图表配置 - 专业对比
  const getDepartmentComparisonOption = () => {
    const departments = departmentData.map(item => item.name);
    const averageSolvedCounts = departmentData.map(item => item.averageSolvedCount);
    const examAverageScores = departmentData.map(item => item.examAverageScore);
    const assessmentAverageScores = departmentData.map(item => item.assessmentAverageScore);
    
    return {
      title: {
        text: '专业表现对比',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      legend: {
        data: ['人均解题数', '考试平均分', '综测平均分'],
        bottom: 0
      },
      grid: {
        top: 60,
        bottom: 60,
        left: 160,
        right: 40
      },
      xAxis: {
        type: 'value',
      },
      yAxis: {
        type: 'category',
        data: departments,
        axisLabel: {
          interval: 0
        }
      },
      series: [
        {
          name: '人均解题数',
          type: 'bar',
          data: averageSolvedCounts,
          itemStyle: {
            color: '#1890ff'
          }
        },
        {
          name: '考试平均分',
          type: 'bar',
          data: examAverageScores,
          itemStyle: {
            color: '#52c41a'
          }
        },
        {
          name: '综测平均分',
          type: 'bar',
          data: assessmentAverageScores,
          itemStyle: {
            color: '#fa8c16'
          }
        }
      ]
    };
  };
  
  // 图表配置 - 综测各项分布
  const getAssessmentDistributionOption = () => {
    const classes = classData.map(item => item.name);
    const moralScores = classData.map(item => item.assessmentAverageScore.moral);
    const intellectualScores = classData.map(item => item.assessmentAverageScore.intellectual);
    const physicalScores = classData.map(item => item.assessmentAverageScore.physical);
    
    return {
      title: {
        text: '各班综测得分分布',
        left: 'center'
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
        top: 60,
        bottom: 60,
        left: 120,
        right: 40
      },
      xAxis: {
        type: 'value',
        min: 70
      },
      yAxis: {
        type: 'category',
        data: classes,
        axisLabel: {
          interval: 0
        }
      },
      series: [
        {
          name: '德育分',
          type: 'bar',
          stack: 'total',
          label: {
            show: true,
            position: 'inside'
          },
          emphasis: {
            focus: 'series'
          },
          data: moralScores,
          itemStyle: {
            color: '#1890ff'
          }
        },
        {
          name: '智育分',
          type: 'bar',
          stack: 'total',
          label: {
            show: true,
            position: 'inside'
          },
          emphasis: {
            focus: 'series'
          },
          data: intellectualScores,
          itemStyle: {
            color: '#52c41a'
          }
        },
        {
          name: '体育分',
          type: 'bar',
          stack: 'total',
          label: {
            show: true,
            position: 'inside'
          },
          emphasis: {
            focus: 'series'
          },
          data: physicalScores,
          itemStyle: {
            color: '#fa8c16'
          }
        }
      ]
    };
  };

  return (
    <div>
      <Title level={2}>统计管理</Title>
      
      <Card>
        <div className="statistics-header">
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="系统概览" key="overview" />
            <TabPane tab="专业/班级统计" key="departments" />
            <TabPane tab="练习统计" key="practice" />
            <TabPane tab="考试统计" key="exam" />
            <TabPane tab="综合素质评价" key="assessment" />
          </Tabs>
          
          <Space>
            {activeTab !== 'overview' && (
              <>
                <Select 
                  defaultValue="all" 
                  style={{ width: 180 }} 
                  onChange={value => setSelectedDepartment(value)}
                >
                  <Option value="all">全部专业</Option>
                  {departmentData.map(dept => (
                    <Option key={dept.id} value={dept.id}>{dept.name}</Option>
                  ))}
                </Select>
                <RangePicker 
                  value={selectedTimeRange}
                  onChange={value => setSelectedTimeRange(value)}
                />
                <Button type="primary" icon={<DownloadOutlined />}>
                  导出数据
                </Button>
              </>
            )}
          </Space>
        </div>
        
        {/* 系统概览 */}
        {activeTab === 'overview' && (
          <div>
            <Alert
              message="系统数据概览"
              description="以下数据展示了系统中的各项核心指标，包括用户活跃度、题库使用情况、考试情况以及志愿和综测数据。"
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />
            
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="系统总学生数" 
                    value={summaryData.totalStudents}
                    prefix={<TeamOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">活跃学生: {summaryData.activeStudents} ({summaryData.activeRate}%)</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="题库总题目数" 
                    value={summaryData.totalProblems}
                    prefix={<BookOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">总提交: {summaryData.totalSubmissions} | 通过: {summaryData.acceptedSubmissions}</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="总考试次数" 
                    value={summaryData.totalExams}
                    prefix={<FileTextOutlined />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">含练习、模拟测验和正式考试</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="志愿总时长" 
                    value={summaryData.totalVolunteerHours}
                    prefix={<HeartOutlined />}
                    valueStyle={{ color: '#eb2f96' }}
                    suffix="小时"
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">平均每生 {(summaryData.totalVolunteerHours / summaryData.totalStudents).toFixed(1)} 小时</Text>
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="系统活跃度趋势">
                  <ReactECharts option={getActivityTrendOption()} style={{ height: 400 }} />
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="专业表现对比">
                  <ReactECharts option={getDepartmentComparisonOption()} style={{ height: 400 }} />
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="按专业统计">
                  <Table 
                    columns={departmentColumns} 
                    dataSource={departmentData} 
                    rowKey="id"
                    pagination={false}
                  />
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="综测得分分布">
                  <ReactECharts option={getAssessmentDistributionOption()} style={{ height: 500 }} />
                </Card>
              </Col>
            </Row>
          </div>
        )}
        
        {/* 专业/班级统计 */}
        {activeTab === 'departments' && (
          <div>
            <Card title="各专业统计" style={{ marginBottom: 24 }}>
              <Table 
                columns={departmentColumns} 
                dataSource={departmentData} 
                rowKey="id"
                pagination={false}
              />
            </Card>
            
            <Card title="各班级统计">
              <Table 
                columns={classColumns} 
                dataSource={classData} 
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            </Card>
          </div>
        )}
        
        {/* 练习统计 */}
        {activeTab === 'practice' && (
          <div>
            <Card title="练习数据趋势" style={{ marginBottom: 24 }}>
              <ReactECharts option={getActivityTrendOption()} style={{ height: 400 }} />
            </Card>
            
            <Card title="练习月度数据">
              <Table 
                columns={practiceColumns} 
                dataSource={practiceStatData} 
                rowKey="date"
                pagination={false}
              />
            </Card>
          </div>
        )}
        
        {/* 考试统计 */}
        {activeTab === 'exam' && (
          <div>
            <Card title="考试情况统计">
              <Table 
                columns={examColumns} 
                dataSource={examStatData} 
                rowKey="id"
                pagination={false}
              />
            </Card>
          </div>
        )}
        
        {/* 综合素质评价 */}
        {activeTab === 'assessment' && (
          <div>
            <Card title="综测得分分布" style={{ marginBottom: 24 }}>
              <ReactECharts option={getAssessmentDistributionOption()} style={{ height: 500 }} />
            </Card>
            
            <Card title="班级综测统计">
              <Table 
                columns={[
                  ...classColumns.filter(col => col.key !== 'examAverageScore'),
                  {
                    title: '德育分',
                    dataIndex: ['assessmentAverageScore', 'moral'],
                    key: 'moralScore',
                    sorter: (a: ClassData, b: ClassData) => a.assessmentAverageScore.moral - b.assessmentAverageScore.moral,
                    render: (score: number) => (
                      <Progress 
                        percent={score} 
                        size="small" 
                        format={percent => `${percent?.toFixed(1)}分`}
                        strokeColor="#1890ff"
                      />
                    )
                  },
                  {
                    title: '智育分',
                    dataIndex: ['assessmentAverageScore', 'intellectual'],
                    key: 'intellectualScore',
                    sorter: (a: ClassData, b: ClassData) => a.assessmentAverageScore.intellectual - b.assessmentAverageScore.intellectual,
                    render: (score: number) => (
                      <Progress 
                        percent={score} 
                        size="small" 
                        format={percent => `${percent?.toFixed(1)}分`}
                        strokeColor="#52c41a"
                      />
                    )
                  },
                  {
                    title: '体育分',
                    dataIndex: ['assessmentAverageScore', 'physical'],
                    key: 'physicalScore',
                    sorter: (a: ClassData, b: ClassData) => a.assessmentAverageScore.physical - b.assessmentAverageScore.physical,
                    render: (score: number) => (
                      <Progress 
                        percent={score} 
                        size="small" 
                        format={percent => `${percent?.toFixed(1)}分`}
                        strokeColor="#fa8c16"
                      />
                    )
                  }
                ]} 
                dataSource={classData} 
                rowKey="id"
                pagination={false}
              />
            </Card>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminStatistics; 