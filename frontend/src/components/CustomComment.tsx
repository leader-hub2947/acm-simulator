import React from 'react';
import { Avatar, Space, Tooltip } from 'antd';

interface CustomCommentProps {
  actions?: React.ReactNode[];
  author?: React.ReactNode;
  avatar?: React.ReactNode;
  content?: React.ReactNode;
  datetime?: React.ReactNode;
  children?: React.ReactNode;
}

const CustomComment: React.FC<CustomCommentProps> = ({
  actions,
  author,
  avatar,
  content,
  datetime,
  children,
}) => {
  return (
    <div className="custom-comment">
      <div className="custom-comment-inner">
        <div className="custom-comment-avatar">
          {avatar}
        </div>
        <div className="custom-comment-content">
          <div className="custom-comment-content-author">
            <span className="custom-comment-content-author-name">{author}</span>
            {datetime && (
              <span className="custom-comment-content-author-time">
                {datetime}
              </span>
            )}
          </div>
          <div className="custom-comment-content-detail">
            {content}
          </div>
          {actions && actions.length > 0 && (
            <ul className="custom-comment-actions">
              {actions.map((action, index) => (
                <li key={`action-${index}`}>{action}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {children && (
        <div className="custom-comment-nested">
          {children}
        </div>
      )}
    </div>
  );
};

export default CustomComment; 