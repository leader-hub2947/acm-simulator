import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Form, 
  Input, 
  Button, 
  Select, 
  Space, 
  Divider, 
  Row, 
  Col, 
  Card,
  Typography,
  message,
  Breadcrumb,
  Upload
} from 'antd';
import { 
  ArrowLeftOutlined,
  PlusOutlined,
  UploadOutlined,
  CloseOutlined
} from '@ant-design/icons';
import '../../assets/css/forum.css';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// 模拟分类
const mockCategories = [
  { id: 'algorithm', name: '算法' },
  { id: 'datastructure', name: '数据结构' },
  { id: 'web', name: 'Web开发' },
  { id: 'database', name: '数据库' },
  { id: 'ai', name: '人工智能' },
  { id: 'contest', name: '比赛' },
  { id: 'experience', name: '经验分享' }
];

// 模拟标签
const mockTags = [
  'C++', 'Java', 'Python', 'JavaScript', 'SQL', '动态规划', '贪心算法', 
  '图论', '数组', '字符串', '树', 'ACM', '蓝桥杯'
];

const ForumPostCreate: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [customTag, setCustomTag] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  const handleAddCustomTag = () => {
    if (customTag && !selectedTags.includes(customTag)) {
      setSelectedTags([...selectedTags, customTag]);
      setCustomTag('');
    }
  };
  
  const handleRemoveTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };
  
  const handleSelectTag = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag]);
    }
  };
  
  const handleSubmit = (values: any) => {
    // 合并表单值和标签
    const postData = {
      ...values,
      tags: selectedTags,
      author: localStorage.getItem('username') || '当前用户',
      createTime: new Date().toLocaleString()
    };
    
    console.log('Post data:', postData);
    message.success('发布成功，正在跳转...');
    
    // 模拟发布后跳转到论坛首页
    setTimeout(() => {
      navigate('/forum');
    }, 1000);
  };
  
  const handleCancel = () => {
    if (window.confirm('确定要取消发布吗？已编辑的内容将不会保存。')) {
      navigate('/forum');
    }
  };
  
  const handlePreview = () => {
    message.info('预览功能开发中...');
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
            <Breadcrumb.Item>发布帖子</Breadcrumb.Item>
          </Breadcrumb>
          
          <Card>
            <Title level={4}>发布新帖</Title>
            <Divider />
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
            >
              <Form.Item
                name="title"
                label="标题"
                rules={[{ required: true, message: '请输入帖子标题' }]}
              >
                <Input placeholder="请输入帖子标题（5-100个字符）" maxLength={100} />
              </Form.Item>
              
              <Form.Item
                name="category"
                label="分类"
                rules={[{ required: true, message: '请选择帖子分类' }]}
              >
                <Select placeholder="请选择帖子分类">
                  {mockCategories.map(category => (
                    <Option key={category.id} value={category.id}>{category.name}</Option>
                  ))}
                </Select>
              </Form.Item>
              
              <Form.Item label="标签">
                <div style={{ marginBottom: 8 }}>
                  <Space align="center">
                    <Input
                      placeholder="添加自定义标签"
                      value={customTag}
                      onChange={e => setCustomTag(e.target.value)}
                      onPressEnter={handleAddCustomTag}
                      style={{ width: 200 }}
                    />
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCustomTag}>
                      添加
                    </Button>
                  </Space>
                </div>
                
                <div style={{ marginBottom: 16 }}>
                  <Text type="secondary">选择已有标签：</Text>
                  <div style={{ marginTop: 8 }}>
                    <Space size={[0, 8]} wrap>
                      {mockTags.map(tag => (
                        <Button
                          key={tag}
                          size="small"
                          type={selectedTags.includes(tag) ? "primary" : "default"}
                          onClick={() => handleSelectTag(tag)}
                          style={{ margin: '0 8px 8px 0' }}
                        >
                          {tag}
                        </Button>
                      ))}
                    </Space>
                  </div>
                </div>
                
                <div>
                  <Text type="secondary">已选标签：</Text>
                  <div style={{ marginTop: 8 }}>
                    <Space size={[0, 8]} wrap>
                      {selectedTags.map(tag => (
                        <div 
                          key={tag} 
                          style={{ 
                            background: '#f0f0f0', 
                            padding: '4px 8px', 
                            borderRadius: 4,
                            display: 'inline-flex',
                            alignItems: 'center',
                            marginRight: 8,
                            marginBottom: 8
                          }}
                        >
                          {tag}
                          <CloseOutlined 
                            style={{ marginLeft: 4, cursor: 'pointer' }} 
                            onClick={() => handleRemoveTag(tag)}
                          />
                        </div>
                      ))}
                    </Space>
                  </div>
                </div>
              </Form.Item>
              
              <Form.Item
                name="content"
                label="内容"
                rules={[{ required: true, message: '请输入帖子内容' }]}
              >
                <TextArea 
                  placeholder="请输入帖子内容，支持简单的 Markdown 格式" 
                  rows={15}
                  showCount
                  maxLength={10000}
                />
              </Form.Item>
              
              <Form.Item label="附件（可选）">
                <Upload
                  maxCount={3}
                  beforeUpload={() => false} // 阻止自动上传，实际应用中会替换为真实上传逻辑
                >
                  <Button icon={<UploadOutlined />}>上传附件</Button>
                </Upload>
                <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
                  支持 .pdf, .doc, .docx, .zip, .rar, .jpg, .png 格式，单个文件不超过 10MB
                </Text>
              </Form.Item>
              
              <Form.Item>
                <div style={{ textAlign: 'right' }}>
                  <Space>
                    <Button onClick={handleCancel}>
                      取消
                    </Button>
                    <Button onClick={handlePreview}>
                      预览
                    </Button>
                    <Button type="primary" htmlType="submit">
                      发布
                    </Button>
                  </Space>
                </div>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ForumPostCreate; 