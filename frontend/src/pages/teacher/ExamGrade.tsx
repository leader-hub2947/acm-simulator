import React from 'react';
import { Typography, Card } from 'antd';
import { useParams } from 'react-router-dom';

const { Title } = Typography;

const ExamGrade: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  return (
    <div>
      <Title level={2}>考试批改</Title>
      <Card>
        <p>考试ID: {id}</p>
        <p>这是考试批改页面，将在后续实现</p>
      </Card>
    </div>
  );
};

export default ExamGrade; 