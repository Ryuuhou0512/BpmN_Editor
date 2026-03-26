// src/services/flowService.ts
import { Await } from 'react-router-dom';
import request from './request';

export interface FlowMain {
    SID: string;
}

// 定義 API 集合物件
const FlowService = {
    // 1. 獲取流程列表
    GetFlows: async () => {

        var response = await request.get<any, FlowMain[]>('/GetFlows');

        return response;

    },

    // 2. 根據 ID 獲取 XML
    GetFlowXMLByFlowID: async (id: string) => {
        var response = await request.get<any, { xml: string }>(`/GetFlowsBpmNXML?FlowID=${id}`);


        return response;


    },

    // 3. 儲存流程
    saveFlow: (data: { id: string, xml: string, name: string }) => {
        return request.post('/flows/save', data);
    },

    // 4. 取得使用者列表 (給下拉選單用)
    getUsers: () => {
        return request.get<any, { label: string; value: string }[]>('/users/options');
    }
};

export default FlowService;