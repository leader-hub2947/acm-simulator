import React from 'react';
import { useRoutes } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import routes from './routes';
import './assets/css/global.css';

const App: React.FC = () => {
  // 生成路由
  const routeElements = useRoutes(routes);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
        },
      }}
    >
      {routeElements}
    </ConfigProvider>
  );
};

export default App;
