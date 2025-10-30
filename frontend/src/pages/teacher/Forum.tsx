import React, { useState } from 'react';
import { 
  Row, 
  Col, 
  Input, 
  Button, 
  Select, 
  Tabs, 
  Table, 
  Tag, 
  Space, 
  Tooltip, 
  Modal,
  message,
  Popconfirm,
  Badge,
  Dropdown,
  Menu,
  Typography
} from 'antd';
import { 
  PlusOutlined, 
  ExclamationCircleOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  EyeOutlined,
  PushpinOutlined,
  LikeOutlined,
  MessageOutlined,
  MoreOutlined,
  UserOutlined,
  StarOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import '../../assets/css/forum.css';

const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

// 模拟数据
const mockPosts = [
  {
    id: '1',
    title: '如何高效刷算法题？分享我的 LeetCode 学习经验',
    author: '张三',
    authorId: 'student1',
    authorClass: '软件工程1班',
    createTime: '2023-06-15 14:30',
    updateTime: '2023-06-15 16:45',
    views: 1250,
    likes: 78,
    comments: 23,
    tags: ['算法', 'LeetCode', '学习经验'],
    category: 'experience',
    status: 'normal', // normal, reported, pinned
    isTop: true,
    isHot: true
  },
  {
    id: '2',
    title: '数据结构学习路线图 - 从入门到精通',
    author: '李四',
    authorId: 'student2',
    authorClass: '计算机科学1班',
    createTime: '2023-06-14 09:15',
    updateTime: '',
    views: 986,
    likes: 65,
    comments: 18,
    tags: ['数据结构', '学习路线'],
    category: 'datastructure',
    status: 'normal',
    isHot: true
  },
  {
    id: '3',
    title: '参加蓝桥杯比赛的经验与技巧',
    author: '王五',
    authorId: 'student3',
    authorClass: '软件工程2班',
    createTime: '2023-06-10 16:45',
    updateTime: '',
    views: 754,
    likes: 42,
    comments: 15,
    tags: ['蓝桥杯', '比赛', '经验分享'],
    category: 'contest',
    status: 'reported',
    reportReason: '内容与比赛规定相冲突'
  },
  {
    id: '4',
    title: '动态规划问题解析 - 从基础到进阶',
    author: '赵六',
    authorId: 'student4',
    authorClass: '人工智能1班',
    createTime: '2023-06-08 11:20',
    updateTime: '',
    views: 1102,
    likes: 87,
    comments: 31,
    tags: ['动态规划', '算法', '进阶'],
    category: 'algorithm',
    status: 'normal'
  },
  {
    id: '5',
    title: 'Web开发学习资源整理',
    author: '钱七',
    authorId: 'student5',
    authorClass: '软件工程3班',
    createTime: '2023-06-05 18:10',
    updateTime: '',
    views: 632,
    likes: 29,
    comments: 14,
    tags: ['Web开发', '资源', 'JavaScript'],
    category: 'web',
    status: 'reported',
    reportReason: '资源链接存在广告'
  }
];

// 模拟分类
const mockCategories = [
  { id: 'all', name: '全部' },
  { id: 'algorithm', name: '算法' },
  { id: 'datastructure', name: '数据结构' },
  { id: 'web', name: 'Web开发' },
  { id: 'database', name: '数据库' },
  { id: 'ai', name: '人工智能' },
  { id: 'contest', name: '比赛' },
  { id: 'experience', name: '经验分享' }
];

const TeacherForum: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reportDetailVisible, setReportDetailVisible] = useState(false);
  const [currentPost, setCurrentPost] = useState<any>(null);
  
  // 帖子处理函数
  const handleViewPost = (postId: string) => {
    navigate(`/forum/post/${postId}`);
  };
  
  const handlePinPost = (post: any) => {
    message.success(`帖子"${post.title}"已${post.isTop ? '取消置顶' : '置顶'}`);
  };
  
  const handleDeletePost = (postId: string) => {
    message.success(`帖子已删除`);
  };
  
  const handleResolveReport = (post: any, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      message.success(`举报已处理，帖子已被删除`);
    } else {
      message.success(`举报已拒绝，帖子恢复正常`);
    }
    setReportDetailVisible(false);
  };
  
  const showReportDetail = (post: any) => {
    setCurrentPost(post);
    setReportDetailVisible(true);
  };
  
  // 过滤和搜索
  const getFilteredPosts = () => {
    let filteredPosts = [...mockPosts];
    
    // 按标签筛选
    if (activeTab === 'reported') {
      filteredPosts = filteredPosts.filter(post => post.status === 'reported');
    } else if (activeTab === 'pinned') {
      filteredPosts = filteredPosts.filter(post => post.isTop);
    }
    
    // 按分类筛选
    if (selectedCategory !== 'all') {
      filteredPosts = filteredPosts.filter(post => post.category === selectedCategory);
    }
    
    // 关键词搜索
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredPosts = filteredPosts.filter(post => 
        post.title.toLowerCase().includes(query) || 
        post.author.toLowerCase().includes(query) ||
        post.tags.some((tag: string) => tag.toLowerCase().includes(query))
      );
    }
    
    return filteredPosts;
  };

  // 表格列定义
  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: any) => (
        <div>
          <Space>
            {record.isTop && <Tag color="red">置顶</Tag>}
            {record.isHot && <Tag color="orange">热门</Tag>}
            {record.status === 'reported' && <Tag color="error">被举报</Tag>}
            <Link to={`/forum/post/${record.id}`}>{text}</Link>
          </Space>
          <div style={{ marginTop: 4 }}>
            <Space size={[0, 4]} wrap>
              {record.tags.map((tag: string) => (
                <Tag color="blue" key={tag}>{tag}</Tag>
              ))}
            </Space>
          </div>
        </div>
      )
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      render: (text: string, record: any) => (
        <Space direction="vertical" size={0}>
          <Space>
            <UserOutlined />
            {text}
          </Space>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.authorClass}</Text>
        </Space>
      )
    },
    {
      title: '发布时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (text: string, record: any) => (
        <Space direction="vertical" size={0}>
          <span>{text}</span>
          {record.updateTime && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              更新: {record.updateTime}
            </Text>
          )}
        </Space>
      )
    },
    {
      title: '互动',
      key: 'interaction',
      render: (text: string, record: any) => (
        <Space size="large">
          <Space size="small">
            <EyeOutlined />
            <span>{record.views}</span>
          </Space>
          <Space size="small">
            <LikeOutlined />
            <span>{record.likes}</span>
          </Space>
          <Space size="small">
            <MessageOutlined />
            <span>{record.comments}</span>
          </Space>
        </Space>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: any) => (
        <Space size="middle">
          <Tooltip title="查看">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleViewPost(record.id)}
            />
          </Tooltip>
          
          <Tooltip title={record.isTop ? "取消置顶" : "置顶"}>
            <Button 
              type="text" 
              icon={<PushpinOutlined />} 
              onClick={() => handlePinPost(record)}
            />
          </Tooltip>
          
          {record.status === 'reported' && (
            <Tooltip title="查看举报">
              <Button 
                type="text" 
                danger 
                icon={<ExclamationCircleOutlined />} 
                onClick={() => showReportDetail(record)}
              />
            </Tooltip>
          )}
          
          <Popconfirm
            title="确定要删除这篇帖子吗？"
            onConfirm={() => handleDeletePost(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button type="text" danger icon={<CloseCircleOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="forum-container">
      <Row gutter={[0, 24]}>
        <Col span={24}>
          <div className="forum-header">
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Title level={4}>论坛管理</Title>
              </Col>
              <Col xs={24} sm={24} md={12} lg={12} xl={12} style={{ textAlign: 'right' }}>
                <Space>
                  <Search 
                    placeholder="搜索帖子" 
                    onSearch={value => setSearchQuery(value)} 
                    style={{ width: 250 }} 
                  />
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/forum/create')}>
                    发布帖子
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>
          
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="所有帖子" key="all" />
            <TabPane 
              tab={
                <Badge count={mockPosts.filter(post => post.status === 'reported').length} offset={[10, 0]}>
                  <span>举报审核</span>
                </Badge>
              } 
              key="reported" 
            />
            <TabPane tab="置顶管理" key="pinned" />
          </Tabs>
          
          <div style={{ marginBottom: 16 }}>
            <Space>
              <span>分类：</span>
              <Select 
                value={selectedCategory} 
                onChange={setSelectedCategory} 
                style={{ width: 150 }}
              >
                {mockCategories.map(category => (
                  <Option key={category.id} value={category.id}>{category.name}</Option>
                ))}
              </Select>
            </Space>
          </div>
          
          <Table 
            columns={columns} 
            dataSource={getFilteredPosts()} 
            rowKey="id"
            pagination={{ 
              pageSize: 10,
              showTotal: total => `共 ${total} 条记录`
            }}
          />
        </Col>
      </Row>
      
      {/* 举报详情模态框 */}
      <Modal
        title="举报详情"
        visible={reportDetailVisible}
        onCancel={() => setReportDetailVisible(false)}
        footer={[
          <Button key="reject" onClick={() => handleResolveReport(currentPost, 'reject')}>
            拒绝举报
          </Button>,
          <Button key="approve" type="primary" danger onClick={() => handleResolveReport(currentPost, 'approve')}>
            删除帖子
          </Button>
        ]}
      >
        {currentPost && (
          <div>
            <p><strong>帖子标题：</strong>{currentPost.title}</p>
            <p><strong>作者：</strong>{currentPost.author}（{currentPost.authorClass}）</p>
            <p><strong>发布时间：</strong>{currentPost.createTime}</p>
            <p><strong>举报原因：</strong>{currentPost.reportReason}</p>
            <div style={{ marginTop: 16 }}>
              <Button type="link" onClick={() => handleViewPost(currentPost.id)}>
                查看完整帖子
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherForum; 