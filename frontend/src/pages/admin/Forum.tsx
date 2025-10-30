import React, { useState, Key } from 'react';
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
  Card,
  Statistic,
  Form,
  Divider,
  Typography,
  Switch,
  DatePicker
} from 'antd';
import { 
  PlusOutlined, 
  ExclamationCircleOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  EyeOutlined,
  PushpinOutlined,
  DeleteOutlined,
  EditOutlined,
  StopOutlined,
  FileAddOutlined,
  UserOutlined,
  TeamOutlined,
  CommentOutlined,
  RiseOutlined,
  BarChartOutlined,
  LineChartOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import '../../assets/css/forum.css';
import { Comment } from '@ant-design/compatible';

const { Search } = Input;
const { Option } = Select;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

// 模拟数据
const mockPosts = [
  {
    id: '1',
    title: '如何高效刷算法题？分享我的 LeetCode 学习经验',
    author: '张三',
    authorId: 'student1',
    authorDept: '计算机学院',
    createTime: '2023-06-15 14:30',
    updateTime: '2023-06-15 16:45',
    views: 1250,
    likes: 78,
    comments: 23,
    tags: ['算法', 'LeetCode', '学习经验'],
    category: 'experience',
    status: 'normal', // normal, reported, pinned, blocked
    isTop: true,
    isHot: true
  },
  {
    id: '2',
    title: '数据结构学习路线图 - 从入门到精通',
    author: '李四',
    authorId: 'student2',
    authorDept: '计算机学院',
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
    authorDept: '软件学院',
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
    authorDept: '人工智能学院',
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
    authorDept: '软件学院',
    createTime: '2023-06-05 18:10',
    updateTime: '',
    views: 632,
    likes: 29,
    comments: 14,
    tags: ['Web开发', '资源', 'JavaScript'],
    category: 'web',
    status: 'reported',
    reportReason: '资源链接存在广告'
  },
  {
    id: '6',
    title: '违规内容测试',
    author: '孙八',
    authorId: 'student6',
    authorDept: '信息学院',
    createTime: '2023-06-04 10:05',
    updateTime: '',
    views: 245,
    likes: 5,
    comments: 32,
    tags: ['测试'],
    category: 'other',
    status: 'blocked',
    blockReason: '违反社区规范，发布不当内容'
  }
];

// 模拟分类
const mockCategories = [
  { id: 'algorithm', name: '算法', count: 156, status: 'active' },
  { id: 'datastructure', name: '数据结构', count: 98, status: 'active' },
  { id: 'web', name: 'Web开发', count: 124, status: 'active' },
  { id: 'database', name: '数据库', count: 78, status: 'active' },
  { id: 'ai', name: '人工智能', count: 65, status: 'active' },
  { id: 'contest', name: '比赛', count: 87, status: 'active' },
  { id: 'experience', name: '经验分享', count: 201, status: 'active' },
  { id: 'other', name: '其他', count: 54, status: 'active' }
];

// 统计数据
const mockStats = {
  totalPosts: 863,
  totalUsers: 456,
  totalComments: 2134,
  totalViews: 53641,
  reportedPosts: 15,
  blockedPosts: 8,
  weekIncrease: 87,
  weekIncreaseRate: 23.5,
  mostActiveDept: '计算机学院',
  mostActiveUser: '张三'
};

const AdminForum: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('posts');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reportDetailVisible, setReportDetailVisible] = useState(false);
  const [categoryFormVisible, setCategoryFormVisible] = useState(false);
  const [currentPost, setCurrentPost] = useState<any>(null);
  const [currentCategory, setCurrentCategory] = useState<any>(null);
  const [form] = Form.useForm();
  
  // 帖子管理函数
  const handleViewPost = (postId: string) => {
    navigate(`/forum/post/${postId}`);
  };
  
  const handlePinPost = (post: any) => {
    message.success(`帖子"${post.title}"已${post.isTop ? '取消置顶' : '置顶'}`);
  };
  
  const handleDeletePost = (postId: string) => {
    message.success(`帖子已删除`);
  };
  
  const handleBlockPost = (post: any) => {
    message.success(`帖子"${post.title}"已${post.status === 'blocked' ? '解除屏蔽' : '屏蔽'}`);
  };
  
  const showReportDetail = (post: any) => {
    setCurrentPost(post);
    setReportDetailVisible(true);
  };
  
  const handleResolveReport = (post: any, action: 'approve' | 'reject' | 'block') => {
    if (action === 'approve') {
      message.success(`举报已处理，帖子已被删除`);
    } else if (action === 'block') {
      message.success(`举报已处理，帖子已被屏蔽`);
    } else {
      message.success(`举报已拒绝，帖子恢复正常`);
    }
    setReportDetailVisible(false);
  };
  
  // 分类管理函数
  const showCategoryForm = (category?: any) => {
    setCurrentCategory(category);
    setCategoryFormVisible(true);
    if (category) {
      form.setFieldsValue({
        name: category.name,
        status: category.status === 'active'
      });
    } else {
      form.resetFields();
    }
  };
  
  const handleCategoryFormSubmit = (values: any) => {
    if (currentCategory) {
      message.success(`分类"${values.name}"已更新`);
    } else {
      message.success(`分类"${values.name}"已创建`);
    }
    setCategoryFormVisible(false);
  };
  
  const handleDeleteCategory = (categoryId: string) => {
    message.success(`分类已删除`);
  };
  
  // 过滤和搜索
  const getFilteredPosts = () => {
    let filteredPosts = [...mockPosts];
    
    // 按状态筛选
    if (activeTab === 'reported') {
      filteredPosts = filteredPosts.filter(post => post.status === 'reported');
    } else if (activeTab === 'blocked') {
      filteredPosts = filteredPosts.filter(post => post.status === 'blocked');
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

  // 表格列定义 - 帖子管理
  const postsColumns = [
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
            {record.status === 'blocked' && <Tag color="purple">已屏蔽</Tag>}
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
          <Text type="secondary" style={{ fontSize: 12 }}>{record.authorDept}</Text>
        </Space>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => {
        const cat = mockCategories.find(c => c.id === category);
        return cat ? cat.name : category;
      }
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
        <Space size="middle">
          <Tooltip title="浏览">
            <Space size="small">
              <EyeOutlined />
              <span>{record.views}</span>
            </Space>
          </Tooltip>
          <Tooltip title="点赞">
            <Space size="small">
              <RiseOutlined />
              <span>{record.likes}</span>
            </Space>
          </Tooltip>
          <Tooltip title="评论">
            <Space size="small">
              <CommentOutlined />
              <span>{record.comments}</span>
            </Space>
          </Tooltip>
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
          
          <Tooltip title={record.status === 'blocked' ? "解除屏蔽" : "屏蔽"}>
            <Button 
              type="text" 
              danger={record.status !== 'blocked'}
              icon={<StopOutlined />} 
              onClick={() => handleBlockPost(record)}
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
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];
  
  // 表格列定义 - 分类管理
  const categoriesColumns = [
    {
      title: '分类名称',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '帖子数量',
      dataIndex: 'count',
      key: 'count'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: any) => (
        <Space size="middle">
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => showCategoryForm(record)}
          >
            编辑
          </Button>
          
          <Popconfirm
            title="确定要删除此分类吗？"
            onConfirm={() => handleDeleteCategory(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 图表选项
  const getPostTrendOption = () => {
    return {
      title: {
        text: '帖子发布趋势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '帖子数',
          type: 'line',
          data: [35, 42, 58, 75, 68, 92, 120, 135, 115, 98, 85, 75],
          smooth: true
        }
      ]
    };
  };
  
  const getCategoryDistributionOption = () => {
    return {
      title: {
        text: '分类分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: '帖子数',
          type: 'pie',
          radius: '50%',
          data: mockCategories.map(cat => ({
            name: cat.name,
            value: cat.count
          })),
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
  
  const getUserActivityOption = () => {
    return {
      title: {
        text: '用户活跃度（按学院）',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'value'
      },
      yAxis: {
        type: 'category',
        data: ['计算机学院', '软件学院', '信息学院', '电子学院', '人工智能学院', '数学学院', '物理学院']
      },
      series: [
        {
          name: '发帖数',
          type: 'bar',
          data: [320, 302, 275, 198, 156, 120, 95]
        }
      ]
    };
  };

  return (
    <div className="forum-container">
      <Row gutter={[0, 24]}>
        <Col span={24}>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="帖子管理" key="posts" />
            <TabPane tab="分类管理" key="categories" />
            <TabPane tab="统计分析" key="statistics" />
          </Tabs>
          
          {/* 帖子管理 */}
          {activeTab === 'posts' && (
            <>
              <div className="forum-header">
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title level={4}>论坛帖子管理</Title>
                  </Col>
                  <Col xs={24} sm={24} md={12} lg={12} xl={12} style={{ textAlign: 'right' }}>
                    <Space>
                      <Search 
                        placeholder="搜索帖子" 
                        onSearch={value => setSearchQuery(value)} 
                        style={{ width: 250 }} 
                      />
                      <Select 
                        placeholder="帖子状态" 
                        style={{ width: 120 }}
                        defaultValue="all"
                        onChange={value => setActiveTab(value)}
                      >
                        <Option value="all">全部</Option>
                        <Option value="reported">举报</Option>
                        <Option value="blocked">已屏蔽</Option>
                      </Select>
                      <Select 
                        placeholder="选择分类" 
                        style={{ width: 150 }}
                        defaultValue="all"
                        onChange={value => setSelectedCategory(value)}
                      >
                        <Option value="all">全部分类</Option>
                        {mockCategories.map(category => (
                          <Option key={category.id} value={category.id}>{category.name}</Option>
                        ))}
                      </Select>
                    </Space>
                  </Col>
                </Row>
              </div>
              
              <Table 
                columns={postsColumns} 
                dataSource={getFilteredPosts()} 
                rowKey="id"
                pagination={{ 
                  pageSize: 10,
                  showTotal: total => `共 ${total} 条记录`
                }}
              />
            </>
          )}
          
          {/* 分类管理 */}
          {activeTab === 'categories' && (
            <>
              <div className="forum-header">
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title level={4}>论坛分类管理</Title>
                  </Col>
                  <Col xs={24} sm={24} md={12} lg={12} xl={12} style={{ textAlign: 'right' }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => showCategoryForm()}>
                      添加分类
                    </Button>
                  </Col>
                </Row>
              </div>
              
              <Table 
                columns={categoriesColumns} 
                dataSource={mockCategories} 
                rowKey="id"
                pagination={false}
              />
            </>
          )}
          
          {/* 统计分析 */}
          {activeTab === 'statistics' && (
            <>
              <div className="forum-header">
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title level={4}>论坛数据分析</Title>
                  </Col>
                  <Col xs={24} sm={24} md={12} lg={12} xl={12} style={{ textAlign: 'right' }}>
                    <RangePicker style={{ width: 300 }} />
                  </Col>
                </Row>
              </div>
              
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                  <Card>
                    <Statistic 
                      title="总帖子数" 
                      value={mockStats.totalPosts} 
                      prefix={<BarChartOutlined />} 
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                  <Card>
                    <Statistic 
                      title="总用户数" 
                      value={mockStats.totalUsers} 
                      prefix={<TeamOutlined />} 
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                  <Card>
                    <Statistic 
                      title="总评论数" 
                      value={mockStats.totalComments} 
                      prefix={<CommentOutlined />} 
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                  <Card>
                    <Statistic 
                      title="本周新增帖子" 
                      value={mockStats.weekIncrease} 
                      prefix={<RiseOutlined />} 
                      suffix={`${mockStats.weekIncreaseRate > 0 ? '+' : ''}${mockStats.weekIncreaseRate}%`}
                      valueStyle={{ color: mockStats.weekIncreaseRate > 0 ? '#3f8600' : '#cf1322' }}
                    />
                  </Card>
                </Col>
              </Row>
              
              <Divider />
              
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card title="帖子发布趋势">
                    <ReactECharts option={getPostTrendOption()} style={{ height: 400 }} />
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="分类分布">
                    <ReactECharts option={getCategoryDistributionOption()} style={{ height: 400 }} />
                  </Card>
                </Col>
              </Row>
              
              <Divider />
              
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="用户活跃度分析">
                    <ReactECharts option={getUserActivityOption()} style={{ height: 400 }} />
                  </Card>
                </Col>
              </Row>
              
              <Divider />
              
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="论坛健康度">
                    <Row gutter={[16, 16]}>
                      <Col xs={12} sm={8} md={6}>
                        <Statistic title="举报帖子" value={mockStats.reportedPosts} />
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Statistic title="屏蔽帖子" value={mockStats.blockedPosts} />
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Statistic title="最活跃学院" value={mockStats.mostActiveDept} />
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Statistic title="最活跃用户" value={mockStats.mostActiveUser} />
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>
            </>
          )}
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
          <Button key="block" onClick={() => handleResolveReport(currentPost, 'block')}>
            屏蔽帖子
          </Button>,
          <Button key="approve" type="primary" danger onClick={() => handleResolveReport(currentPost, 'approve')}>
            删除帖子
          </Button>
        ]}
      >
        {currentPost && (
          <div>
            <p><strong>帖子标题：</strong>{currentPost.title}</p>
            <p><strong>作者：</strong>{currentPost.author}（{currentPost.authorDept}）</p>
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
      
      {/* 分类表单模态框 */}
      <Modal
        title={currentCategory ? "编辑分类" : "添加分类"}
        visible={categoryFormVisible}
        onCancel={() => setCategoryFormVisible(false)}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCategoryFormSubmit}
        >
          <Form.Item
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          
          <Form.Item
            name="status"
            label="状态"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminForum; 