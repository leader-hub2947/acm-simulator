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
  Tabs,
  Popconfirm,
  Badge,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  CodeOutlined,
  EyeOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface ProblemData {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  status: 'personal' | 'pending' | 'approved';
  created: string;
  submissionCount: number;
  passRate: number;
  description?: string;
  inputFormat?: string;
  outputFormat?: string;
  examples?: {
    input: string;
    output: string;
  }[];
  solution?: string;
}

const ProblemManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('personal');
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isProblemDetailVisible, setIsProblemDetailVisible] = useState(false);
  const [currentProblem, setCurrentProblem] = useState<ProblemData | null>(null);
  const [form] = Form.useForm();

  // 模拟题目数据
  const personalProblems: ProblemData[] = [
    {
      id: '1',
      title: '两数之和',
      difficulty: 'easy',
      tags: ['数组', '哈希表'],
      status: 'personal',
      created: '2023-07-20',
      submissionCount: 56,
      passRate: 89.3,
      description: '给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值 target 的那两个整数，并返回它们的数组下标。',
      inputFormat: '第一行为一个整数数组，第二行为目标值',
      outputFormat: '两个数的数组下标',
      examples: [
        {
          input: '[2, 7, 11, 15]\n9',
          output: '[0, 1]',
        },
        {
          input: '[3, 2, 4]\n6',
          output: '[1, 2]',
        },
      ],
      solution: '使用哈希表，可以在O(n)时间复杂度内解决该问题。遍历数组，对于每个元素，检查目标值减去当前元素的结果是否在哈希表中，如果是，返回两个数的下标。否则，将当前元素加入哈希表。',
    },
    {
      id: '2',
      title: '有效括号',
      difficulty: 'medium',
      tags: ['栈', '字符串'],
      status: 'personal',
      created: '2023-07-18',
      submissionCount: 42,
      passRate: 75.2,
    },
    {
      id: '3',
      title: '最长公共子序列',
      difficulty: 'hard',
      tags: ['动态规划', '字符串'],
      status: 'personal',
      created: '2023-07-15',
      submissionCount: 28,
      passRate: 63.4,
    },
  ];

  const pendingProblems: ProblemData[] = [
    {
      id: '4',
      title: '合并两个有序链表',
      difficulty: 'easy',
      tags: ['链表'],
      status: 'pending',
      created: '2023-07-19',
      submissionCount: 0,
      passRate: 0,
    },
    {
      id: '5',
      title: '最大子数组和',
      difficulty: 'medium',
      tags: ['数组', '动态规划'],
      status: 'pending',
      created: '2023-07-17',
      submissionCount: 0,
      passRate: 0,
    },
  ];

  const approvedProblems: ProblemData[] = [
    {
      id: '6',
      title: '反转链表',
      difficulty: 'easy',
      tags: ['链表'],
      status: 'approved',
      created: '2023-07-14',
      submissionCount: 138,
      passRate: 91.2,
    },
    {
      id: '7',
      title: '二分查找',
      difficulty: 'easy',
      tags: ['数组', '二分查找'],
      status: 'approved',
      created: '2023-07-10',
      submissionCount: 215,
      passRate: 82.5,
    },
    {
      id: '8',
      title: '最长回文子串',
      difficulty: 'medium',
      tags: ['字符串', '动态规划'],
      status: 'approved',
      created: '2023-07-08',
      submissionCount: 175,
      passRate: 68.9,
    },
    {
      id: '9',
      title: '接雨水',
      difficulty: 'hard',
      tags: ['栈', '数组', '双指针'],
      status: 'approved',
      created: '2023-07-05',
      submissionCount: 98,
      passRate: 54.1,
    },
  ];

  // 根据当前tab获取题目列表
  const getProblems = () => {
    switch (activeTab) {
      case 'personal':
        return personalProblems;
      case 'pending':
        return pendingProblems;
      case 'approved':
        return approvedProblems;
      default:
        return [];
    }
  };

  // 获取题目难度对应的标签颜色
  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'easy':
        return 'green';
      case 'medium':
        return 'orange';
      case 'hard':
        return 'red';
      default:
        return 'blue';
    }
  };

  // 获取题目难度对应的中文名称
  const getDifficultyText = (difficulty: string) => {
    switch(difficulty) {
      case 'easy':
        return '简单';
      case 'medium':
        return '中等';
      case 'hard':
        return '困难';
      default:
        return '';
    }
  };

  // 获取题目状态对应的标签
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'personal':
        return <Badge status="default" text="个人题库" />;
      case 'pending':
        return <Badge status="processing" text="待审核" />;
      case 'approved':
        return <Badge status="success" text="已审核" />;
      default:
        return null;
    }
  };

  // 表格列定义
  const columns: ColumnsType<ProblemData> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '题目名称',
      dataIndex: 'title',
      key: 'title',
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value, record) => {
        return record.title.includes(value as string) || record.id.includes(value as string);
      },
      render: (text, record) => (
        <a onClick={() => handleViewProblem(record)}>{text}</a>
      ),
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 100,
      filters: [
        { text: '简单', value: 'easy' },
        { text: '中等', value: 'medium' },
        { text: '困难', value: 'hard' },
      ],
      onFilter: (value, record) => record.difficulty === value,
      render: (text) => (
        <Tag color={getDifficultyColor(text)}>{getDifficultyText(text)}</Tag>
      ),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags) => (
        <span>
          {tags.map((tag: string) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created',
      key: 'created',
      sorter: (a, b) => new Date(a.created).getTime() - new Date(b.created).getTime(),
    },
    {
      title: '提交次数',
      dataIndex: 'submissionCount',
      key: 'submissionCount',
      sorter: (a, b) => a.submissionCount - b.submissionCount,
    },
    {
      title: '通过率',
      dataIndex: 'passRate',
      key: 'passRate',
      sorter: (a, b) => a.passRate - b.passRate,
      render: (text) => text ? `${text}%` : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusBadge(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewProblem(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除此题目吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 处理查看题目详情
  const handleViewProblem = (problem: ProblemData) => {
    setCurrentProblem(problem);
    setIsProblemDetailVisible(true);
  };

  // 处理编辑题目
  const handleEdit = (problem: ProblemData) => {
    setCurrentProblem(problem);
    form.setFieldsValue({
      ...problem,
      exampleInputs: problem.examples?.map(ex => ex.input).join('\n\n'),
      exampleOutputs: problem.examples?.map(ex => ex.output).join('\n\n'),
    });
    setIsModalVisible(true);
  };

  // 处理删除题目
  const handleDelete = (id: string) => {
    message.success('题目删除成功！');
  };

  // 处理表单提交
  const handleSubmit = () => {
    form.validateFields().then(values => {
      if (currentProblem) {
        message.success('题目更新成功！');
      } else {
        // 对于新题目，添加到个人题库
        message.success('题目创建成功！');
      }
      setIsModalVisible(false);
      form.resetFields();
      setCurrentProblem(null);
    });
  };

  // 打开创建题目模态框
  const showAddProblemModal = () => {
    setCurrentProblem(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 处理模态框取消
  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setCurrentProblem(null);
  };

  // 处理题目详情模态框取消
  const handleDetailModalCancel = () => {
    setIsProblemDetailVisible(false);
    setCurrentProblem(null);
  };

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={2}>题库管理</Title>
          <Space>
            <Input
              placeholder="搜索题目名称/ID"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={showAddProblemModal}
            >
              创建题目
            </Button>
            <Button 
              icon={<UploadOutlined />} 
            >
              批量导入
            </Button>
          </Space>
        </div>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="个人题库" key="personal" />
          <TabPane tab="待审核" key="pending" />
          <TabPane tab="公共题库" key="approved" />
        </Tabs>

        <Table
          columns={columns}
          dataSource={getProblems()}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      {/* 题目表单模态框 */}
      <Modal
        title={currentProblem ? '编辑题目' : '创建题目'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleModalCancel}
        maskClosable={false}
        width={800}
        okText="保存"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="title"
            label="题目标题"
            rules={[{ required: true, message: '请输入题目标题' }]}
          >
            <Input placeholder="请输入题目标题" />
          </Form.Item>
          
          <Form.Item
            name="difficulty"
            label="难度"
            rules={[{ required: true, message: '请选择难度' }]}
          >
            <Select placeholder="请选择难度">
              <Option value="easy">简单</Option>
              <Option value="medium">中等</Option>
              <Option value="hard">困难</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="tags"
            label="标签"
            rules={[{ required: true, message: '请选择至少一个标签' }]}
          >
            <Select mode="tags" placeholder="请选择标签">
              <Option value="数组">数组</Option>
              <Option value="链表">链表</Option>
              <Option value="栈">栈</Option>
              <Option value="队列">队列</Option>
              <Option value="哈希表">哈希表</Option>
              <Option value="字符串">字符串</Option>
              <Option value="动态规划">动态规划</Option>
              <Option value="贪心">贪心</Option>
              <Option value="二分查找">二分查找</Option>
              <Option value="树">树</Option>
              <Option value="图">图</Option>
              <Option value="回溯">回溯</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="description"
            label="题目描述"
            rules={[{ required: true, message: '请输入题目描述' }]}
          >
            <TextArea rows={6} placeholder="请输入题目描述" />
          </Form.Item>

          <Form.Item
            name="inputFormat"
            label="输入格式"
            rules={[{ required: true, message: '请输入输入格式' }]}
          >
            <TextArea rows={3} placeholder="请输入输入格式" />
          </Form.Item>

          <Form.Item
            name="outputFormat"
            label="输出格式"
            rules={[{ required: true, message: '请输入输出格式' }]}
          >
            <TextArea rows={3} placeholder="请输入输出格式" />
          </Form.Item>

          <Form.Item
            name="exampleInputs"
            label="示例输入（多个示例用空行分隔）"
            rules={[{ required: true, message: '请输入示例输入' }]}
          >
            <TextArea rows={4} placeholder="请输入示例输入，多个示例之间用空行分隔" />
          </Form.Item>

          <Form.Item
            name="exampleOutputs"
            label="示例输出（多个示例用空行分隔）"
            rules={[{ required: true, message: '请输入示例输出' }]}
          >
            <TextArea rows={4} placeholder="请输入示例输出，多个示例之间用空行分隔" />
          </Form.Item>

          <Form.Item
            name="solution"
            label="题解（可选）"
          >
            <TextArea rows={6} placeholder="请输入题解" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 题目详情模态框 */}
      {currentProblem && (
        <Modal
          title={currentProblem.title}
          open={isProblemDetailVisible}
          onCancel={handleDetailModalCancel}
          footer={[
            <Button key="close" onClick={handleDetailModalCancel}>
              关闭
            </Button>,
            <Button 
              key="edit" 
              type="primary" 
              onClick={() => {
                handleDetailModalCancel();
                handleEdit(currentProblem);
              }}
            >
              编辑
            </Button>,
          ]}
          width={800}
        >
          <div>
            <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
              <Tag color={getDifficultyColor(currentProblem.difficulty)}>
                {getDifficultyText(currentProblem.difficulty)}
              </Tag>
              {currentProblem.tags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
            
            <Typography.Title level={4}>题目描述</Typography.Title>
            <Typography.Paragraph>
              {currentProblem.description || '暂无描述'}
            </Typography.Paragraph>
            
            <Typography.Title level={4}>输入格式</Typography.Title>
            <Typography.Paragraph>
              {currentProblem.inputFormat || '暂无格式说明'}
            </Typography.Paragraph>
            
            <Typography.Title level={4}>输出格式</Typography.Title>
            <Typography.Paragraph>
              {currentProblem.outputFormat || '暂无格式说明'}
            </Typography.Paragraph>
            
            {currentProblem.examples && currentProblem.examples.length > 0 && (
              <>
                <Typography.Title level={4}>示例</Typography.Title>
                {currentProblem.examples.map((ex, index) => (
                  <div key={index} style={{ marginBottom: 16 }}>
                    <Typography.Text strong>示例 {index + 1}</Typography.Text>
                    <div style={{ marginTop: 8, marginBottom: 8 }}>
                      <Typography.Text type="secondary">输入：</Typography.Text>
                      <pre style={{ background: '#f5f5f5', padding: '8px', borderRadius: '4px' }}>
                        {ex.input}
                      </pre>
                    </div>
                    <div>
                      <Typography.Text type="secondary">输出：</Typography.Text>
                      <pre style={{ background: '#f5f5f5', padding: '8px', borderRadius: '4px' }}>
                        {ex.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </>
            )}
            
            {currentProblem.solution && (
              <>
                <Typography.Title level={4}>题解</Typography.Title>
                <Typography.Paragraph>
                  {currentProblem.solution}
                </Typography.Paragraph>
              </>
            )}

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">
                创建时间：{currentProblem.created}
              </Typography.Text>
              <Typography.Text type="secondary">
                提交次数：{currentProblem.submissionCount} | 通过率：{currentProblem.passRate}%
              </Typography.Text>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProblemManagement; 