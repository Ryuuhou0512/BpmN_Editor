import React, { useState, useEffect, createContext } from 'react';
import { CustomTranslateModule } from './CustomTranslate';
import AppLayout from './AppLayout';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BpmnEditor from './BpmnEditor';


// 🌟 1. 在元件外面建立 Context 管道
export const BpmTranslateContext = createContext((key) => key);

const App = () => {
  // 🌟 2. 使用 useState 來儲存目前的翻譯函式
  // 預設值給它一個簡單的 function，避免畫面崩潰
  const [translator, setTranslator] = useState(() => (key) => key);

  useEffect(() => {
    // 🌟 3. 在這裡更新翻譯函式
    if (CustomTranslateModule) {
      setTranslator(() => CustomTranslateModule.customTranslate);}
  }, []);

  // 為了方便閱讀，我們把 translator 簡寫為 t
  const t = translator

    //這是用來測試branch 用的的的的


  return (
    // 🌟 4. 使用 .Provider 並將最新的 t 傳入 value
    <BrowserRouter>
        <BpmTranslateContext.Provider value={t}>
      <Routes>
        <Route path="/" element={<AppLayout />}>
            {/* 子路由會被填入到 AppLayout 的 <Outlet /> 位置 */}
            <Route path="BpmnEditor" element={<BpmnEditor/>} />
        </Route>
      </Routes>
    </BpmTranslateContext.Provider>
    </BrowserRouter>

  );
};

export default App;