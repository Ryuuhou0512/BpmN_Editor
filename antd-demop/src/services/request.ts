// src/services/request.ts
import axios from 'axios';
import { message } from 'antd';

// 1. 建立 Axios 實體
const api_service = axios.create({
  baseURL: 'https://localhost:44399/TTEBPM', // 你的後端基礎路徑，例如 http://localhost:8080/api
  timeout: 10000,  // 請求超時時間
});

// 2. 請求攔截器 (Request Interceptor)
// 在發出請求前，自動把 Token 塞進去
api_service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // 假設 token 存在這裡
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 3. 回應攔截器 (Response Interceptor)
// 統一處理 401, 500 等錯誤，不用在每個頁面都寫 try-catch
api_service.interceptors.response.use(
  (response) => {
    // 這裡可以直接回傳 response.data，讓頁面拿到的資料更乾淨
    return response.data;
  },
  (error) => {
    // 統一錯誤處理
    const msg = error.response?.data?.message || '網路連線異常';
    message.error(msg);
    return Promise.reject(error);
  }
);

export default api_service;