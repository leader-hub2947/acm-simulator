import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Typography, 
  Button, 
  Space, 
  Divider, 
  Avatar, 
  Tag, 
  Tooltip,
  Input,
  Row,
  Col,
  Breadcrumb,
  message
} from 'antd';
import { 
  LikeOutlined, 
  LikeFilled,
  StarOutlined, 
  StarFilled, 
  ShareAltOutlined, 
  MessageOutlined,
  EyeOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import CommentItem from '../../components/CommentItem';
import '../../assets/css/forum.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// 模拟帖子数据
const mockPost = {
  id: '1',
  title: '如何高效刷算法题？分享我的 LeetCode 学习经验',
  content: `
    # 我的算法学习之路
    
    大家好，我是一名大三学生，想分享一下我从零基础到算法能力提升的经验。
    
    ## 学习路线
    
    1. **打好基础**：首先要掌握基本的数据结构，如数组、链表、栈、队列、树和图等。
    
    2. **分类学习**：按照算法类型进行针对性学习，比如：
       - 排序算法
       - 搜索算法
       - 动态规划
       - 贪心算法
       - 回溯算法
       - 分治法
    
    3. **刷题策略**：
       - 从简单题开始，逐渐增加难度
       - 同一类型题目集中攻克
       - 重复练习，巩固记忆
       - 参考他人解法，学习多种思路
    
    ## 实用技巧
    
    1. **时间管理**：每天固定时间刷题，保持习惯
    2. **做好笔记**：记录解题思路和关键点
    3. **复盘总结**：定期回顾做过的题，加深理解
    
    ## 推荐资源
    
    1. LeetCode题解网站
    2. 《算法导论》经典教材
    3. 算法可视化网站
    
    希望我的经验能对大家有所帮助，欢迎在评论区交流讨论！
  `,
  author: '算法达人',
  authorAvatar: '',
  createTime: '2023-06-15 14:30',
  updateTime: '2023-06-15 16:45',
  views: 1250,
  likes: 78,
  comments: 23,
  tags: ['算法', 'LeetCode', '学习经验']
};

// 模拟评论数据
const mockComments = [
  {
    id: '101',
    author: '编程新手',
    authorAvatar: '',
    content: '感谢分享！请问对于零基础的人来说，从哪类题目开始比较好？',
    datetime: '2023-06-15 15:10',
    likes: 12,
    dislikes: 0,
    children: [
      {
        id: '101-1',
        author: '算法达人',
        authorAvatar: '',
        content: '建议从数组和字符串的简单题开始，LeetCode上有标记难度，可以先做Easy的题目。熟悉基本操作后再尝试链表、栈、队列等数据结构。',
        datetime: '2023-06-15 15:20',
        likes: 8,
        dislikes: 0,
      }
    ]
  },
  {
    id: '102',
    author: '竞赛选手',
    authorAvatar: '',
    content: '博主的学习路线很清晰，我也是这样学的。补充一点，参加一些线上比赛也是提高算法能力的好方法，比如LeetCode周赛、Codeforces比赛等。',
    datetime: '2023-06-15 16:05',
    likes: 15,
    dislikes: 1,
    children: []
  },
  {
    id: '103',
    author: '面试备战生',
    authorAvatar: '',
    content: '请问博主有没有针对面试的刷题建议？哪些算法在面试中出现频率比较高？',
    datetime: '2023-06-15 17:22',
    likes: 10,
    dislikes: 0,
    children: []
  }
];

const ForumPostDetail: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState(mockPost);
  const [comments, setComments] = useState(mockComments);
  const [liked, setLiked] = useState(false);
  const [starred, setStarred] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  
  // 模拟加载数据
  useEffect(() => {
    // 在实际应用中，这里会根据postId从后端API获取数据
    // 这里仅使用模拟数据
  }, [postId]);
  
  const handleLike = () => {
    setLiked(!liked);
    setPost({
      ...post,
      likes: liked ? post.likes - 1 : post.likes + 1
    });
  };
  
  const handleStar = () => {
    setStarred(!starred);
    message.success(starred ? '已取消收藏' : '收藏成功');
  };
  
  const handleShare = () => {
    // 实际应用中可以实现分享功能
    message.success('分享链接已复制到剪贴板');
  };
  
  const handleCommentSubmit = () => {
    if (!commentContent.trim()) {
      message.warning('评论内容不能为空');
      return;
    }
    
    const newComment = {
      id: `${Date.now()}`,
      author: localStorage.getItem('username') || '当前用户',
      authorAvatar: '',
      content: commentContent,
      datetime: new Date().toLocaleString(),
      likes: 0,
      dislikes: 0,
      children: []
    };
    
    setComments([newComment, ...comments]);
    setPost({
      ...post,
      comments: post.comments + 1
    });
    setCommentContent('');
    message.success('评论发表成功');
  };
  
  const handleReply = (content: string, commentId: string) => {
    const newComments = comments.map(comment => {
      if (comment.id === commentId) {
        const newReply = {
          id: `${comment.id}-${comment.children.length + 1}`,
          author: localStorage.getItem('username') || '当前用户',
          authorAvatar: '',
          content,
          datetime: new Date().toLocaleString(),
          likes: 0,
          dislikes: 0,
        };
        return {
          ...comment,
          children: [...comment.children, newReply]
        };
      } else {
        return comment;
      }
    });
    
    setComments(newComments);
    setPost({
      ...post,
      comments: post.comments + 1
    });
    message.success('回复成功');
  };
  
  const handleCommentLike = (commentId: string) => {
    // 实际应用中这里会调用API
    console.log('Like comment:', commentId);
  };
  
  const handleCommentDislike = (commentId: string) => {
    // 实际应用中这里会调用API
    console.log('Dislike comment:', commentId);
  };
  
  const handleDeleteComment = (commentId: string) => {
    // 仅管理员和教师可以删除评论
    message.success('评论已删除');
    const filteredComments = comments.filter(comment => comment.id !== commentId);
    setComments(filteredComments);
    setPost({
      ...post,
      comments: post.comments - 1
    });
  };

  return (
    <div className="forum-container">
      <Row>
        <Col span={24}>
          <Breadcrumb style={{ marginBottom: 16 }}>
            <Breadcrumb.Item>
              <Link to="/forum">
                <ArrowLeftOutlined /> 返回论坛
              </Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>帖子详情</Breadcrumb.Item>
          </Breadcrumb>
          
          <div className="post-detail-header">
            <Title level={3}>{post.title}</Title>
            <Space size={[0, 8]} wrap style={{ marginBottom: 16 }}>
              {post.tags.map(tag => (
                <Tag color="blue" key={tag}>{tag}</Tag>
              ))}
            </Space>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <Avatar size="small">{post.author.charAt(0)}</Avatar>
                <Text strong>{post.author}</Text>
                <Text type="secondary">发布于 {post.createTime}</Text>
                {post.updateTime !== post.createTime && (
                  <Text type="secondary">编辑于 {post.updateTime}</Text>
                )}
              </Space>
              
              <Space>
                <Space size="small">
                  <EyeOutlined />
                  <Text type="secondary">{post.views}</Text>
                </Space>
                <Space size="small">
                  <MessageOutlined />
                  <Text type="secondary">{post.comments}</Text>
                </Space>
              </Space>
            </div>
          </div>
          
          <div className="post-content">
            <Paragraph>
              {post.content.split('\n').map((line, index) => {
                if (line.startsWith('#')) {
                  return <Title level={line.startsWith('##') ? 4 : 3} key={index}>{line.replace(/^#+ /, '')}</Title>;
                } else if (line.startsWith('- ') || line.startsWith('* ')) {
                  return <div key={index}>• {line.substring(2)}</div>;
                } else if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ')) {
                  const num = line.match(/^(\d+)\./)?.[1] || '';
                  return <div key={index}>{num}. {line.substring(num.length + 2)}</div>;
                } else if (line.trim() === '') {
                  return <br key={index} />;
                } else {
                  return <div key={index}>{line}</div>;
                }
              })}
            </Paragraph>
          </div>
          
          <div className="post-footer">
            <Space size="large">
              <Button 
                type={liked ? "primary" : "default"}
                icon={liked ? <LikeFilled /> : <LikeOutlined />}
                onClick={handleLike}
              >
                {liked ? '已赞' : '赞'} ({post.likes})
              </Button>
              <Button 
                icon={starred ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                onClick={handleStar}
              >
                收藏
              </Button>
              <Button icon={<ShareAltOutlined />} onClick={handleShare}>
                分享
              </Button>
            </Space>
          </div>
          
          <Divider orientation="left">{post.comments} 条评论</Divider>
          
          <div className="reply-editor">
            <div style={{ padding: 16 }}>
              <TextArea 
                rows={4} 
                value={commentContent}
                onChange={e => setCommentContent(e.target.value)}
                placeholder="写下你的评论..."
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Button type="primary" onClick={handleCommentSubmit}>
                  发表评论
                </Button>
              </div>
            </div>
          </div>
          
          <div className="comment-list">
            {comments.map(comment => (
              <CommentItem
                key={comment.id}
                commentId={comment.id}
                author={comment.author}
                authorAvatar={comment.authorAvatar}
                content={comment.content}
                datetime={comment.datetime}
                likes={comment.likes}
                dislikes={comment.dislikes}
                onReply={handleReply}
                onLike={handleCommentLike}
                onDislike={handleCommentDislike}
                userRole="student"
              >
                {comment.children.map(reply => (
                  <CommentItem
                    key={reply.id}
                    commentId={reply.id}
                    author={reply.author}
                    authorAvatar={reply.authorAvatar}
                    content={reply.content}
                    datetime={reply.datetime}
                    likes={reply.likes}
                    dislikes={reply.dislikes}
                    userRole="student"
                  />
                ))}
              </CommentItem>
            ))}
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default ForumPostDetail; 