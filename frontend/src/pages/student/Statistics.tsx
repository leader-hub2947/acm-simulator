import React, { useState } from 'react';
import { Typography, Card, Row, Col, Tabs, DatePicker, Select, Table, Progress, Tag, Space, Statistic, Divider } from 'antd';
import { 
  CheckCircleOutlined,
  ClockCircleOutlined,
  StarOutlined,
  TrophyOutlined,
  RiseOutlined,
  CalendarOutlined,
  TeamOutlined,
  FileTextOutlined,
  CodeOutlined,
  GlobalOutlined,
  HeartOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import moment from 'moment';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 练习数据接口
interface PracticeData {
  id: string;
  title: string;
  type: string;
  difficulty: string;
  status: string;
  submitTime: string;
  score?: number;
  timeCost?: number; // 单位：分钟
}

// 考试数据接口
interface ExamData {
  id: string;
  title: string;
  type: string;
  date: string;
  score: number;
  rank?: number;
  totalParticipants?: number;
}

// 题目标签数据
interface TagData {
  tag: string;
  solved: number;
  attempted: number;
  accuracy: number;
}

// 模拟练习数据
const practiceData: PracticeData[] = [
  {
    id: 'p1',
    title: '两数之和',
    type: '数组',
    difficulty: 'easy',
    status: 'accepted',
    submitTime: '2023-10-15 14:30',
    score: 100,
    timeCost: 15
  },
  {
    id: 'p2',
    title: '有效括号',
    type: '栈',
    difficulty: 'medium',
    status: 'accepted',
    submitTime: '2023-10-16 10:25',
    score: 100,
    timeCost: 22
  },
  {
    id: 'p3',
    title: '反转链表',
    type: '链表',
    difficulty: 'easy',
    status: 'accepted',
    submitTime: '2023-10-17 16:45',
    score: 100,
    timeCost: 18
  },
  {
    id: 'p4',
    title: '最长回文子串',
    type: '字符串',
    difficulty: 'medium',
    status: 'wrong_answer',
    submitTime: '2023-10-18 09:15',
    score: 0,
    timeCost: 30
  },
  {
    id: 'p5',
    title: '合并两个有序链表',
    type: '链表',
    difficulty: 'easy',
    status: 'accepted',
    submitTime: '2023-10-19 11:50',
    score: 100,
    timeCost: 12
  }
];

// 模拟考试数据
const examData: ExamData[] = [
  {
    id: 'e1',
    title: 'C语言程序设计基础期中考试',
    type: '期中考试',
    date: '2023-10-10',
    score: 88,
    rank: 15,
    totalParticipants: 120
  },
  {
    id: 'e2',
    title: '数据结构入门练习',
    type: '练习',
    date: '2023-09-25',
    score: 92,
    rank: 8,
    totalParticipants: 115
  },
  {
    id: 'e3',
    title: '算法设计与分析基础练习',
    type: '练习',
    date: '2023-09-15',
    score: 85,
    rank: 22,
    totalParticipants: 110
  },
  {
    id: 'e4',
    title: 'Python程序设计基础测验',
    type: '测验',
    date: '2023-09-05',
    score: 95,
    rank: 5,
    totalParticipants: 125
  }
];

// 模拟标签数据
const tagData: TagData[] = [
  { tag: '数组', solved: 18, attempted: 22, accuracy: 81.8 },
  { tag: '链表', solved: 12, attempted: 15, accuracy: 80.0 },
  { tag: '哈希表', solved: 8, attempted: 10, accuracy: 80.0 },
  { tag: '字符串', solved: 15, attempted: 20, accuracy: 75.0 },
  { tag: '动态规划', solved: 6, attempted: 12, accuracy: 50.0 },
  { tag: '贪心', solved: 9, attempted: 12, accuracy: 75.0 },
  { tag: '二叉树', solved: 7, attempted: 10, accuracy: 70.0 },
  { tag: '图论', solved: 3, attempted: 8, accuracy: 37.5 },
  { tag: '排序', solved: 10, attempted: 12, accuracy: 83.3 },
  { tag: '二分查找', solved: 8, attempted: 10, accuracy: 80.0 }
];

// 综合数据
const summaryData = {
  totalSolved: 88,
  totalAttempted: 110,
  accuracy: 80,
  rank: 25,
  totalStudents: 150,
  practiceHours: 120,
  averageTimePerProblem: 18.5,  // 分钟
  submissionCount: 165,
  acceptedRate: 53.3,
  volunteer: {
    hours: 18.5,
    activities: 5,
    rank: 30
  },
  assessment: {
    moral: 85,
    intellectual: 92,
    physical: 78,
    totalScore: 86.2
  }
};

const StudentStatistics: React.FC = () => {
  const [dateRange, setDateRange] = useState<any>([moment().subtract(3, 'months'), moment()]);
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  // 获取难度对应的颜色
  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'easy':
        return 'green';
      case 'medium':
        return 'orange';
      case 'hard':
        return 'red';
      default:
        return 'blue';
    }
  };
  
  // 获取状态对应的标签
  const getStatusTag = (status: string) => {
    switch(status) {
      case 'accepted':
        return <Tag color="success" icon={<CheckCircleOutlined />}>通过</Tag>;
      case 'wrong_answer':
        return <Tag color="error">错误</Tag>;
      case 'timeout':
        return <Tag color="warning" icon={<ClockCircleOutlined />}>超时</Tag>;
      case 'runtime_error':
        return <Tag color="error">运行错误</Tag>;
      default:
        return <Tag color="default">未知</Tag>;
    }
  };
  
  // 练习历史表格列定义
  const practiceColumns = [
    {
      title: '题目',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      filters: Array.from(new Set(practiceData.map(item => item.type))).map(type => ({
        text: type,
        value: type,
      })),
      onFilter: (value: any, record: PracticeData) => record.type === value,
      render: (text: string) => <Tag>{text}</Tag>
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      filters: [
        { text: '简单', value: 'easy' },
        { text: '中等', value: 'medium' },
        { text: '困难', value: 'hard' },
      ],
      onFilter: (value: any, record: PracticeData) => record.difficulty === value,
      render: (text: string) => {
        const colorMap: Record<string, string> = {
          easy: 'green',
          medium: 'orange',
          hard: 'red'
        };
        const labelMap: Record<string, string> = {
          easy: '简单',
          medium: '中等',
          hard: '困难'
        };
        return <Tag color={colorMap[text]}>{labelMap[text]}</Tag>;
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      filters: [
        { text: '通过', value: 'accepted' },
        { text: '错误', value: 'wrong_answer' },
        { text: '超时', value: 'timeout' },
        { text: '运行错误', value: 'runtime_error' },
      ],
      onFilter: (value: any, record: PracticeData) => record.status === value,
      render: (text: string) => getStatusTag(text)
    },
    {
      title: '得分',
      dataIndex: 'score',
      key: 'score',
      sorter: (a: PracticeData, b: PracticeData) => (a.score || 0) - (b.score || 0),
    },
    {
      title: '耗时',
      dataIndex: 'timeCost',
      key: 'timeCost',
      sorter: (a: PracticeData, b: PracticeData) => (a.timeCost || 0) - (b.timeCost || 0),
      render: (time?: number) => time ? `${time}分钟` : '-'
    },
    {
      title: '提交时间',
      dataIndex: 'submitTime',
      key: 'submitTime',
      sorter: (a: PracticeData, b: PracticeData) => moment(a.submitTime).valueOf() - moment(b.submitTime).valueOf()
    },
  ];
  
  // 考试历史表格列定义
  const examColumns = [
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      filters: Array.from(new Set(examData.map(item => item.type))).map(type => ({
        text: type,
        value: type,
      })),
      onFilter: (value: any, record: ExamData) => record.type === value,
      render: (text: string) => <Tag>{text}</Tag>
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      sorter: (a: ExamData, b: ExamData) => moment(a.date).valueOf() - moment(b.date).valueOf(),
    },
    {
      title: '得分',
      dataIndex: 'score',
      key: 'score',
      sorter: (a: ExamData, b: ExamData) => a.score - b.score,
      render: (score: number) => {
        let color = '';
        if (score >= 90) color = 'green';
        else if (score >= 75) color = 'blue';
        else if (score >= 60) color = 'orange';
        else color = 'red';
        
        return <Text style={{ color }}>{score}</Text>;
      }
    },
    {
      title: '排名',
      key: 'rank',
      render: (text: string, record: ExamData) => (
        record.rank && record.totalParticipants ? 
        `${record.rank} / ${record.totalParticipants}` : 
        '-'
      ),
    },
    {
      title: '百分位',
      key: 'percentile',
      render: (text: string, record: ExamData) => {
        if (!record.rank || !record.totalParticipants) return '-';
        const percentile = Math.round(((record.totalParticipants - record.rank) / record.totalParticipants) * 100);
        
        let color = '';
        if (percentile >= 90) color = 'green';
        else if (percentile >= 70) color = 'blue';
        else if (percentile >= 50) color = 'orange';
        else color = 'red';
        
        return <Text style={{ color }}>{percentile}%</Text>;
      }
    },
  ];
  
  // 标签表格列定义
  const tagColumns = [
    {
      title: '知识点',
      dataIndex: 'tag',
      key: 'tag',
    },
    {
      title: '已解决',
      dataIndex: 'solved',
      key: 'solved',
      sorter: (a: TagData, b: TagData) => a.solved - b.solved,
    },
    {
      title: '尝试次数',
      dataIndex: 'attempted',
      key: 'attempted',
      sorter: (a: TagData, b: TagData) => a.attempted - b.attempted,
    },
    {
      title: '正确率',
      dataIndex: 'accuracy',
      key: 'accuracy',
      sorter: (a: TagData, b: TagData) => a.accuracy - b.accuracy,
      render: (accuracy: number) => {
        let color = '';
        if (accuracy >= 80) color = 'green';
        else if (accuracy >= 60) color = 'blue';
        else if (accuracy >= 40) color = 'orange';
        else color = 'red';
        
        return <Progress percent={accuracy} size="small" strokeColor={color} />;
      }
    },
  ];
  
  // 图表配置
  const getProblemSolvedOption = () => {
    return {
      title: {
        text: '解题数量趋势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: ['7月', '8月', '9月', '10月'],
      },
      yAxis: {
        type: 'value',
        name: '题目数量'
      },
      series: [
        {
          name: '解决题目数',
          type: 'line',
          smooth: true,
          data: [12, 19, 25, 32],
          areaStyle: {},
          itemStyle: {
            color: '#1890ff'
          }
        },
        {
          name: '尝试题目数',
          type: 'line',
          smooth: true,
          data: [15, 24, 32, 39],
          areaStyle: {},
          itemStyle: {
            color: '#52c41a'
          }
        }
      ],
      legend: {
        data: ['解决题目数', '尝试题目数'],
        bottom: 0
      }
    };
  };
  
  const getDifficultyDistributionOption = () => {
    return {
      title: {
        text: '题目难度分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c} ({d}%)'
      },
      legend: {
        bottom: 0,
        data: ['简单', '中等', '困难']
      },
      series: [
        {
          name: '解题数量',
          type: 'pie',
          radius: '65%',
          center: ['50%', '45%'],
          data: [
            { value: 40, name: '简单', itemStyle: { color: '#52c41a' } },
            { value: 30, name: '中等', itemStyle: { color: '#faad14' } },
            { value: 18, name: '困难', itemStyle: { color: '#f5222d' } }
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
  };
  
  const getAccuracyByTagOption = () => {
    const tags = tagData.map(item => item.tag);
    const accuracies = tagData.map(item => item.accuracy);
    
    return {
      title: {
        text: '知识点正确率',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: '{b}: {c}%'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: '正确率(%)'
      },
      yAxis: {
        type: 'category',
        data: tags,
        axisLabel: {
          interval: 0
        }
      },
      series: [
        {
          name: '正确率',
          type: 'bar',
          data: accuracies,
          itemStyle: {
            color: function(params: any) {
              const accuracy = params.value;
              if (accuracy >= 80) return '#52c41a';
              else if (accuracy >= 60) return '#1890ff';
              else if (accuracy >= 40) return '#faad14';
              return '#f5222d';
            }
          },
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%'
          }
        }
      ]
    };
  };

  const getPerformanceRadarOption = () => {
    return {
      title: {
        text: '综合表现',
        left: 'center'
      },
      radar: {
        indicator: [
          { name: '练习完成', max: 100 },
          { name: '考试成绩', max: 100 },
          { name: '志愿时长', max: 100 },
          { name: '德育', max: 100 },
          { name: '智育', max: 100 },
          { name: '体育', max: 100 }
        ],
        radius: '65%',
        center: ['50%', '55%']
      },
      series: [{
        type: 'radar',
        data: [
          {
            value: [80, 85, 75, 85, 92, 78],
            name: '我的表现',
            areaStyle: {
              color: 'rgba(24, 144, 255, 0.3)'
            },
            lineStyle: {
              color: '#1890ff'
            },
            itemStyle: {
              color: '#1890ff'
            }
          },
          {
            value: [75, 80, 70, 80, 85, 75],
            name: '班级平均',
            areaStyle: {
              color: 'rgba(82, 196, 26, 0.3)'
            },
            lineStyle: {
              color: '#52c41a'
            },
            itemStyle: {
              color: '#52c41a'
            }
          }
        ]
      }],
      legend: {
        data: ['我的表现', '班级平均'],
        bottom: 0
      }
    };
  };

  return (
    <div>
      <Title level={2}>学习数据</Title>
      
      <Card>
        <div className="statistics-header">
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="数据概览" key="overview" />
            <TabPane tab="练习历史" key="practice" />
            <TabPane tab="考试历史" key="exam" />
            <TabPane tab="知识点分析" key="tags" />
            <TabPane tab="综合表现" key="comprehensive" />
          </Tabs>
          
          <Space>
            <RangePicker 
              value={dateRange}
              onChange={setDateRange}
              style={{ marginBottom: 16 }}
            />
          </Space>
        </div>
        
        {/* 数据概览 */}
        {activeTab === 'overview' && (
          <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="已解决题目数" 
                    value={summaryData.totalSolved}
                    prefix={<CheckCircleOutlined />}
                    suffix={`/ ${summaryData.totalAttempted}`}
                    valueStyle={{ color: '#3f8600' }}
                  />
                  <div className="statistic-footer">
                    <Progress percent={Math.round((summaryData.totalSolved / summaryData.totalAttempted) * 100)} size="small" />
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="个人排名" 
                    value={summaryData.rank}
                    prefix={<TrophyOutlined />}
                    suffix={`/ ${summaryData.totalStudents}`}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">超过 {Math.round(((summaryData.totalStudents - summaryData.rank) / summaryData.totalStudents) * 100)}% 的同学</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="练习时长" 
                    value={summaryData.practiceHours}
                    prefix={<ClockCircleOutlined />}
                    suffix="小时"
                    valueStyle={{ color: '#722ed1' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">平均 {summaryData.averageTimePerProblem} 分钟/题</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="通过率" 
                    value={summaryData.acceptedRate}
                    prefix={<RiseOutlined />}
                    suffix="%"
                    valueStyle={{ color: summaryData.acceptedRate >= 60 ? '#3f8600' : '#cf1322' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">共 {summaryData.submissionCount} 次提交</Text>
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="解题趋势">
                  <ReactECharts option={getProblemSolvedOption()} style={{ height: 400 }} />
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="难度分布">
                  <ReactECharts option={getDifficultyDistributionOption()} style={{ height: 400 }} />
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="近期练习记录">
                  <Table 
                    columns={practiceColumns} 
                    dataSource={practiceData} 
                    rowKey="id"
                    pagination={{ pageSize: 5 }}
                  />
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="近期考试记录">
                  <Table 
                    columns={examColumns} 
                    dataSource={examData} 
                    rowKey="id"
                    pagination={{ pageSize: 5 }}
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}
        
        {/* 练习历史 */}
        {activeTab === 'practice' && (
          <div>
            <Table 
              columns={practiceColumns} 
              dataSource={practiceData} 
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </div>
        )}
        
        {/* 考试历史 */}
        {activeTab === 'exam' && (
          <div>
            <Table 
              columns={examColumns} 
              dataSource={examData} 
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </div>
        )}
        
        {/* 知识点分析 */}
        {activeTab === 'tags' && (
          <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="知识点统计">
                  <Table 
                    columns={tagColumns} 
                    dataSource={tagData} 
                    rowKey="tag"
                    pagination={false}
                  />
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="知识点正确率">
                  <ReactECharts option={getAccuracyByTagOption()} style={{ height: 500 }} />
                </Card>
              </Col>
            </Row>
          </div>
        )}
        
        {/* 综合表现 */}
        {activeTab === 'comprehensive' && (
          <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="志愿活动时长" 
                    value={summaryData.volunteer.hours}
                    prefix={<HeartOutlined />}
                    suffix="小时"
                    valueStyle={{ color: '#eb2f96' }}
                  />
                  <div className="statistic-footer">
                    <Text type="secondary">参与 {summaryData.volunteer.activities} 次活动</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="综测总分" 
                    value={summaryData.assessment.totalScore}
                    prefix={<StarOutlined />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                  <div className="statistic-footer">
                    <Progress percent={Math.round(summaryData.assessment.totalScore)} size="small" />
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="德育分" 
                    value={summaryData.assessment.moral}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <div className="statistic-footer">
                    <Progress percent={summaryData.assessment.moral} size="small" strokeColor="#1890ff" />
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Card className="statistic-card">
                  <Statistic 
                    title="智育分" 
                    value={summaryData.assessment.intellectual}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <div className="statistic-footer">
                    <Progress percent={summaryData.assessment.intellectual} size="small" strokeColor="#52c41a" />
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="综合表现分析">
                  <ReactECharts option={getPerformanceRadarOption()} style={{ height: 500 }} />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Card>
    </div>
  );
};

export default StudentStatistics; 