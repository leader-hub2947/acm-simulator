import React, { useState } from 'react';
import { Avatar, Tooltip, Typography, Space, Button } from 'antd';
import CustomComment from './CustomComment';
import { LikeOutlined, LikeFilled, DislikeOutlined, DislikeFilled, CommentOutlined } from '@ant-design/icons';
import TextArea from 'antd/lib/input/TextArea';
import '../assets/css/comment.css';

const { Text } = Typography;

interface CommentItemProps {
  author: string;
  authorAvatar?: string;
  content: string;
  datetime: string;
  likes?: number;
  dislikes?: number;
  children?: React.ReactNode;
  onReply?: (content: string, commentId: string) => void;
  onLike?: (commentId: string) => void;
  onDislike?: (commentId: string) => void;
  commentId: string;
  userRole?: 'admin' | 'teacher' | 'student';
  onDelete?: (commentId: string) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({
  author,
  authorAvatar,
  content,
  datetime,
  likes = 0,
  dislikes = 0,
  children,
  onReply,
  onLike,
  onDislike,
  commentId,
  userRole,
  onDelete,
}) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [replyMode, setReplyMode] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const handleLike = () => {
    setLiked(!liked);
    if (disliked) setDisliked(false);
    if (onLike) onLike(commentId);
  };

  const handleDislike = () => {
    setDisliked(!disliked);
    if (liked) setLiked(false);
    if (onDislike) onDislike(commentId);
  };

  const handleSubmitReply = () => {
    if (replyContent.trim() && onReply) {
      onReply(replyContent, commentId);
      setReplyContent('');
      setReplyMode(false);
    }
  };

  const actions = [
    <Tooltip key="like" title="赞同">
      <Space onClick={handleLike} style={{ cursor: 'pointer' }}>
        {liked ? <LikeFilled /> : <LikeOutlined />}
        <span>{liked ? likes + 1 : likes}</span>
      </Space>
    </Tooltip>,
    <Tooltip key="dislike" title="不赞同">
      <Space onClick={handleDislike} style={{ cursor: 'pointer' }}>
        {disliked ? <DislikeFilled /> : <DislikeOutlined />}
        <span>{disliked ? dislikes + 1 : dislikes}</span>
      </Space>
    </Tooltip>,
    <Tooltip key="reply" title="回复">
      <Space onClick={() => setReplyMode(!replyMode)} style={{ cursor: 'pointer' }}>
        <CommentOutlined />
        <span>回复</span>
      </Space>
    </Tooltip>,
  ];

  // 管理员和教师可以删除评论
  if ((userRole === 'admin' || userRole === 'teacher') && onDelete) {
    actions.push(
      <Text key="delete" type="danger" style={{ cursor: 'pointer' }} onClick={() => onDelete(commentId)}>
        删除
      </Text>
    );
  }

  return (
    <CustomComment
      actions={actions}
      author={<Text strong>{author}</Text>}
      avatar={<Avatar src={authorAvatar}>{author.charAt(0)}</Avatar>}
      content={<p>{content}</p>}
      datetime={
        <Tooltip title={datetime}>
          <span>{datetime}</span>
        </Tooltip>
      }
    >
      {replyMode && (
        <div style={{ marginBottom: 16 }}>
          <TextArea 
            rows={2} 
            value={replyContent} 
            onChange={e => setReplyContent(e.target.value)}
            placeholder="写下你的回复..."
          />
          <div style={{ marginTop: 8, textAlign: 'right' }}>
            <Button size="small" onClick={() => setReplyMode(false)} style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button size="small" type="primary" onClick={handleSubmitReply}>
              回复
            </Button>
          </div>
        </div>
      )}
      {children}
    </CustomComment>
  );
};

export default CommentItem; 