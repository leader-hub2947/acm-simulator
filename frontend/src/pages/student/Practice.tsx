import React, { useState } from 'react';
import { Row, Col, Card, Typography, Button, Divider, Tag, Tabs, Table, List, Select, Input } from 'antd';
import { SearchOutlined, FilterOutlined, StarOutlined, StarFilled, ArrowLeftOutlined } from '@ant-design/icons';
import CodeEditor from '../../components/CodeEditor';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

interface Problem {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  description: string;
  inputFormat: string;
  outputFormat: string;
  examples: {
    input: string;
    output: string;
  }[];
  isFavorite?: boolean;
  acceptRate?: number;
  submissions?: number;
}

const Practice: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);

  // 模拟题目数据
  const problems: Problem[] = [
    {
      id: '1',
      title: '两数之和',
      difficulty: 'easy',
      tags: ['数组', '哈希表'],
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
      isFavorite: true,
      acceptRate: 89.3,
      submissions: 245,
    },
    {
      id: '2',
      title: '有效括号',
      difficulty: 'medium',
      tags: ['栈', '字符串'],
      description: '给定一个只包括 `(`，`)`，`{`，`}`，`[`，`]` 的字符串 `s` ，判断字符串是否有效。',
      inputFormat: '一个字符串，只包含括号字符',
      outputFormat: '如果字符串有效返回true，否则返回false',
      examples: [
        {
          input: '()',
          output: 'true',
        },
        {
          input: '()[]{}',
          output: 'true',
        },
        {
          input: '(]',
          output: 'false',
        },
      ],
      isFavorite: false,
      acceptRate: 75.2,
      submissions: 198,
    },
    {
      id: '3',
      title: '反转链表',
      difficulty: 'easy',
      tags: ['链表'],
      description: '给你单链表的头节点 head ，请你反转链表，并返回反转后的链表。',
      inputFormat: '一个链表的表示，例如 [1,2,3,4,5]',
      outputFormat: '反转后的链表，例如 [5,4,3,2,1]',
      examples: [
        {
          input: '[1,2,3,4,5]',
          output: '[5,4,3,2,1]',
        },
        {
          input: '[1,2]',
          output: '[2,1]',
        },
      ],
      isFavorite: false,
      acceptRate: 91.2,
      submissions: 325,
    },
  ];

  // 获取难度对应的颜色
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

  // 获取难度对应的中文名称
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

  // 处理选择题目
  const handleSelectProblem = (problem: Problem) => {
    setSelectedProblem(problem);
  };

  // 返回题目列表
  const handleBackToList = () => {
    setSelectedProblem(null);
  };

  // 处理切换收藏状态
  const handleToggleFavorite = (problem: Problem) => {
    problem.isFavorite = !problem.isFavorite;
    // 在实际应用中这里应该调用API来更新收藏状态
  };

  // 表格列定义
  const columns = [
    {
      title: '状态',
      key: 'status',
      width: 60,
      render: (text: any, record: Problem) => (
        <span 
          style={{ 
            display: 'inline-block', 
            width: 16, 
            height: 16, 
            borderRadius: '50%',
            backgroundColor: record.id === '1' ? '#52c41a' : '#d9d9d9' 
          }}
        />
      ),
    },
    {
      title: '题目',
      dataIndex: 'title',
      key: 'title',
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value: any, record: Problem) => {
        return record.title.includes(value) || record.id.includes(value);
      },
      render: (text: string, record: Problem) => (
        <a onClick={() => handleSelectProblem(record)}>{text}</a>
      ),
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 80,
      filters: [
        { text: '简单', value: 'easy' },
        { text: '中等', value: 'medium' },
        { text: '困难', value: 'hard' },
      ],
      onFilter: (value: any, record: Problem) => record.difficulty === value,
      render: (text: string) => (
        <Tag color={getDifficultyColor(text)}>{getDifficultyText(text)}</Tag>
      ),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      width: 200,
      render: (tags: string[]) => (
        <span>
          {tags.map(tag => (
            <Tag key={tag} style={{ marginBottom: '4px' }}>{tag}</Tag>
          ))}
        </span>
      ),
    },
    {
      title: '通过率',
      dataIndex: 'acceptRate',
      key: 'acceptRate',
      width: 100,
      sorter: (a: Problem, b: Problem) => (a.acceptRate || 0) - (b.acceptRate || 0),
      render: (text: number) => `${text}%`,
    },
    {
      title: '提交数',
      dataIndex: 'submissions',
      key: 'submissions',
      width: 100,
      sorter: (a: Problem, b: Problem) => (a.submissions || 0) - (b.submissions || 0),
    },
    {
      title: '收藏',
      key: 'favorite',
      width: 60,
      render: (text: any, record: Problem) => (
        <Button 
          type="text" 
          icon={record.isFavorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />} 
          onClick={() => handleToggleFavorite(record)}
        />
      ),
    },
  ];

  // 获取当前应该显示的题目列表
  const getFilteredProblems = () => {
    switch (activeTab) {
      case 'favorite':
        return problems.filter(problem => problem.isFavorite);
      default:
        return problems;
    }
  };

  return (
    <div>
      <Title level={2}>练习与考试</Title>

      {selectedProblem ? (
        // 显示选中的题目和编辑器
        <Card>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={handleBackToList}
              style={{ marginRight: 16 }}
            >
              返回题目列表
            </Button>
            <div style={{ flex: 1 }}>
              <Title level={3} style={{ margin: 0 }}>{selectedProblem.title}</Title>
            </div>
            <div>
              <Button 
                type="text" 
                icon={selectedProblem.isFavorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />} 
                onClick={() => handleToggleFavorite(selectedProblem)}
              >
                {selectedProblem.isFavorite ? '取消收藏' : '收藏'}
              </Button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <Tag color={getDifficultyColor(selectedProblem.difficulty)}>
              {getDifficultyText(selectedProblem.difficulty)}
            </Tag>
            {selectedProblem.tags.map(tag => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>

          <Divider />

          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: 16 }}>
                <Title level={4}>题目描述</Title>
                <Paragraph>{selectedProblem.description}</Paragraph>
              </div>

              <div style={{ marginBottom: 16 }}>
                <Title level={4}>输入格式</Title>
                <Paragraph>{selectedProblem.inputFormat}</Paragraph>
              </div>

              <div style={{ marginBottom: 16 }}>
                <Title level={4}>输出格式</Title>
                <Paragraph>{selectedProblem.outputFormat}</Paragraph>
              </div>

              <div style={{ marginBottom: 16 }}>
                <Title level={4}>示例</Title>
                {selectedProblem.examples.map((example, index) => (
                  <div key={index} style={{ marginBottom: 16 }}>
                    <Text strong>示例 {index + 1}</Text>
                    <div style={{ marginTop: 8, marginBottom: 8 }}>
                      <Text type="secondary">输入：</Text>
                      <pre style={{ background: '#f5f5f5', padding: '8px', borderRadius: '4px' }}>
                        {example.input}
                      </pre>
                    </div>
                    <div>
                      <Text type="secondary">输出：</Text>
                      <pre style={{ background: '#f5f5f5', padding: '8px', borderRadius: '4px' }}>
                        {example.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </Col>

            <Col span={12}>
              <div>
                <Title level={4}>编写代码</Title>
                <div style={{ minHeight: "600px" }}>
                  <CodeEditor 
                    language="c_cpp" 
                    theme="monokai"
                    initialCode={`// ${selectedProblem?.title || "两数之和"} 的解答代码
#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

// 解题函数
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> map;
    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];
        if (map.count(complement)) {
            return {map[complement], i};
        }
        map[nums[i]] = i;
    }
    return {}; // 没有找到解
}

// 主函数
int main() {
    // 示例
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    
    vector<int> result = twoSum(nums, target);
    
    cout << "[" << result[0] << ", " << result[1] << "]" << endl;
    
    return 0;
}`}
                    onRun={(code, language) => {
                      console.log("Running code:", code, language);
                    }}
                    onSave={(code, language) => {
                      console.log("Saving code:", code, language);
                    }}
                  />
                </div>
              </div>
            </Col>
          </Row>
        </Card>
      ) : (
        // 显示题目列表
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <Tabs activeKey={activeTab} onChange={setActiveTab}>
                <TabPane tab="所有题目" key="all" />
                <TabPane tab="收藏题目" key="favorite" />
              </Tabs>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Input 
                placeholder="搜索题目" 
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 200, marginRight: 16 }}
              />
              <Select defaultValue="all" style={{ width: 120 }}>
                <Option value="all">所有难度</Option>
                <Option value="easy">简单</Option>
                <Option value="medium">中等</Option>
                <Option value="hard">困难</Option>
              </Select>
            </div>
          </div>

          <Table 
            columns={columns} 
            dataSource={getFilteredProblems()}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      )}
    </div>
  );
};

export default Practice; 