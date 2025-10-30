import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Row,
  Col,
  Button,
  Space,
  Tag,
  Progress,
  Affix,
  message,
  Modal,
  Radio,
  Checkbox,
  Form,
  Input,
  Divider,
  Tabs,
  Statistic,
  Alert,
} from 'antd';
import {
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  SaveOutlined,
  LeftOutlined,
  RightOutlined,
  MenuOutlined,
  FileTextOutlined,
  CodeOutlined,
} from '@ant-design/icons';
import CodeEditor from '../../components/CodeEditor';
import '../../assets/css/exam.css';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Countdown } = Statistic;
const { confirm } = Modal;

// 问题类型
type QuestionType = 'single' | 'multiple' | 'coding' | 'essay';

// 问题接口
interface Question {
  id: string;
  type: QuestionType;
  content: string;
  options?: string[];
  answer?: string | string[] | null;
  score: number;
}

// 考试数据接口
interface ExamData {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number; // 分钟
  timeRemaining?: number; // 剩余时间（毫秒）
  totalScore: number;
  passingScore: number;
  questions: Question[];
  status: 'upcoming' | 'in_progress' | 'ended';
  submitted?: boolean;
  result?: {
    score: number;
    correctCount: number;
    wrongCount: number;
    unansweredCount: number;
    submittedAt: string;
    feedback?: string;
  };
}

// 模拟数据
const mockExamData: ExamData = {
  id: '2',
  title: '数据结构与算法练习（一）',
  description: '本次练习主要涵盖数组、链表、栈和队列等基础数据结构的相关知识点，目的是帮助同学们巩固课堂所学内容，提高编程实践能力。',
  startTime: '2023-10-20 10:00',
  endTime: '2023-11-20 23:59',
  duration: 60,
  timeRemaining: 45 * 60 * 1000, // 45分钟
  totalScore: 100,
  passingScore: 60,
  status: 'in_progress',
  questions: [
    {
      id: '1',
      type: 'single',
      content: '以下哪种数据结构适合用于实现队列？',
      options: ['栈', '链表', '二叉搜索树', '散列表'],
      score: 10,
      answer: null,
    },
    {
      id: '2',
      type: 'multiple',
      content: '关于数组的特性，以下哪些描述是正确的？',
      options: [
        '数组支持O(1)时间复杂度的随机访问',
        '数组在内存中是连续存储的',
        '数组的长度可以动态增长',
        '数组适合频繁在中间位置插入和删除元素'
      ],
      score: 15,
      answer: null,
    },
    {
      id: '3',
      type: 'essay',
      content: '请简述链表与数组的区别，并分析它们各自适用的场景。',
      score: 25,
      answer: null,
    },
    {
      id: '4',
      type: 'coding',
      content: '请实现一个函数，将一个单链表反转，并返回反转后的链表的头结点。\n\n链表结构定义如下：\n```\nclass ListNode {\n    int val;\n    ListNode next;\n    ListNode(int x) { val = x; }\n}\n```',
      score: 50,
      answer: null,
    }
  ]
};

const StudentExamDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [isExamEnded, setIsExamEnded] = useState(false);
  
  // 模拟加载考试数据
  useEffect(() => {
    // 实际项目中应该从API获取考试数据
    setExamData(mockExamData);
    
    // 如果有保存的答案，加载它们
    const savedAnswers = localStorage.getItem(`exam_answers_${id}`);
    if (savedAnswers) {
      setAnswers(JSON.parse(savedAnswers));
    }
    
    // 定期自动保存
    const autoSaveInterval = setInterval(() => {
      if (Object.keys(answers).length > 0) {
        saveAnswers();
      }
    }, 30000); // 每30秒自动保存一次
    
    return () => clearInterval(autoSaveInterval);
  }, [id]);
  
  // 保存答案到本地
  const saveAnswers = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      localStorage.setItem(`exam_answers_${id}`, JSON.stringify(answers));
      setSaveStatus('saved');
      message.success('答案已自动保存');
    }, 800);
  };
  
  // 处理答案变更
  const handleAnswerChange = (questionId: string, value: any) => {
    setSaveStatus('unsaved');
    setAnswers({
      ...answers,
      [questionId]: value
    });
  };
  
  // 处理考试提交
  const handleSubmit = () => {
    // 实际项目中应该将答案提交到服务器
    message.success('考试已成功提交');
    setShowConfirmSubmit(false);
    
    // 模拟结果返回
    setTimeout(() => {
      // 清除本地存储的答案
      localStorage.removeItem(`exam_answers_${id}`);
      
      if (examData) {
        setExamData({
          ...examData,
          submitted: true,
          result: {
            score: 85,
            correctCount: 3,
            wrongCount: 1,
            unansweredCount: 0,
            submittedAt: new Date().toLocaleString(),
            feedback: '整体表现良好，但需要加强对数组与链表的区别理解。'
          }
        });
      }
    }, 1500);
  };
  
  // 处理考试结束
  const handleExamTimeout = () => {
    setIsExamEnded(true);
    Modal.warning({
      title: '考试时间已结束',
      content: '您的考试时间已到，系统将自动提交您已完成的答案。',
      okText: '确定',
      onOk: () => {
        handleSubmit();
      }
    });
  };
  
  // 导航到下一题
  const goToNextQuestion = () => {
    if (examData && currentQuestionIndex < examData.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  // 导航到上一题
  const goToPrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  // 渲染题目内容
  const renderQuestion = () => {
    if (!examData) return null;
    
    const question = examData.questions[currentQuestionIndex];
    
    switch (question.type) {
      case 'single':
        return (
          <div>
            <Paragraph>
              <strong>{currentQuestionIndex + 1}. {question.content}</strong>
              <Tag color="blue" style={{ marginLeft: 8 }}>单选题</Tag>
              <Tag color="green" style={{ marginLeft: 8 }}>{question.score}分</Tag>
            </Paragraph>
            <Radio.Group 
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              value={answers[question.id]}
              disabled={examData.submitted || isExamEnded}
            >
              {question.options?.map((option, index) => (
                <Radio 
                  key={index} 
                  value={index}
                  style={{ display: 'block', marginBottom: 12 }}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </Radio>
              ))}
            </Radio.Group>
          </div>
        );
      
      case 'multiple':
        return (
          <div>
            <Paragraph>
              <strong>{currentQuestionIndex + 1}. {question.content}</strong>
              <Tag color="purple" style={{ marginLeft: 8 }}>多选题</Tag>
              <Tag color="green" style={{ marginLeft: 8 }}>{question.score}分</Tag>
            </Paragraph>
            <Checkbox.Group
              onChange={(checkedValues) => handleAnswerChange(question.id, checkedValues)}
              value={answers[question.id] || []}
              disabled={examData.submitted || isExamEnded}
            >
              {question.options?.map((option, index) => (
                <Checkbox 
                  key={index} 
                  value={index}
                  style={{ display: 'block', marginBottom: 12 }}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </div>
        );
      
      case 'essay':
        return (
          <div>
            <Paragraph>
              <strong>{currentQuestionIndex + 1}. {question.content}</strong>
              <Tag color="orange" style={{ marginLeft: 8 }}>问答题</Tag>
              <Tag color="green" style={{ marginLeft: 8 }}>{question.score}分</Tag>
            </Paragraph>
            <Form.Item>
              <TextArea
                rows={10}
                placeholder="请在此输入您的答案..."
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                disabled={examData.submitted || isExamEnded}
              />
            </Form.Item>
          </div>
        );
      
      case 'coding':
        return (
          <div>
            <Paragraph>
              <strong>{currentQuestionIndex + 1}. {question.content}</strong>
              <Tag color="red" style={{ marginLeft: 8 }}>编程题</Tag>
              <Tag color="green" style={{ marginLeft: 8 }}>{question.score}分</Tag>
            </Paragraph>
            <div style={{ marginTop: 16 }}>
              <CodeEditor
                initialCode={answers[question.id] || '// 请在此编写代码\n'}
                language="java"
                readOnly={examData.submitted || isExamEnded}
                onSave={(code) => {
                  handleAnswerChange(question.id, code);
                  saveAnswers();
                }}
              />
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };
  
  // 渲染考试结果
  const renderExamResult = () => {
    if (!examData || !examData.result) return null;
    
    const { result } = examData;
    const isPassed = result.score >= examData.passingScore;
    
    return (
      <Card className="exam-result-card">
        <Row gutter={[16, 16]} align="middle">
          <Col span={24} className="text-center">
            <Title level={2}>
              考试结果
              {isPassed ? (
                <CheckCircleOutlined style={{ color: '#52c41a', marginLeft: 8 }} />
              ) : (
                <ExclamationCircleOutlined style={{ color: '#f5222d', marginLeft: 8 }} />
              )}
            </Title>
            <Paragraph>提交时间: {result.submittedAt}</Paragraph>
          </Col>
          
          <Col span={24} className="text-center">
            <div className="score-circle">
              <Progress
                type="circle"
                percent={Math.round((result.score / examData.totalScore) * 100)}
                format={() => (
                  <div>
                    <div className="big-score">{result.score}</div>
                    <div className="small-text">分</div>
                  </div>
                )}
                width={160}
                status={isPassed ? 'success' : 'exception'}
              />
            </div>
          </Col>
          
          <Col span={8} className="text-center">
            <Statistic
              title="正确题数"
              value={result.correctCount}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
              suffix={`/${examData.questions.length}`}
            />
          </Col>
          <Col span={8} className="text-center">
            <Statistic
              title="错误题数"
              value={result.wrongCount}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ExclamationCircleOutlined />}
              suffix={`/${examData.questions.length}`}
            />
          </Col>
          <Col span={8} className="text-center">
            <Statistic
              title="未答题数"
              value={result.unansweredCount}
              prefix={<FileTextOutlined />}
              suffix={`/${examData.questions.length}`}
            />
          </Col>
          
          {result.feedback && (
            <Col span={24}>
              <Alert
                message="教师反馈"
                description={result.feedback}
                type="info"
                showIcon
                style={{ marginTop: 16 }}
              />
            </Col>
          )}
          
          <Col span={24} className="text-center" style={{ marginTop: 16 }}>
            <Space>
              <Button 
                type="primary" 
                onClick={() => setCurrentQuestionIndex(0)}
              >
                查看试题详情
              </Button>
              <Button onClick={() => navigate('/student/exam')}>
                返回考试列表
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>
    );
  };
  
  if (!examData) {
    return <div>加载中...</div>;
  }
  
  // 如果考试已提交且有结果，显示结果页面
  if (examData.submitted && examData.result) {
    return (
      <div className="exam-container">
        <Title level={2}>{examData.title}</Title>
        
        <Tabs defaultActiveKey="result">
          <TabPane tab="考试结果" key="result">
            {renderExamResult()}
          </TabPane>
          <TabPane tab="试题详情" key="questions">
            <Card>
              <div className="question-navigation">
                <Space>
                  <Button 
                    type="primary"
                    icon={<LeftOutlined />}
                    onClick={goToPrevQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    上一题
                  </Button>
                  <Button 
                    type="primary"
                    onClick={goToNextQuestion}
                    disabled={currentQuestionIndex === examData.questions.length - 1}
                  >
                    下一题 <RightOutlined />
                  </Button>
                  <span>
                    {currentQuestionIndex + 1} / {examData.questions.length}
                  </span>
                </Space>
              </div>
              
              <Divider />
              
              {renderQuestion()}
            </Card>
          </TabPane>
        </Tabs>
      </div>
    );
  }
  
  return (
    <div className="exam-container">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={3}>{examData.title}</Title>
            <Paragraph>{examData.description}</Paragraph>
            <Row>
              <Col span={8}>
                <Text strong>总分: </Text>
                <Text>{examData.totalScore}分</Text>
              </Col>
              <Col span={8}>
                <Text strong>及格分: </Text>
                <Text>{examData.passingScore}分</Text>
              </Col>
              <Col span={8}>
                <Text strong>题目数: </Text>
                <Text>{examData.questions.length}道</Text>
              </Col>
            </Row>
          </Card>
        </Col>
        
        <Col span={24}>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={6} lg={6}>
              <Affix offsetTop={16}>
                <Card title="题目导航" className="question-nav-card">
                  <div className="question-nav-list">
                    {examData.questions.map((q, index) => {
                      const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== '';
                      let status = "default";
                      if (index === currentQuestionIndex) {
                        status = "processing";
                      } else if (isAnswered) {
                        status = "success";
                      }
                      
                      return (
                        <Button
                          key={q.id}
                          type={index === currentQuestionIndex ? "primary" : "default"}
                          className={`question-nav-item ${isAnswered ? 'answered' : ''}`}
                          onClick={() => setCurrentQuestionIndex(index)}
                          icon={
                            q.type === 'single' ? <MenuOutlined /> :
                            q.type === 'multiple' ? <MenuOutlined /> :
                            q.type === 'essay' ? <FileTextOutlined /> :
                            <CodeOutlined />
                          }
                        >
                          {index + 1}
                        </Button>
                      );
                    })}
                  </div>
                  
                  <div className="exam-actions">
                    <Button
                      type="primary"
                      block
                      onClick={() => setShowConfirmSubmit(true)}
                      disabled={isExamEnded}
                    >
                      提交考试
                    </Button>
                    
                    <Button 
                      block 
                      icon={<SaveOutlined />}
                      onClick={saveAnswers}
                      loading={saveStatus === 'saving'}
                      style={{ marginTop: 12 }}
                      disabled={saveStatus === 'saved' || isExamEnded}
                    >
                      {saveStatus === 'saved' ? '已保存' : saveStatus === 'saving' ? '保存中...' : '保存答案'}
                    </Button>
                    
                    <div className="time-remaining" style={{ marginTop: 16 }}>
                      <Text type="secondary">剩余时间:</Text>
                      <Countdown 
                        value={Date.now() + (examData.timeRemaining || 0)}
                        format="HH:mm:ss"
                        onFinish={handleExamTimeout}
                      />
                    </div>
                  </div>
                </Card>
              </Affix>
            </Col>
            
            <Col xs={24} sm={24} md={18} lg={18}>
              <Card>
                <div className="question-navigation">
                  <Space>
                    <Button 
                      type="primary"
                      icon={<LeftOutlined />}
                      onClick={goToPrevQuestion}
                      disabled={currentQuestionIndex === 0}
                    >
                      上一题
                    </Button>
                    <Button 
                      type="primary"
                      onClick={goToNextQuestion}
                      disabled={currentQuestionIndex === examData.questions.length - 1}
                    >
                      下一题 <RightOutlined />
                    </Button>
                    <span>
                      {currentQuestionIndex + 1} / {examData.questions.length}
                    </span>
                  </Space>
                  
                  <Space>
                    <ClockCircleOutlined />
                    <Countdown 
                      value={Date.now() + (examData.timeRemaining || 0)}
                      format="HH:mm:ss"
                    />
                  </Space>
                </div>
                
                <Divider />
                
                {renderQuestion()}
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
      
      {/* 提交确认弹窗 */}
      <Modal
        title="确认提交"
        visible={showConfirmSubmit}
        onCancel={() => setShowConfirmSubmit(false)}
        onOk={handleSubmit}
        okText="确认提交"
        cancelText="取消"
      >
        <p>您确定要提交本次考试吗？提交后将无法再修改答案。</p>
        <p>
          <Text type="warning">
            <ExclamationCircleOutlined /> 您还有 
            {examData.questions.filter((q, i) => !answers[q.id]).length} 
            道题目未作答。
          </Text>
        </p>
      </Modal>
    </div>
  );
};

export default StudentExamDetail; 