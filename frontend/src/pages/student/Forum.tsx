import React, { useState } from 'react';
import { Row, Col, Input, Button, Select, Tabs, Tag, List, Space, Typography, Divider } from 'antd';
import { PlusOutlined, FireOutlined, StarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import PostItem from '../../components/PostItem';
import '../../assets/css/forum.css';

const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

// 模拟数据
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

const mockTags = [
  'C++', 'Java', 'Python', 'JavaScript', 'SQL', '动态规划', '贪心算法', 
  '图论', '数组', '字符串', '树', 'ACM', '蓝桥杯'
];

const mockPosts = [
  {
    id: '1',
    title: '如何高效刷算法题？分享我的 LeetCode 学习经验',
    author: '算法达人',
    authorAvatar: '',
    createTime: '2023-06-15 14:30',
    views: 1250,
    likes: 78,
    comments: 23,
    tags: ['算法', 'LeetCode', '学习经验'],
    isTop: true,
    isHot: true,
    preview: '从初学者到算法高手，我用了一年时间刷了500道题，这里分享我的学习方法和心得...'
  },
  {
    id: '2',
    title: '数据结构学习路线图 - 从入门到精通',
    author: '学习指南',
    authorAvatar: '',
    createTime: '2023-06-14 09:15',
    views: 986,
    likes: 65,
    comments: 18,
    tags: ['数据结构', '学习路线'],
    isHot: true,
    preview: '本文整理了一份完整的数据结构学习路线图，从基础的数组链表到高级的图论算法，循序渐进...'
  },
  {
    id: '3',
    title: '参加蓝桥杯比赛的经验与技巧',
    author: '比赛选手',
    authorAvatar: '',
    createTime: '2023-06-10 16:45',
    views: 754,
    likes: 42,
    comments: 15,
    tags: ['蓝桥杯', '比赛', '经验分享'],
    preview: '作为一名参加过三届蓝桥杯的选手，我想分享一些备赛和比赛中的经验技巧...'
  },
  {
    id: '4',
    title: '动态规划问题解析 - 从基础到进阶',
    author: 'DP专家',
    authorAvatar: '',
    createTime: '2023-06-08 11:20',
    views: 1102,
    likes: 87,
    comments: 31,
    tags: ['动态规划', '算法', '进阶'],
    preview: '动态规划是算法竞赛和面试中的重点，本文从基础概念开始，通过实例逐步讲解DP的思路...'
  },
  {
    id: '5',
    title: 'Web开发学习资源整理',
    author: '前端达人',
    authorAvatar: '',
    createTime: '2023-06-05 18:10',
    views: 632,
    likes: 29,
    comments: 14,
    tags: ['Web开发', '资源', 'JavaScript'],
    preview: '整理了一些Web开发的优质学习资源，包括视频教程、文档和项目实战...'
  }
];

const mockHotTopics = [
  { id: '1', title: '算法竞赛如何高效备战？', views: 2103 },
  { id: '2', title: '数据结构与算法面试技巧', views: 1876 },
  { id: '3', title: '如何从零开始学习编程？', views: 1654 },
  { id: '4', title: '那些年我踩过的编程坑', views: 1543 },
  { id: '5', title: '程序员必备技能大盘点', views: 1432 }
];

const StudentForum: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [starredPosts, setStarredPosts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('latest');
  
  const handleStar = (id: string, starred: boolean) => {
    if (starred) {
      setStarredPosts([...starredPosts, id]);
    } else {
      setStarredPosts(starredPosts.filter(postId => postId !== id));
    }
  };
  
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    // 实际应用中这里会调用API搜索
  };
  
  const handleCreatePost = () => {
    navigate('/forum/create');
  };
  
  const filterPosts = () => {
    let filteredPosts = [...mockPosts];
    
    // 根据分类筛选
    if (selectedCategory !== 'all') {
      filteredPosts = filteredPosts.filter(post => 
        post.tags.some(tag => tag.toLowerCase().includes(selectedCategory))
      );
    }
    
    // 根据搜索关键词筛选
    if (searchQuery) {
      filteredPosts = filteredPosts.filter(post => 
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        post.preview?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // 根据Tab排序
    switch (activeTab) {
      case 'latest':
        filteredPosts.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime());
        break;
      case 'hot':
        filteredPosts.sort((a, b) => b.views - a.views);
        break;
      case 'starred':
        filteredPosts = filteredPosts.filter(post => starredPosts.includes(post.id));
        break;
      default:
        break;
    }
    
    return filteredPosts;
  };

  return (
    <div className="forum-container">
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={24} md={24} lg={18} xl={18}>
          <div className="forum-header">
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Title level={4}>程序设计与学习论坛</Title>
              </Col>
              <Col xs={24} sm={24} md={12} lg={12} xl={12} style={{ textAlign: 'right' }}>
                <Space>
                  <Search 
                    placeholder="搜索帖子" 
                    onSearch={handleSearch} 
                    style={{ width: 200 }} 
                  />
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleCreatePost}>
                    发布帖子
                  </Button>
                </Space>
              </Col>
            </Row>
            
            <Row style={{ marginTop: 16 }}>
              <Col span={24}>
                <Select 
                  value={selectedCategory} 
                  onChange={setSelectedCategory} 
                  style={{ width: 120 }}
                >
                  {mockCategories.map(category => (
                    <Option key={category.id} value={category.id}>{category.name}</Option>
                  ))}
                </Select>
              </Col>
            </Row>
          </div>
          
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane 
              tab={
                <span>
                  <ClockCircleOutlined />
                  最新
                </span>
              } 
              key="latest"
            />
            <TabPane 
              tab={
                <span>
                  <FireOutlined />
                  热门
                </span>
              } 
              key="hot"
            />
            <TabPane 
              tab={
                <span>
                  <StarOutlined />
                  收藏
                </span>
              } 
              key="starred"
            />
          </Tabs>
          
          <div className="post-list">
            {filterPosts().map(post => (
              <PostItem
                key={post.id}
                id={post.id}
                title={post.title}
                author={post.author}
                authorAvatar={post.authorAvatar}
                createTime={post.createTime}
                views={post.views}
                likes={post.likes}
                comments={post.comments}
                tags={post.tags}
                isTop={post.isTop}
                isHot={post.isHot}
                isStarred={starredPosts.includes(post.id)}
                onStar={handleStar}
                preview={post.preview}
              />
            ))}
            
            {filterPosts().length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Text type="secondary">暂无帖子</Text>
              </div>
            )}
          </div>
        </Col>
        
        <Col xs={24} sm={24} md={24} lg={6} xl={6}>
          <div className="forum-sidebar">
            <div className="forum-sidebar-title">热门话题</div>
            <List
              size="small"
              dataSource={mockHotTopics}
              renderItem={item => (
                <List.Item>
                  <Link to={`/forum/post/${item.id}`}>{item.title}</Link>
                  <Text type="secondary">{item.views} 浏览</Text>
                </List.Item>
              )}
            />
          </div>
          
          <div className="forum-sidebar">
            <div className="forum-sidebar-title">热门标签</div>
            <div className="post-tag-cloud">
              <Space size={[0, 8]} wrap>
                {mockTags.map(tag => (
                  <Tag color="blue" key={tag} style={{ cursor: 'pointer' }}>
                    {tag}
                  </Tag>
                ))}
              </Space>
            </div>
          </div>
          
          <div className="forum-sidebar">
            <div className="forum-sidebar-title">论坛统计</div>
            <div>
              <div className="forum-category-item">
                <span>总帖子数</span>
                <span>1,234</span>
              </div>
              <div className="forum-category-item">
                <span>总回复数</span>
                <span>5,678</span>
              </div>
              <div className="forum-category-item">
                <span>论坛会员</span>
                <span>3,456</span>
              </div>
              <div className="forum-category-item">
                <span>今日发帖</span>
                <span>42</span>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default StudentForum; 