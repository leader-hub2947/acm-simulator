import React from 'react';
import { Card, Avatar, Space, Tag, Typography, Tooltip } from 'antd';
import { LikeOutlined, MessageOutlined, EyeOutlined, StarOutlined, StarFilled } from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Text, Title } = Typography;

interface PostItemProps {
  id: string;
  title: string;
  author: string;
  authorAvatar?: string;
  createTime: string;
  views: number;
  likes: number;
  comments: number;
  tags: string[];
  isTop?: boolean;
  isHot?: boolean;
  isStarred?: boolean;
  onStar?: (id: string, starred: boolean) => void;
  preview?: string;
}

const PostItem: React.FC<PostItemProps> = ({
  id,
  title,
  author,
  authorAvatar,
  createTime,
  views,
  likes,
  comments,
  tags,
  isTop = false,
  isHot = false,
  isStarred = false,
  onStar,
  preview,
}) => {
  return (
    <Card 
      hoverable 
      className="post-item" 
      style={{ marginBottom: 16 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Space direction="vertical" size={4} style={{ flex: 1 }}>
          <Space align="center">
            {isTop && <Tag color="red">置顶</Tag>}
            {isHot && <Tag color="orange">热门</Tag>}
            <Link to={`/forum/post/${id}`}>
              <Title level={5} style={{ margin: 0 }}>{title}</Title>
            </Link>
          </Space>
          
          {preview && (
            <Text type="secondary" ellipsis style={{ marginBottom: 8 }}>
              {preview}
            </Text>
          )}
          
          <Space wrap size={[0, 8]}>
            {tags.map(tag => (
              <Tag key={tag} color="blue">{tag}</Tag>
            ))}
          </Space>
        </Space>
        
        {onStar && (
          <Tooltip title={isStarred ? "取消收藏" : "收藏"}>
            <div onClick={(e) => {
              e.stopPropagation();
              onStar(id, !isStarred);
            }} style={{ cursor: 'pointer', padding: '8px' }}>
              {isStarred ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
            </div>
          </Tooltip>
        )}
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, alignItems: 'center' }}>
        <Space>
          <Avatar src={authorAvatar} size="small">{author.charAt(0)}</Avatar>
          <Text type="secondary">{author}</Text>
          <Text type="secondary">{createTime}</Text>
        </Space>
        
        <Space size="large">
          <Space size="small">
            <EyeOutlined />
            <Text type="secondary">{views}</Text>
          </Space>
          <Space size="small">
            <LikeOutlined />
            <Text type="secondary">{likes}</Text>
          </Space>
          <Space size="small">
            <MessageOutlined />
            <Text type="secondary">{comments}</Text>
          </Space>
        </Space>
      </div>
    </Card>
  );
};

export default PostItem; 