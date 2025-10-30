import React, { useState } from 'react';
import { Form, Input, Button, message, Radio, Card, Typography, Spin, Divider } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/global.css';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<'admin' | 'teacher' | 'student'>('student');
  const navigate = useNavigate();

  const onFinish = (values: any) => {
    setLoading(true);
    
    // 模拟登录请求
    setTimeout(() => {
      setLoading(false);
      
      // 根据用户类型跳转到不同的仪表盘
      if (values.username && values.password) {
        localStorage.setItem('userRole', userType);
        localStorage.setItem('username', values.username);
        
        // 根据角色重定向到对应的仪表盘
        switch (userType) {
          case 'admin':
            navigate('/admin/dashboard');
            break;
          case 'teacher':
            navigate('/teacher/dashboard');
            break;
          case 'student':
            navigate('/student/dashboard');
            break;
          default:
            navigate('/student/dashboard');
        }
        
        message.success('登录成功！');
      } else {
        message.error('用户名或密码错误！');
      }
    }, 1000);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-content">
          <div className="login-logo">
            <div className="logo-circle">
              <LoginOutlined style={{ fontSize: 36, color: '#fff' }} />
            </div>
            <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
              程序设计实践与综合管理系统
            </Title>
          </div>
          
          <Card className="login-card" bordered={false}>
            <Spin spinning={loading} tip="登录中...">
              <div className="login-welcome">
                <Title level={3}>欢迎登录</Title>
                <Text type="secondary">请选择您的身份并输入账号密码</Text>
              </div>
              
              <Form
                name="login"
                initialValues={{ remember: true }}
                onFinish={onFinish}
                size="large"
                layout="vertical"
              >
                <Form.Item
                  name="userType"
                  initialValue={userType}
                >
                  <Radio.Group 
                    onChange={(e) => setUserType(e.target.value)} 
                    value={userType}
                    buttonStyle="solid"
                    className="user-type-selector"
                  >
                    <Radio.Button value="student">
                      <UserOutlined /> 学生
                    </Radio.Button>
                    <Radio.Button value="teacher">
                      <UserOutlined /> 教师
                    </Radio.Button>
                    <Radio.Button value="admin">
                      <UserOutlined /> 管理员
                    </Radio.Button>
                  </Radio.Group>
                </Form.Item>

                <Form.Item
                  name="username"
                  rules={[{ required: true, message: '请输入用户名!' }]}
                >
                  <Input 
                    prefix={<UserOutlined className="site-form-item-icon" />} 
                    placeholder="请输入用户名" 
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  rules={[{ required: true, message: '请输入密码!' }]}
                >
                  <Input.Password 
                    prefix={<LockOutlined className="site-form-item-icon" />} 
                    placeholder="请输入密码" 
                    size="large"
                  />
                </Form.Item>

                <Form.Item>
                  <div className="form-footer">
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      className="login-button"
                      loading={loading}
                    >
                      登录
                    </Button>
                  </div>
                </Form.Item>
              </Form>
            </Spin>
          </Card>
          
          <div className="login-footer">
            <Text type="secondary">© 2023 程序设计实践与综合管理系统. 保留所有权利.</Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login; 