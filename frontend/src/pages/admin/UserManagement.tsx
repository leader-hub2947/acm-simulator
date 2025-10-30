import React, { useState } from 'react';
import {
  Table,
  Card,
  Button,
  Input,
  Space,
  Modal,
  Form,
  Select,
  Typography,
  Tag,
  message,
  Tooltip,
  Divider,
  Upload,
  Popconfirm,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  UserOutlined,
  TeamOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;
const { Option } = Select;

interface UserData {
  id: string;
  name: string;
  username: string;
  role: 'admin' | 'teacher' | 'student';
  college: string;
  department?: string;
  class?: string;
  studentId?: string;
  email: string;
  volunteerHours?: number;
  academicScore?: number;
  practiceScore?: number;
  volunteerScore?: number;
}

const UserManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isImportModalVisible, setIsImportModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [form] = Form.useForm();

  // 模拟用户数据
  const userData: UserData[] = [
    {
      id: '1',
      name: '张三',
      username: 'admin1',
      role: 'admin',
      college: '信息学院',
      email: 'admin1@example.com',
    },
    {
      id: '2',
      name: '李四',
      username: 'teacher1',
      role: 'teacher',
      college: '信息学院',
      department: '计算机科学',
      email: 'teacher1@example.com',
    },
    {
      id: '3',
      name: '王五',
      username: 'student1',
      role: 'student',
      college: '信息学院',
      class: '计科2101',
      studentId: '2021010101',
      email: 'student1@example.com',
      volunteerHours: 25,
      academicScore: 85,
      practiceScore: 75,
      volunteerScore: 90,
    },
    {
      id: '4',
      name: '赵六',
      username: 'student2',
      role: 'student',
      college: '信息学院',
      class: '计科2102',
      studentId: '2021010102',
      email: 'student2@example.com',
      volunteerHours: 12,
      academicScore: 92,
      practiceScore: 70,
      volunteerScore: 65,
    },
    {
      id: '5',
      name: '钱七',
      username: 'teacher2',
      role: 'teacher',
      college: '信息学院',
      department: '软件工程',
      email: 'teacher2@example.com',
    },
  ];

  // 表格列定义
  const columns: ColumnsType<UserData> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value, record) => {
        return (
          record.name.includes(value as string) ||
          record.username.includes(value as string) ||
          (record.studentId && record.studentId.includes(value as string)) ||
          false
        );
      },
      render: (text, record) => (
        <Space>
          <span>{text}</span>
          {record.role === 'admin' && <Tag color="red">管理员</Tag>}
          {record.role === 'teacher' && <Tag color="blue">教师</Tag>}
          {record.role === 'student' && <Tag color="green">学生</Tag>}
        </Space>
      ),
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '学号/工号',
      dataIndex: 'studentId',
      key: 'studentId',
      render: (text, record) => text || '-',
    },
    {
      title: '学院',
      dataIndex: 'college',
      key: 'college',
      filters: [
        { text: '信息学院', value: '信息学院' },
        { text: '外国语学院', value: '外国语学院' },
        { text: '理学院', value: '理学院' },
      ],
      onFilter: (value, record) => record.college.indexOf(value as string) === 0,
    },
    {
      title: '班级/部门',
      dataIndex: 'class',
      key: 'class',
      render: (text, record) => {
        if (record.role === 'student') return record.class;
        if (record.role === 'teacher') return record.department;
        return '-';
      },
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '综测分数',
      key: 'totalScore',
      render: (_, record) => {
        if (record.role !== 'student') return '-';
        
        const total = (record.academicScore || 0) + 
                     (record.practiceScore || 0) + 
                     (record.volunteerScore || 0);
        
        return (
          <Tooltip title={`学术: ${record.academicScore} 实践: ${record.practiceScore} 志愿: ${record.volunteerScore}`}>
            <span>{total}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '志愿时长',
      dataIndex: 'volunteerHours',
      key: 'volunteerHours',
      render: (text) => text ? `${text}小时` : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确定要删除此用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 处理用户编辑
  const handleEdit = (user: UserData) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setIsModalVisible(true);
  };

  // 处理用户删除
  const handleDelete = (id: string) => {
    message.success('用户删除成功！');
  };

  // 处理表单提交
  const handleSubmit = () => {
    form.validateFields().then(values => {
      if (editingUser) {
        message.success('用户更新成功！');
      } else {
        message.success('用户创建成功！');
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingUser(null);
    });
  };

  // 打开用户创建模态框
  const showAddUserModal = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 处理模态框取消
  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingUser(null);
  };

  // 打开导入模态框
  const showImportModal = () => {
    setIsImportModalVisible(true);
  };

  // 处理导入模态框取消
  const handleImportCancel = () => {
    setIsImportModalVisible(false);
  };

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={2}>用户管理</Title>
          <Space>
            <Input
              placeholder="搜索姓名/学号/用户名"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250 }}
              allowClear
            />
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={showAddUserModal}
            >
              添加用户
            </Button>
            <Button 
              icon={<UploadOutlined />} 
              onClick={showImportModal}
            >
              批量导入
            </Button>
            <Button 
              icon={<DownloadOutlined />}
            >
              导出数据
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={userData}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      {/* 用户表单模态框 */}
      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleModalCancel}
        maskClosable={false}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="请输入姓名" />
          </Form.Item>
          
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>
          
          <Form.Item
            name="password"
            label="密码"
            rules={[
              { 
                required: !editingUser, 
                message: '请输入密码' 
              }
            ]}
          >
            <Input.Password placeholder={editingUser ? '不修改请留空' : '请输入密码'} />
          </Form.Item>
          
          <Form.Item
            name="role"
            label="用户角色"
            rules={[{ required: true, message: '请选择用户角色' }]}
          >
            <Select placeholder="请选择用户角色">
              <Option value="admin">管理员</Option>
              <Option value="teacher">教师</Option>
              <Option value="student">学生</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="college"
            label="学院"
            rules={[{ required: true, message: '请选择学院' }]}
          >
            <Select placeholder="请选择学院">
              <Option value="信息学院">信息学院</Option>
              <Option value="外国语学院">外国语学院</Option>
              <Option value="理学院">理学院</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
          >
            {({ getFieldValue }) => 
              getFieldValue('role') === 'teacher' ? (
                <Form.Item
                  name="department"
                  label="所属部门"
                  rules={[{ required: true, message: '请输入所属部门' }]}
                >
                  <Input placeholder="请输入所属部门" />
                </Form.Item>
              ) : null
            }
          </Form.Item>
          
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
          >
            {({ getFieldValue }) => 
              getFieldValue('role') === 'student' ? (
                <>
                  <Form.Item
                    name="class"
                    label="班级"
                    rules={[{ required: true, message: '请输入班级' }]}
                  >
                    <Input placeholder="请输入班级" />
                  </Form.Item>
                  
                  <Form.Item
                    name="studentId"
                    label="学号"
                    rules={[{ required: true, message: '请输入学号' }]}
                  >
                    <Input placeholder="请输入学号" />
                  </Form.Item>
                </>
              ) : null
            }
          </Form.Item>
          
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.role !== currentValues.role}
          >
            {({ getFieldValue }) => 
              getFieldValue('role') === 'student' ? (
                <>
                  <Divider orientation="left">综测数据</Divider>
                  
                  <Form.Item
                    name="academicScore"
                    label="学术分数"
                  >
                    <Input type="number" placeholder="请输入学术分数" />
                  </Form.Item>
                  
                  <Form.Item
                    name="practiceScore"
                    label="实践分数"
                  >
                    <Input type="number" placeholder="请输入实践分数" />
                  </Form.Item>
                  
                  <Form.Item
                    name="volunteerScore"
                    label="志愿分数"
                  >
                    <Input type="number" placeholder="请输入志愿分数" />
                  </Form.Item>
                  
                  <Form.Item
                    name="volunteerHours"
                    label="志愿时长(小时)"
                  >
                    <Input type="number" placeholder="请输入志愿时长" />
                  </Form.Item>
                </>
              ) : null
            }
          </Form.Item>
        </Form>
      </Modal>

      {/* 批量导入模态框 */}
      <Modal
        title="批量导入用户"
        open={isImportModalVisible}
        onOk={handleImportCancel}
        onCancel={handleImportCancel}
        okText="完成"
        cancelText="取消"
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Upload.Dragger
            name="file"
            action="/api/importUsers"
            onChange={info => {
              if (info.file.status === 'done') {
                message.success(`${info.file.name} 导入成功`);
              } else if (info.file.status === 'error') {
                message.error(`${info.file.name} 导入失败`);
              }
            }}
            accept=".xlsx,.xls,.csv"
            showUploadList={false}
          >
            <p className="ant-upload-drag-icon">
              <UploadOutlined style={{ fontSize: 48 }} />
            </p>
            <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint">支持 Excel, CSV 格式的文件</p>
          </Upload.Dragger>
          
          <div style={{ marginTop: 20 }}>
            <Button type="primary" icon={<DownloadOutlined />}>
              下载导入模板
            </Button>
            <div style={{ marginTop: 8, color: '#999' }}>
              <ExclamationCircleOutlined style={{ marginRight: 8 }} />
              请严格按照模板格式填写数据
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement; 