import { useState,useMemo, useEffect } from 'react';
import {Flex, Spin,Card, Input, List, Badge, Empty, Typography } from 'antd';
import { SearchOutlined, FileTextOutlined } from '@ant-design/icons';
import FlowService ,{FlowMain} from '../services/Flow_services';

const { Search } = Input;
const { Text } = Typography;

// 1. 模擬流程資料 (實務上這會從 API 取得)
const MOCK_FLOWS = [
  { id: '1', name: '請假審核流程', version: 'V1.0', status: 'published' },
  { id: '2', name: '報支申請流程', version: 'V2.1', status: 'draft' },
  { id: '3', name: '採購核決流程', version: 'V1.2', status: 'published' },
  { id: '4', name: '加班申請流程', version: 'V1.0', status: 'published' },
];


export default function FlowSelector({ onSelect }) {
  const [Select_Flow,setSelect_Flow] = useState<FlowMain[]>([]);
  const [searchText, setSearchText] = useState('');






  useEffect(() => {

    const GetFlow = async ()=> {
      setSelect_Flow(await FlowService.GetFlows());
    
    }
    
    console.log(Select_Flow);

    GetFlow();

  },[]);


  
  // 2. 🌟 關鍵：搜尋過濾邏輯
  // 使用 useMemo 確保效能，只有在清單或搜尋文字改變時才重新計算
  const filteredData = useMemo(() => {
    
    if (!searchText) return Select_Flow;

    return Select_Flow.filter((item) => {
      // 確保使用正確的欄位名稱 (例如 FlowName)
      const name = item.FlowName || ''; 
      return name.toLowerCase().includes(searchText.toLowerCase());
    });

    
  }, [searchText,Select_Flow]);

  return (
<Card title="流程選擇" size="small" style={{ width: 350 }}>
    <Search  
    onChange={(e) => setSearchText(e.target.value)}
    
    /* ...搜尋框屬性 */ />
    
    <Spin spinning={false}>
      <Flex vertical gap="small" style={{ maxHeight: '100vh', overflowY: 'auto', marginTop: 16 }}>
        {filteredData.map((item) => (
          <div
            key={item.SID}
            onClick={() => onSelect(item)}
            style={{
              padding: '12px',
              borderBottom: '1px solid #f0f0f0',
              cursor: 'pointer',
              borderRadius: '6px',
              transition: 'all 0.3s'
            }}
            // 簡單的 hover 效果
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e6f7ff'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Flex justify="space-between" align="center">
              <Flex vertical>
                <Typography.Text strong>{item.FlowName}</Typography.Text>
                <Typography.Text type="secondary">版本: {item.version}</Typography.Text>
              </Flex>
              <Badge status={item.status === 'published' ? 'success' : 'default'} />
            </Flex>
          </div>
        ))}
      </Flex>
    </Spin>
  </Card>
  );
}