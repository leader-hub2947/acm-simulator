import React, { useState } from 'react';
import {
  Typography,
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Switch,
  Select,
  Radio,
  Divider,
  message,
  Row,
  Col,
  Upload,
  Space,
  Table,
  Tag,
  Popconfirm,
  Alert,
  InputNumber,
} from 'antd';
import {
  UploadOutlined,
  PlusOutlined,
  SaveOutlined,
  DeleteOutlined,
  EditOutlined,
  SettingOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LockOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  CloudServerOutlined,
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

// 系统设置项接口
interface SystemSetting {
  id: string;
  name: string;
  key: string;
  value: string;
  description: string;
  type: 'text' | 'number' | 'boolean' | 'select';
  options?: string[];
  group: 'general' | 'security' | 'notification' | 'examination' | 'others';
}

// 系统日志接口
interface SystemLog {
  id: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  module: string;
  timestamp: string;
  user?: string;
}

// 备份记录接口
interface BackupRecord {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  createdBy: string;
  status: 'completed' | 'failed' | 'in_progress';
}

// 模拟系统设置数据
const mockSettings: SystemSetting[] = [
  {
    id: '1',
    name: '系统名称',
    key: 'system_name',
    value: '程序设计实践与综合管理系统',
    description: '系统显示名称',
    type: 'text',
    group: 'general'
  },
  {
    id: '2',
    name: '管理员邮箱',
    key: 'admin_email',
    value: 'admin@example.com',
    description: '系统管理员联系邮箱',
    type: 'text',
    group: 'general'
  },
  {
    id: '3',
    name: '用户注册开关',
    key: 'allow_registration',
    value: 'true',
    description: '是否允许用户自主注册',
    type: 'boolean',
    group: 'security'
  },
  {
    id: '4',
    name: '密码最小长度',
    key: 'min_password_length',
    value: '8',
    description: '用户密码的最小长度要求',
    type: 'number',
    group: 'security'
  },
  {
    id: '5',
    name: '自动备份频率',
    key: 'backup_frequency',
    value: 'daily',
    description: '系统自动备份的频率',
    type: 'select',
    options: ['hourly', 'daily', 'weekly', 'monthly'],
    group: 'others'
  },
  {
    id: '6',
    name: '考试自动保存间隔',
    key: 'exam_autosave_interval',
    value: '30',
    description: '考试过程中自动保存答案的间隔（秒）',
    type: 'number',
    group: 'examination'
  },
  {
    id: '7',
    name: '新考试通知',
    key: 'new_exam_notification',
    value: 'true',
    description: '是否向学生发送新考试通知',
    type: 'boolean',
    group: 'notification'
  },
  {
    id: '8',
    name: '成绩发布通知',
    key: 'score_release_notification',
    value: 'true',
    description: '是否向学生发送成绩发布通知',
    type: 'boolean',
    group: 'notification'
  },
  {
    id: '9',
    name: '默认编程语言',
    key: 'default_programming_language',
    value: 'c_cpp',
    description: '代码编辑器默认编程语言',
    type: 'select',
    options: ['c_cpp', 'java', 'python', 'javascript'],
    group: 'general'
  },
  {
    id: '10',
    name: '最大文件上传大小',
    key: 'max_upload_size',
    value: '10',
    description: '允许上传的最大文件大小（MB）',
    type: 'number',
    group: 'others'
  }
];

// 模拟系统日志数据
const mockLogs: SystemLog[] = [
  {
    id: '1',
    level: 'info',
    message: '系统启动成功',
    module: 'system',
    timestamp: '2023-10-20 08:00:15'
  },
  {
    id: '2',
    level: 'info',
    message: '用户"admin"登录成功',
    module: 'auth',
    timestamp: '2023-10-20 08:05:32',
    user: 'admin'
  },
  {
    id: '3',
    level: 'warning',
    message: '用户"student123"尝试多次登录失败',
    module: 'auth',
    timestamp: '2023-10-20 09:15:47',
    user: 'student123'
  },
  {
    id: '4',
    level: 'error',
    message: '数据库连接失败',
    module: 'database',
    timestamp: '2023-10-20 10:23:11'
  },
  {
    id: '5',
    level: 'info',
    message: '创建了新考试"数据结构期中考试"',
    module: 'exam',
    timestamp: '2023-10-20 11:05:22',
    user: 'teacher1'
  },
  {
    id: '6',
    level: 'info',
    message: '系统备份完成',
    module: 'backup',
    timestamp: '2023-10-21 00:00:05'
  },
  {
    id: '7',
    level: 'warning',
    message: '服务器负载过高',
    module: 'system',
    timestamp: '2023-10-21 09:45:30'
  },
  {
    id: '8',
    level: 'error',
    message: '文件存储服务连接超时',
    module: 'storage',
    timestamp: '2023-10-21 14:12:56'
  }
];

// 模拟备份数据
const mockBackups: BackupRecord[] = [
  {
    id: '1',
    name: 'system_backup_20231021_000001.zip',
    size: '456 MB',
    createdAt: '2023-10-21 00:00:01',
    createdBy: 'system',
    status: 'completed'
  },
  {
    id: '2',
    name: 'system_backup_20231020_000002.zip',
    size: '448 MB',
    createdAt: '2023-10-20 00:00:02',
    createdBy: 'system',
    status: 'completed'
  },
  {
    id: '3',
    name: 'manual_backup_20231019_144508.zip',
    size: '452 MB',
    createdAt: '2023-10-19 14:45:08',
    createdBy: 'admin',
    status: 'completed'
  },
  {
    id: '4',
    name: 'system_backup_20231019_000001.zip',
    size: '445 MB',
    createdAt: '2023-10-19 00:00:01',
    createdBy: 'system',
    status: 'completed'
  },
  {
    id: '5',
    name: 'system_backup_20231018_000001.zip',
    size: '441 MB',
    createdAt: '2023-10-18 00:00:01',
    createdBy: 'system',
    status: 'failed'
  }
];

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('general');
  const [form] = Form.useForm();
  const [backupInProgress, setBackupInProgress] = useState<boolean>(false);
  
  // 分组设置项
  const groupedSettings = mockSettings.reduce((acc: Record<string, SystemSetting[]>, setting) => {
    if (!acc[setting.group]) {
      acc[setting.group] = [];
    }
    acc[setting.group].push(setting);
    return acc;
  }, {});
  
  // 处理设置保存
  const handleSaveSettings = (values: any) => {
    console.log('保存设置:', values);
    message.success('设置已保存');
  };
  
  // 触发手动备份
  const handleManualBackup = () => {
    setBackupInProgress(true);
    
    // 模拟备份过程
    setTimeout(() => {
      setBackupInProgress(false);
      message.success('手动备份完成');
    }, 3000);
  };
  
  // 处理备份恢复
  const handleRestoreBackup = (backupId: string) => {
    message.loading('正在恢复备份...');
    
    // 模拟恢复过程
    setTimeout(() => {
      message.success('备份恢复成功');
    }, 2000);
  };
  
  // 处理备份删除
  const handleDeleteBackup = (backupId: string) => {
    message.success('备份已删除');
  };
  
  // 渲染设置表单
  const renderSettingsForm = () => {
    const currentSettings = groupedSettings[activeTab] || [];
    
    return (
      <Form
        form={form}
        layout="vertical"
        initialValues={currentSettings.reduce((acc: Record<string, any>, setting) => {
          if (setting.type === 'boolean') {
            acc[setting.key] = setting.value === 'true';
          } else if (setting.type === 'number') {
            acc[setting.key] = Number(setting.value);
          } else {
            acc[setting.key] = setting.value;
          }
          return acc;
        }, {})}
        onFinish={handleSaveSettings}
      >
        {currentSettings.map(setting => (
          <Form.Item
            key={setting.id}
            name={setting.key}
            label={
              <div>
                <span>{setting.name}</span>
                {setting.description && (
                  <Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
                    ({setting.description})
                  </Text>
                )}
              </div>
            }
          >
            {setting.type === 'boolean' ? (
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            ) : setting.type === 'select' && setting.options ? (
              <Select>
                {setting.options.map(option => (
                  <Option key={option} value={option}>
                    {option === 'c_cpp' ? 'C/C++' :
                     option === 'daily' ? '每日' :
                     option === 'weekly' ? '每周' :
                     option === 'monthly' ? '每月' :
                     option === 'hourly' ? '每小时' :
                     option.charAt(0).toUpperCase() + option.slice(1)}
                  </Option>
                ))}
              </Select>
            ) : setting.type === 'number' ? (
              <InputNumber min={0} />
            ) : (
              <Input />
            )}
          </Form.Item>
        ))}
        
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
            保存设置
          </Button>
        </Form.Item>
      </Form>
    );
  };
  
  // 日志表格列定义
  const logColumns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      sorter: (a: SystemLog, b: SystemLog) => new Date(a.timestamp).valueOf() - new Date(b.timestamp).valueOf(),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (level: string) => {
        const colorMap: Record<string, string> = {
          info: 'blue',
          warning: 'orange',
          error: 'red',
        };
        const iconMap: Record<string, React.ReactNode> = {
          info: <CheckCircleOutlined />,
          warning: <WarningOutlined />,
          error: <CloseCircleOutlined />,
        };
        return (
          <Tag color={colorMap[level]} icon={iconMap[level]}>
            {level.toUpperCase()}
          </Tag>
        );
      },
      filters: [
        { text: '信息', value: 'info' },
        { text: '警告', value: 'warning' },
        { text: '错误', value: 'error' },
      ],
      onFilter: (value: any, record: SystemLog) => record.level === value,
    },
    {
      title: '模块',
      dataIndex: 'module',
      key: 'module',
      filters: Array.from(new Set(mockLogs.map(log => log.module))).map(module => ({
        text: module,
        value: module,
      })),
      onFilter: (value: any, record: SystemLog) => record.module === value,
    },
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user',
      render: (text: string) => text || '-',
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
    },
  ];
  
  // 备份表格列定义
  const backupColumns = [
    {
      title: '备份名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: (a: BackupRecord, b: BackupRecord) => new Date(a.createdAt).valueOf() - new Date(b.createdAt).valueOf(),
    },
    {
      title: '创建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { color: string, text: string }> = {
          completed: { color: 'success', text: '完成' },
          failed: { color: 'error', text: '失败' },
          in_progress: { color: 'processing', text: '进行中' },
        };
        const current = statusMap[status] || { color: 'default', text: '未知' };
        return <Tag color={current.color}>{current.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: BackupRecord) => (
        <Space>
          <Button 
            size="small" 
            onClick={() => handleRestoreBackup(record.id)}
            disabled={record.status !== 'completed'}
          >
            恢复
          </Button>
          <Popconfirm
            title="确定要删除此备份吗？"
            onConfirm={() => handleDeleteBackup(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>系统设置</Title>
      
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="基本设置" key="general" />
          <TabPane tab="安全设置" key="security" />
          <TabPane tab="通知设置" key="notification" />
          <TabPane tab="考试设置" key="examination" />
          <TabPane tab="其他设置" key="others" />
          <TabPane tab="系统日志" key="logs" />
          <TabPane tab="备份与恢复" key="backup" />
        </Tabs>
        
        {activeTab === 'logs' ? (
          <div>
            <Alert
              message="系统日志"
              description="系统日志记录了系统运行过程中的重要事件，包括登录尝试、系统操作和错误等。"
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Table 
              columns={logColumns} 
              dataSource={mockLogs} 
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </div>
        ) : activeTab === 'backup' ? (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Alert
                  message="备份与恢复"
                  description="系统会根据设置的频率自动进行备份，您也可以手动触发备份。恢复操作会将系统还原到备份时的状态，请谨慎操作。"
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              </Col>
              
              <Col span={24}>
                <Card title="备份操作" size="small" style={{ marginBottom: 16 }}>
                  <Space>
                    <Button 
                      type="primary" 
                      icon={<UploadOutlined />} 
                      onClick={handleManualBackup}
                      loading={backupInProgress}
                    >
                      {backupInProgress ? '备份进行中...' : '立即备份'}
                    </Button>
                    <Button icon={<UploadOutlined />}>导入备份</Button>
                  </Space>
                </Card>
              </Col>
              
              <Col span={24}>
                <Table 
                  columns={backupColumns} 
                  dataSource={mockBackups} 
                  rowKey="id"
                  pagination={{ pageSize: 5 }}
                />
              </Col>
            </Row>
          </div>
        ) : (
          renderSettingsForm()
        )}
      </Card>
      
      {(activeTab !== 'logs' && activeTab !== 'backup') && (
        <div style={{ marginTop: 16 }}>
          <Alert
            message={`${
              activeTab === 'general' ? '基本设置' : 
              activeTab === 'security' ? '安全设置' : 
              activeTab === 'notification' ? '通知设置' : 
              activeTab === 'examination' ? '考试设置' : '其他设置'
            }说明`}
            description={
              activeTab === 'general' ? '基本设置包括系统名称、管理员联系方式等一般配置。' : 
              activeTab === 'security' ? '安全设置包括用户注册、密码策略等安全相关配置。' : 
              activeTab === 'notification' ? '通知设置控制系统何时向用户发送通知。' : 
              activeTab === 'examination' ? '考试设置控制系统考试相关的行为。' : 
              '其他设置包括系统备份、文件上传等杂项配置。'
            }
            type="info"
            showIcon
          />
        </div>
      )}
    </div>
  );
};

export default Settings; 