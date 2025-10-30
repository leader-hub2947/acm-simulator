import React, { useState, Key } from 'react';
import { 
  Card, 
  Table, 
  Tag, 
  Button, 
  Modal,
  Typography, 
  Space, 
  Tabs,
  Row,
  Col,
  Statistic,
  Descriptions,
  Badge,
  Steps,
  Alert,
  List,
  Avatar,
  Divider
} from 'antd';
import {
  TrophyOutlined,
  CalendarOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  LinkOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  UserOutlined,
  FileTextOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Step } = Steps;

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
  isRegistered?: boolean;
  status: 'upcoming' | 'registration' | 'closed' | 'in_progress' | 'completed';
  awards?: string[];
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
}

interface MyContest {
  id: string;
  contestId: string;
  contestTitle: string;
  contestType: string;
  status: 'registered' | 'selected' | 'rejected' | 'completed';
  registrationDate: string;
  teamId?: string;
  teamName?: string;
  teamMembers?: TeamMember[];
  result?: string;
  rank?: number;
}

const StudentContest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('available');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState<boolean>(false);
  const [currentContest, setCurrentContest] = useState<Contest | null>(null);
  const [currentMyContest, setCurrentMyContest] = useState<MyContest | null>(null);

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
      isRegistered: false,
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
      isRegistered: true,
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
      isRegistered: false,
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
      isRegistered: false,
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
      isRegistered: false,
    },
  ];

  // 模拟我的竞赛数据
  const myContests: MyContest[] = [
    {
      id: '1',
      contestId: '2',
      contestTitle: '中国大学生数学建模竞赛',
      contestType: '数学建模',
      status: 'registered',
      registrationDate: '2023-07-25',
      teamId: 'MM2023-101',
      teamName: '数模之星',
      teamMembers: [
        { id: '1', name: '王同学', role: '队长', avatar: '' },
        { id: '2', name: '李明', role: '队员', avatar: '' },
        { id: '3', name: '张华', role: '队员', avatar: '' },
      ],
    },
    {
      id: '2',
      contestId: '6',
      contestTitle: '全国大学生软件创新大赛',
      contestType: '软件开发',
      status: 'selected',
      registrationDate: '2023-06-15',
      teamId: 'SW2023-052',
      teamName: '代码先锋',
      teamMembers: [
        { id: '1', name: '王同学', role: '队长', avatar: '' },
        { id: '4', name: '刘芳', role: '队员', avatar: '' },
        { id: '5', name: '陈强', role: '队员', avatar: '' },
      ],
    },
    {
      id: '3',
      contestId: '7',
      contestTitle: '上学期校内编程竞赛',
      contestType: '算法编程',
      status: 'completed',
      registrationDate: '2023-03-10',
      result: '三等奖',
      rank: 15,
    },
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

  // 获取我的竞赛状态标签
  const getMyContestStatusBadge = (status: string) => {
    switch (status) {
      case 'registered':
        return <Badge status="processing" text="已报名" />;
      case 'selected':
        return <Badge status="success" text="已入选" />;
      case 'rejected':
        return <Badge status="error" text="未入选" />;
      case 'completed':
        return <Badge status="default" text="已完成" />;
      default:
        return <Badge status="default" text="未知" />;
    }
  };

  // 处理查看竞赛详情
  const handleViewContest = (contest: Contest) => {
    setCurrentContest(contest);
    setIsModalVisible(true);
  };

  // 处理竞赛报名
  const handleRegisterContest = (contestId: string) => {
    // 实际应用中这里应该调用API进行报名
    Modal.confirm({
      title: '确认报名',
      content: '确定要报名参加此竞赛吗？报名成功后，您将收到进一步的指导。',
      onOk() {
        Modal.success({
          title: '报名成功',
          content: '您已成功报名参加此竞赛，请关注后续通知。',
        });
      },
    });
  };

  // 处理查看我的竞赛详情
  const handleViewMyContest = (myContest: MyContest) => {
    setCurrentMyContest(myContest);
    setIsDetailModalVisible(true);
  };

  // 获取注册进度
  const getRegistrationProgress = (contest: Contest) => {
    if (!contest.maxParticipants) return 0;
    return Math.floor((contest.participants / contest.maxParticipants) * 100);
  };

  // 获取当前状态的步骤
  const getCurrentStep = (status: string) => {
    switch (status) {
      case 'registered':
        return 0;
      case 'selected':
        return 1;
      case 'completed':
        return 2;
      default:
        return 0;
    }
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
      onFilter: (value: boolean | Key, record: Contest) => record.type === value.toString(),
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
      onFilter: (value: boolean | Key, record: Contest) => record.level === value.toString(),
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
      title: '报名人数',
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
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
      filters: [
        { text: '即将开始', value: 'upcoming' },
        { text: '报名中', value: 'registration' },
        { text: '报名结束', value: 'closed' },
        { text: '进行中', value: 'in_progress' },
        { text: '已结束', value: 'completed' },
      ],
      onFilter: (value: boolean | Key, record: Contest) => record.status === value.toString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: Contest) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={() => handleViewContest(record)}
          >
            详情
          </Button>
          {record.status === 'registration' && !record.isRegistered && (
            <Button 
              type="primary" 
              ghost 
              size="small"
              onClick={() => handleRegisterContest(record.id)}
            >
              报名
            </Button>
          )}
          {record.isRegistered && (
            <Button 
              type="default" 
              size="small"
              disabled
            >
              已报名
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 我的竞赛表格列
  const myContestColumns = [
    {
      title: '竞赛名称',
      dataIndex: 'contestTitle',
      key: 'contestTitle',
      render: (text: string, record: MyContest) => (
        <a onClick={() => handleViewMyContest(record)}>{text}</a>
      ),
    },
    {
      title: '类型',
      dataIndex: 'contestType',
      key: 'contestType',
    },
    {
      title: '报名日期',
      dataIndex: 'registrationDate',
      key: 'registrationDate',
    },
    {
      title: '团队名称',
      dataIndex: 'teamName',
      key: 'teamName',
      render: (text: string) => text || '个人参赛',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getMyContestStatusBadge(status),
    },
    {
      title: '结果',
      key: 'result',
      render: (text: any, record: MyContest) => {
        if (record.status === 'completed') {
          return (
            <span>
              {record.result || '未获奖'} 
              {record.rank && `（第${record.rank}名）`}
            </span>
          );
        }
        return '-';
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (text: any, record: MyContest) => (
        <Button 
          type="link" 
          size="small"
          onClick={() => handleViewMyContest(record)}
        >
          查看详情
        </Button>
      ),
    },
  ];

  // 统计竞赛数据
  const contestStats = {
    total: contests.length,
    registration: contests.filter(c => c.status === 'registration').length,
    registered: myContests.length,
    completed: myContests.filter(c => c.status === 'completed').length,
  };

  return (
    <div>
      <Title level={2}>知识竞赛</Title>
      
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
              title="已报名竞赛"
              value={contestStats.registered}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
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
              title="已完成竞赛"
              value={contestStats.completed}
              prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>
      
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="可用竞赛" key="available" />
          <TabPane tab="我的竞赛" key="my_contests" />
        </Tabs>
        
        {activeTab === 'available' && (
          <Table 
            dataSource={contests} 
            columns={contestColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        )}
        
        {activeTab === 'my_contests' && (
          <Table 
            dataSource={myContests} 
            columns={myContestColumns} 
            rowKey="id"
            pagination={{ pageSize: 5 }}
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
            currentContest.status === 'registration' && !currentContest.isRegistered && (
              <Button 
                key="register" 
                type="primary" 
                onClick={() => handleRegisterContest(currentContest.id)}
              >
                立即报名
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
              {currentContest.isRegistered && <Tag color="success">已报名</Tag>}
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
              {currentContest.maxParticipants && ` / ${currentContest.maxParticipants} (${getRegistrationProgress(currentContest)}%)`}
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
          
          {currentContest.status === 'registration' && (
            <Alert
              message="报名提示"
              description="请在报名截止日期前完成报名，并按照要求提交相关材料。报名成功后，我们将通过邮件或系统消息通知您后续事宜。"
              type="info"
              showIcon
              icon={<InfoCircleOutlined />}
            />
          )}
        </Modal>
      )}

      {/* 我的竞赛详情模态框 */}
      {currentMyContest && (
        <Modal
          title="我的竞赛详情"
          open={isDetailModalVisible}
          onCancel={() => setIsDetailModalVisible(false)}
          footer={[
            <Button key="back" onClick={() => setIsDetailModalVisible(false)}>
              关闭
            </Button>,
          ]}
          width={700}
        >
          <div style={{ marginBottom: 20 }}>
            <Title level={3}>{currentMyContest.contestTitle}</Title>
            <Space>
              <Tag>{currentMyContest.contestType}</Tag>
              {getMyContestStatusBadge(currentMyContest.status)}
            </Space>
          </div>
          
          <Steps current={getCurrentStep(currentMyContest.status)}>
            <Step title="已报名" description="报名成功" />
            <Step title="入选参赛" description={currentMyContest.status === 'selected' ? '已入选' : '等待选拔'} />
            <Step title="竞赛完成" description={currentMyContest.status === 'completed' ? '已完成' : '未开始'} />
          </Steps>
          
          <Divider />
          
          <Descriptions bordered column={2}>
            <Descriptions.Item label="报名日期">
              <CalendarOutlined /> {currentMyContest.registrationDate}
            </Descriptions.Item>
            <Descriptions.Item label="参赛方式">
              <TeamOutlined /> {currentMyContest.teamId ? '团队参赛' : '个人参赛'}
            </Descriptions.Item>
            
            {currentMyContest.teamId && (
              <>
                <Descriptions.Item label="团队ID">{currentMyContest.teamId}</Descriptions.Item>
                <Descriptions.Item label="团队名称">{currentMyContest.teamName}</Descriptions.Item>
              </>
            )}
            
            {currentMyContest.result && (
              <Descriptions.Item label="竞赛结果" span={2}>
                <Text type="success">{currentMyContest.result}</Text>
                {currentMyContest.rank && ` (第${currentMyContest.rank}名)`}
              </Descriptions.Item>
            )}
          </Descriptions>
          
          {currentMyContest.teamMembers && currentMyContest.teamMembers.length > 0 && (
            <div style={{ margin: '16px 0' }}>
              <Title level={5}>团队成员</Title>
              <List
                itemLayout="horizontal"
                dataSource={currentMyContest.teamMembers}
                renderItem={member => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={member.avatar ? <Avatar src={member.avatar} /> : <Avatar icon={<UserOutlined />} />}
                      title={member.name}
                      description={member.role}
                    />
                  </List.Item>
                )}
              />
            </div>
          )}
          
          <div style={{ marginTop: 20 }}>
            {currentMyContest.status === 'registered' && (
              <Alert
                message="等待选拔"
                description="您已成功报名，请等待竞赛组织方进行选拔。选拔结果将通过邮件或系统消息通知。"
                type="info"
                showIcon
                icon={<ClockCircleOutlined />}
              />
            )}
            
            {currentMyContest.status === 'selected' && (
              <Alert
                message="已入选"
                description="恭喜您已入选参赛！请关注竞赛相关通知，按时参加竞赛。"
                type="success"
                showIcon
                icon={<CheckCircleOutlined />}
              />
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentContest; 