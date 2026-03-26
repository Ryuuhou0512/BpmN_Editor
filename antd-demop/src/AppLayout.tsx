import React, { useState, useContext } from 'react';
import { Layout, Menu, Avatar, Badge, Space, Dropdown, theme } from 'antd';
import {
  UserOutlined,
  BellOutlined,
  DashboardOutlined,
  NodeIndexOutlined,
  FileSearchOutlined,
  SettingOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router';
import { BpmTranslateContext } from './App'; // 確保路徑正確


const { Header, Content, Sider } = Layout;

const AppLayout: React.FC = () => {
  const t = useContext(BpmTranslateContext); // 🌟 使用翻譯管道
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();

  // 1. 定義 EIP + BPM 標準選單結構
  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: t('Dashboard') || '個人首頁' },
    {
      key: 'workflow',
      icon: <NodeIndexOutlined />,
      label: '流程中心',
      children: [
        { key: '/todo', label: t('ToDo') },
        { key: '/BpmnEditor', label: t('FlowDesign') },
        { key: '/my-apply', label: t('我的申請') },
      ],
    },
    { key: '/docs', icon: <FileSearchOutlined />, label: '公文檔案' },
    { key: '/settings', icon: <SettingOutlined />, label: '系統設定' },
  ];

  // 2. 使用者下拉選單
  const userMenu = {
    items: [
      { key: 'profile', label: '個人帳號', icon: <UserOutlined /> },
      { key: 'logout', label: '登出系統', icon: <LogoutOutlined />, danger: true },
    ],
  };

  return (
    <Layout style={{ minHeight: '100vh' , minWidth:'100%' }}>
      {/* 側邊欄 */}
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth="0"
        theme="dark"
        style={{ zIndex: 100 }}
      >
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
          {collapsed ? 'B' : 'BPM System'}
        </div>
        <Menu 
          theme="dark" 
          mode="inline" 
          selectedKeys={[location.pathname]} 
          items={menuItems} 
          onClick={({ key }) => navigate(key)}
        />


        <Dropdown menu={userMenu}>
          <Space style={{ cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} />
            <span className="user-name" >Mingyi</span>
          </Space>
        </Dropdown>
      </Sider>

      <Layout style={{width:'100%'}}>

        {/* 內容區 */}
        <Content style={{ margin: '24px 16px', minHeight: 280 ,width:'100%' }}>
          <div style={{ padding: 24, background: colorBgContainer, borderRadius: borderRadiusLG, minHeight: '100%' , width:'100%'}}>
            {/* 這裡會渲染頁面內容 */}
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;