import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Typography, 
  List, 
  Tag, 
  Button, 
  Space, 
  Avatar, 
  Badge, 
  Tabs, 
  Checkbox, 
  Dropdown, 
  Menu,
  Empty,
  Divider,
  Tooltip,
  Modal,
  message,
  Statistic
} from 'antd';
import { 
  BellOutlined, 
  CheckOutlined, 
  DeleteOutlined, 
  MoreOutlined,
  SettingOutlined,
  StarOutlined,
  StarFilled,
  EyeOutlined,
  EyeInvisibleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  TrophyOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

interface Notification {
  id: string;
  title: string;
  content: string;
  type: number; // 1-系统通知 2-考试通知 3-竞赛通知 4-活动通知
  isRead: boolean;
  isStarred: boolean;
  relatedId?: string;
  relatedType?: string;
  createTime: string;
}

const Notifications: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  // 模拟数据
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        title: '欢迎使用在线编程教育平台',
        content: '欢迎来到在线编程教育平台！开始你的编程学习之旅吧！平台提供题库练习、在线考试、竞赛参与、论坛交流等功能，祝你学习愉快！',
        type: 1,
        isRead: true,
        isStarred: false,
        createTime: '2024-01-01 10:00'
      },
      {
        id: '2',
        title: '系统功能说明',
        content: '平台提供题库练习、在线考试、竞赛参与、论坛交流等功能，祝你学习愉快！',
        type: 1,
        isRead: true,
        isStarred: false,
        createTime: '2024-01-01 10:05'
      },
      {
        id: '3',
        title: '算法竞赛报名开始',
        content: '2024年春季算法竞赛报名正式开始！本次竞赛将包含基础算法、数据结构、动态规划等题目，欢迎各位同学踊跃报名参加！',
        type: 3,
        isRead: false,
        isStarred: true,
        relatedId: 'contest1',
        relatedType: 'contest',
        createTime: '2024-01-15 09:00'
      },
      {
        id: '4',
        title: '期末考试安排通知',
        content: '2024年春季学期期末考试将于下周开始，请各位同学做好准备。考试内容包括算法基础、数据结构、编程实践等。',
        type: 2,
        isRead: false,
        isStarred: false,
        relatedId: 'exam1',
        relatedType: 'exam',
        createTime: '2024-01-14 14:30'
      },
      {
        id: '5',
        title: '志愿活动招募',
        content: '校园编程助教志愿者招募活动开始啦！如果你在编程方面有特长，欢迎加入我们的志愿者团队，帮助其他同学提高编程技能。',
        type: 4,
        isRead: false,
        isStarred: false,
        relatedId: 'activity1',
        relatedType: 'activity',
        createTime: '2024-01-13 16:00'
      },
      {
        id: '6',
        title: '新题目上线通知',
        content: '新增50道算法题目已上线，涵盖动态规划、图论、字符串处理等知识点，欢迎同学们前来挑战！',
        type: 1,
        isRead: false,
        isStarred: false,
        createTime: '2024-01-12 11:00'
      }
    ];

    setNotifications(mockNotifications);
  }, []);

  // 获取通知类型标签
  const getTypeTag = (type: number) => {
    const typeMap = {
      1: { color: '#1890ff', text: '系统通知', icon: <InfoCircleOutlined /> },
      2: { color: '#52c41a', text: '考试通知', icon: <CalendarOutlined /> },
      3: { color: '#fa8c16', text: '竞赛通知', icon: <TrophyOutlined /> },
      4: { color: '#722ed1', text: '活动通知', icon: <StarOutlined /> }
    };
    const typeInfo = typeMap[type as keyof typeof typeMap];
    return (
      <Tag color={typeInfo.color} icon={typeInfo.icon}>
        {typeInfo.text}
      </Tag>
    );
  };

  // 获取通知图标
  const getNotificationIcon = (type: number) => {
    const iconMap = {
      1: <InfoCircleOutlined style={{ color: '#1890ff' }} />,
      2: <CalendarOutlined style={{ color: '#52c41a' }} />,
      3: <TrophyOutlined style={{ color: '#fa8c16' }} />,
      4: <StarOutlined style={{ color: '#722ed1' }} />
    };
    return iconMap[type as keyof typeof iconMap];
  };

  // 过滤通知
  const getFilteredNotifications = () => {
    switch (activeTab) {
      case 'unread':
        return notifications.filter(n => !n.isRead);
      case 'starred':
        return notifications.filter(n => n.isStarred);
      case 'system':
        return notifications.filter(n => n.type === 1);
      case 'exam':
        return notifications.filter(n => n.type === 2);
      case 'contest':
        return notifications.filter(n => n.type === 3);
      case 'activity':
        return notifications.filter(n => n.type === 4);
      default:
        return notifications;
    }
  };

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = getFilteredNotifications().map(n => n.id);
      setSelectedNotifications(allIds);
      setIsAllSelected(true);
    } else {
      setSelectedNotifications([]);
      setIsAllSelected(false);
    }
  };

  // 选择单个通知
  const handleSelectNotification = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedNotifications([...selectedNotifications, id]);
    } else {
      setSelectedNotifications(selectedNotifications.filter(n => n !== id));
    }
  };

  // 标记为已读
  const handleMarkAsRead = (ids: string[]) => {
    setNotifications(notifications.map(n => 
      ids.includes(n.id) ? { ...n, isRead: true } : n
    ));
    setSelectedNotifications([]);
    setIsAllSelected(false);
    message.success(`已标记 ${ids.length} 条通知为已读`);
  };

  // 标记为未读
  const handleMarkAsUnread = (ids: string[]) => {
    setNotifications(notifications.map(n => 
      ids.includes(n.id) ? { ...n, isRead: false } : n
    ));
    setSelectedNotifications([]);
    setIsAllSelected(false);
    message.success(`已标记 ${ids.length} 条通知为未读`);
  };

  // 删除通知
  const handleDelete = (ids: string[]) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除选中的 ${ids.length} 条通知吗？`,
      onOk: () => {
        setNotifications(notifications.filter(n => !ids.includes(n.id)));
        setSelectedNotifications([]);
        setIsAllSelected(false);
        message.success(`已删除 ${ids.length} 条通知`);
      }
    });
  };

  // 收藏/取消收藏
  const handleToggleStar = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isStarred: !n.isStarred } : n
    ));
  };

  // 查看通知详情
  const handleViewDetail = (notification: Notification) => {
    setSelectedNotification(notification);
    setIsDetailModalVisible(true);
    // 标记为已读
    if (!notification.isRead) {
      setNotifications(notifications.map(n => 
        n.id === notification.id ? { ...n, isRead: true } : n
      ));
    }
  };

  // 批量操作菜单
  const batchMenu = (
    <Menu>
      <Menu.Item key="read" onClick={() => handleMarkAsRead(selectedNotifications)}>
        <CheckOutlined /> 标记为已读
      </Menu.Item>
      <Menu.Item key="unread" onClick={() => handleMarkAsUnread(selectedNotifications)}>
        <EyeInvisibleOutlined /> 标记为未读
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="delete" onClick={() => handleDelete(selectedNotifications)}>
        <DeleteOutlined /> 删除
      </Menu.Item>
    </Menu>
  );

  // 通知列表项渲染
  const renderNotificationItem = (notification: Notification) => (
    <List.Item
      actions={[
        <Checkbox
          checked={selectedNotifications.includes(notification.id)}
          onChange={(e) => handleSelectNotification(notification.id, e.target.checked)}
        />,
        <Tooltip title={notification.isStarred ? '取消收藏' : '收藏'}>
          <Button
            type="text"
            icon={notification.isStarred ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
            onClick={() => handleToggleStar(notification.id)}
          />
        </Tooltip>,
        <Tooltip title="查看详情">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(notification)}
          />
        </Tooltip>
      ]}
      style={{
        backgroundColor: notification.isRead ? 'transparent' : '#f0f9ff',
        borderLeft: notification.isRead ? 'none' : '3px solid #1890ff'
      }}
    >
      <List.Item.Meta
        avatar={
          <Badge dot={!notification.isRead}>
            <Avatar icon={getNotificationIcon(notification.type)} />
          </Badge>
        }
        title={
          <Space>
            <Text strong style={{ color: notification.isRead ? '#666' : '#000' }}>
              {notification.title}
            </Text>
            {getTypeTag(notification.type)}
            {notification.isStarred && <StarFilled style={{ color: '#faad14' }} />}
          </Space>
        }
        description={
          <div>
            <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 8 }}>
              {notification.content}
            </Paragraph>
                         <Space>
               <Text type="secondary" style={{ fontSize: '12px' }}>
                 {dayjs(notification.createTime).format('YYYY-MM-DD HH:mm')}
               </Text>
               {notification.relatedId && (
                 <Tag color="blue" style={{ fontSize: '12px' }}>
                   相关：{notification.relatedType}
                 </Tag>
               )}
             </Space>
          </div>
        }
      />
    </List.Item>
  );

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const starredCount = notifications.filter(n => n.isStarred).length;

  return (
    <div className="notifications-page">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Title level={2}>
            <BellOutlined /> 通知中心
          </Title>
        </Col>
      </Row>

      {/* 统计信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总通知数"
              value={notifications.length}
              prefix={<BellOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="未读通知"
              value={unreadCount}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="收藏通知"
              value={starredCount}
              prefix={<StarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已读通知"
              value={notifications.length - unreadCount}
              prefix={<CheckOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab={`全部 (${notifications.length})`} key="all" />
              <TabPane tab={`未读 (${unreadCount})`} key="unread" />
              <TabPane tab={`收藏 (${starredCount})`} key="starred" />
              <TabPane tab="系统通知" key="system" />
              <TabPane tab="考试通知" key="exam" />
              <TabPane tab="竞赛通知" key="contest" />
              <TabPane tab="活动通知" key="activity" />
            </Tabs>

            {/* 批量操作工具栏 */}
            {selectedNotifications.length > 0 && (
              <div style={{ 
                padding: '12px 16px', 
                backgroundColor: '#f5f5f5', 
                marginBottom: 16,
                borderRadius: '6px'
              }}>
                <Space>
                  <Text>已选择 {selectedNotifications.length} 条通知</Text>
                  <Button size="small" onClick={() => handleMarkAsRead(selectedNotifications)}>
                    标记为已读
                  </Button>
                  <Button size="small" onClick={() => handleMarkAsUnread(selectedNotifications)}>
                    标记为未读
                  </Button>
                  <Button size="small" danger onClick={() => handleDelete(selectedNotifications)}>
                    删除
                  </Button>
                </Space>
              </div>
            )}

            {/* 通知列表 */}
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Checkbox
                  checked={isAllSelected}
                  indeterminate={selectedNotifications.length > 0 && selectedNotifications.length < filteredNotifications.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                >
                  全选
                </Checkbox>
                {selectedNotifications.length > 0 && (
                  <Dropdown overlay={batchMenu}>
                    <Button size="small">
                      批量操作 <MoreOutlined />
                    </Button>
                  </Dropdown>
                )}
              </Space>
            </div>

            {filteredNotifications.length > 0 ? (
              <List
                dataSource={filteredNotifications}
                renderItem={renderNotificationItem}
                itemLayout="horizontal"
                size="large"
              />
            ) : (
              <Empty
                description="暂无通知"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* 通知详情弹窗 */}
      <Modal
        title={
          <Space>
            {selectedNotification && getNotificationIcon(selectedNotification.type)}
            <span>{selectedNotification?.title}</span>
            {selectedNotification?.isStarred && <StarFilled style={{ color: '#faad14' }} />}
          </Space>
        }
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedNotification && (
            <Button
              key="star"
              icon={selectedNotification.isStarred ? <StarFilled /> : <StarOutlined />}
              onClick={() => {
                handleToggleStar(selectedNotification.id);
                setIsDetailModalVisible(false);
              }}
            >
              {selectedNotification.isStarred ? '取消收藏' : '收藏'}
            </Button>
          )
        ]}
        width={600}
      >
        {selectedNotification && (
          <div>
            <Space style={{ marginBottom: 16 }}>
              {getTypeTag(selectedNotification.type)}
              <Text type="secondary">
                {dayjs(selectedNotification.createTime).format('YYYY-MM-DD HH:mm:ss')}
              </Text>
            </Space>
            
            <Divider />
            
            <Paragraph style={{ fontSize: '16px', lineHeight: '1.8' }}>
              {selectedNotification.content}
            </Paragraph>
            
            {selectedNotification.relatedId && (
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">
                  相关：{selectedNotification.relatedType} - {selectedNotification.relatedId}
                </Text>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Notifications; 