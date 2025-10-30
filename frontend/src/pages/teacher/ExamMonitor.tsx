import React from 'react';
import { Typography, Card } from 'antd';
import { useParams } from 'react-router-dom';

const { Title } = Typography;

const ExamMonitor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  return (
    <div>
      <Title level={2}>考试监控</Title>
      <Card>
        <p>考试ID: {id}</p>
        <p>这是考试实时监控页面，将在后续实现</p>
      </Card>
    </div>
  );
};

export default ExamMonitor; 