import React, { useEffect, useRef, useState, useContext, useMemo } from 'react';
import BpmnModeler from 'bpmn-js/lib/Modeler';
import { Form, Input, Select, Card, Empty, Button,Collapse,Tag} from 'antd';
import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css'; //
import NODE_CONFIGS from './Config';
import camundaModdleDescriptor from 'camunda-bpmn-moddle/resources/camunda';
import { BpmTranslateContext } from './App';
import FlowSelector from './component/FlowSeletor'
import FlowService from './services/Flow_services';
import Modeler from 'bpmn-js/lib/Modeler';
import { layoutProcess } from 'bpmn-auto-layout';

const {Panel} = Collapse;


export default function BpmnEditor() {
    const containerRef = useRef<HTMLDivElement>(null);
    const modelerRef = useRef<any>(null);
    const t = useContext(BpmTranslateContext); // 🌟 使用翻譯管道
    
    // 🌟 狀態：儲存目前選中的節點資訊
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [form] = Form.useForm();
    // const [BpmNXML,setBpmNXML] = useState<string>(`<?xml version="1.0" encoding="UTF-8"?>
    //         <bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" 
    //                         xmlns:camunda="http://camunda.org/schema/1.0/bpmn"
    //                         targetNamespace="http://bpmn.io/schema/bpmn"
    //                         xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" 
    //                         xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" 
    //                         id="Definitions_1" 
    //                         targetNamespace="http://bpmn.io/schema/bpmn">
    //         <bpmn:process id="Process_1" isExecutable="false">
    //             <bpmn:startEvent id="StartEvent_1" />
    //         </bpmn:process>
    //         <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    //             <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
    //             <bpmndi:BPMNShape id="_BPMNShape_StartEvent_2" bpmnElement="StartEvent_1">
    //                 <dc:Bounds x="173" y="102" width="36" height="36" />
    //             </bpmndi:BPMNShape>
    //             </bpmndi:BPMNPlane>
    //         </bpmndi:BPMNDiagram>
    //         </bpmn:definitions>`) 


    const [BpmNXML,setBpmNXML] = useState<string>(`<?xml version="1.0" encoding="UTF-8"?>
            <bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" 
                            xmlns:camunda="http://camunda.org/schema/1.0/bpmn"
                            targetNamespace="http://bpmn.io/schema/bpmn"
                            xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" 
                            xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" 
                            id="Definitions_1" 
                            targetNamespace="http://bpmn.io/schema/bpmn">
            <bpmn:process id="Process_1" isExecutable="false">
                <bpmn:startEvent id="StartEvent_1" />
            </bpmn:process>
            <bpmndi:BPMNDiagram id="BPMNDiagram_1">
                <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
                <bpmndi:BPMNShape id="_BPMNShape_StartEvent_2" bpmnElement="StartEvent_1">
                    <dc:Bounds x="173" y="102" width="36" height="36" />
                </bpmndi:BPMNShape>
                </bpmndi:BPMNPlane>
            </bpmndi:BPMNDiagram>
            </bpmn:definitions>`) 

    const initializeBpmn = () => {

        if (!containerRef.current) return;

        containerRef.current.innerHTML = '';

        console.log(camundaModdleDescriptor)

        // 1. 初始化 Modeler
        const modeler = new BpmnModeler({
            container: containerRef.current,
            moddleExtensions: {
                camunda: camundaModdleDescriptor
            }
            // ... 其他設定
        });

        modelerRef.current = modeler;


        try {
            // 🌟 核心：等待 XML 導入完成
            const layoutedXml = layoutProcess(BpmNXML);


            modeler.importXML(layoutedXml);

            // 導入成功後，進行縮放
            const canvas: any = modeler.get('canvas');
            canvas.zoom('fit-viewport');

        } catch (err) {
            // 這裡會抓到 XML 格式錯誤或掛載錯誤
            console.error('導入失敗:', err);
        }

        modeler.on('selection.changed', (e: any) => {
            const element = e.newSelection[0]; // 拿取目前點擊的第一個節點

            if (element) {
                setSelectedElement(element);


                console.log('你選中了節點:', element.id, '類型是:', element.type , 'SID是:' ,element.businessObject.get('camunda:NODE_SID'));
                // 🌟 2. 更新 React State，讓右邊選單知道要顯示了

                
                // 🌟 3. 將節點數據填入 AntD 表單
                form.setFieldsValue({
                    id: element.businessObject.id,
                    name: element.businessObject.name || '',
                    NODE_SID : element.businessObject.get('camunda:NODE_SID'),
                    NODE_FlowId : element.businessObject.get('camunda:NODE_FlowId'),
                    NODE_FlowNodeType : element.businessObject.get('camunda:NODE_FlowNodeType'),
                    NODE_FlowNodeName : element.businessObject.get('camunda:NODE_FlowNodeName'),
                    NODE_FlowNodePreviousNodeId : element.businessObject.get('camunda:NODE_FlowNodePreviousNodeId'),
                    NODE_FlowNodeNextNodeId : element.businessObject.get('camunda:NODE_FlowNodeNextNodeId'),
                    NODE_FlowNodeRejectNodeId : element.businessObject.get('camunda:NODE_FlowNodeRejectNodeId'),
                    NODE_FlowNodeHight : element.businessObject.get('camunda:NODE_FlowNodeHight'),
                    NODE_FlowNodeWidth : element.businessObject.get('camunda:NODE_FlowNodeWidth'),
                    NODE_FlowNodeRePreNodeId : element.businessObject.get('camunda:NODE_FlowNodeRePreNodeId'),
                    NODE_UsingFormId : element.businessObject.get('camunda:NODE_UsingFormId'),
                    NODE_NullProcess : element.businessObject.get('camunda:NODE_NullProcess'),
                    NODE_AllowTakeback : element.businessObject.get('camunda:NODE_AllowTakeback'),
                    NODE_AllowCancel : element.businessObject.get('camunda:NODE_AllowCancel'),
                    NODE_AllowDefineReNode : element.businessObject.get('camunda:NODE_AllowDefineReNode'),
                    NODE_AllowTransfer : element.businessObject.get('camunda:NODE_AllowTransfer'),
                    NODE_AllowAgent : element.businessObject.get('camunda:NODE_AllowAgent'),
                    NODE_AllowAdd : element.businessObject.get('camunda:NODE_AllowAdd'),
                    NODE_AllowInform : element.businessObject.get('camunda:NODE_AllowInform'),
                    NODE_AllowBatch : element.businessObject.get('camunda:NODE_AllowBatch'),
                    NODE_InformType : element.businessObject.get('camunda:NODE_InformType'),
                    NODE_RejectMode : element.businessObject.get('camunda:NODE_RejectMode'),
                    NODE_TakebackMode : element.businessObject.get('camunda:NODE_TakebackMode'),
                    NODE_UseParameter : element.businessObject.get('camunda:NODE_UseParameter'),
                    NODE_ParameterColID : element.businessObject.get('camunda:NODE_ParameterColID'),
                    NODE_ParameterReferValue : element.businessObject.get('camunda:NODE_ParameterReferValue'),
                    NODE_SignBaseNode : element.businessObject.get('camunda:NODE_SignBaseNode'),
                    NODE_ProgressType : element.businessObject.get('camunda:NODE_ProgressType'),
                    NODE_ApproveCase : element.businessObject.get('camunda:NODE_ApproveCase'),
                    NODE_ApprovePercent : element.businessObject.get('camunda:NODE_ApprovePercent'),
                    NODE_DisplayColSql : element.businessObject.get('camunda:NODE_DisplayColSql'),
                    NODE_DisplayColConSql : element.businessObject.get('camunda:NODE_DisplayColConSql'),
                    NODE_NodePage : element.businessObject.get('camunda:NODE_NodePage'),
                    NODE_DispSeq : element.businessObject.get('camunda:NODE_DispSeq'),
                    NODE_ToolTip : element.businessObject.get('camunda:NODE_ToolTip'),
                    NODE_NeedComment : element.businessObject.get('camunda:NODE_NeedComment'),
                    NODE_IsDisplay : element.businessObject.get('camunda:NODE_IsDisplay'),
                    NODE_AllowAfterSign : element.businessObject.get('camunda:NODE_AllowAfterSign'),
                    NODE_AllowAgentCompany : element.businessObject.get('camunda:NODE_AllowAgentCompany'),
                    NODE_AgentCompanyDefault : element.businessObject.get('camunda:NODE_AgentCompanyDefault'),
                    NODEUSER_SID : element.businessObject.get('camunda:NODEUSER_SID'),
                    NODEUSER_FlowNodeId : element.businessObject.get('camunda:NODEUSER_FlowNodeId'),
                    NODEUSER_SignType : element.businessObject.get('camunda:NODEUSER_SignType'),
                    NODEUSER_DirSignID : element.businessObject.get('camunda:NODEUSER_DirSignID'),
                    NODEUSER_DirDeptID : element.businessObject.get('camunda:NODEUSER_DirDeptID'),
                    NODEUSER_DirGroup : element.businessObject.get('camunda:NODEUSER_DirGroup'),
                    NODEUSER_DirSignAuth : element.businessObject.get('camunda:NODEUSER_DirSignAuth'),
                    NODEUSER_DeptBegin : element.businessObject.get('camunda:NODEUSER_DeptBegin'),
                    NODEUSER_DeptUntil : element.businessObject.get('camunda:NODEUSER_DeptUntil'),
                    NODEUSER_LevelBegin : element.businessObject.get('camunda:NODEUSER_LevelBegin'),
                    NODEUSER_LevelUntil : element.businessObject.get('camunda:NODEUSER_LevelUntil'),
                    NODEUSER_SignUntil : element.businessObject.get('camunda:NODEUSER_SignUntil'),

                    
                    // 這裡可以根據不同節點類型填入不同預設值
                });


            

            } else {
                // 如果點擊空白處，清空選取狀態
                setSelectedElement(null);
            }
        });


        return () => {
            modeler.destroy();
        };
    }
    useEffect(() => {
        initializeBpmn()

    }, [form]); // 確保只跑一次

    const configs = selectedElement ? (NODE_CONFIGS[selectedElement.type] || []) : [];

    console.log(configs)

    const groupedConfigs = configs.reduce((acc, field) => {

        // 判斷前綴，如果都不符合就歸類到 'OTHER'
        let groupKey = 'OTHER';
        if (field.labelkey.startsWith('NODE_')) groupKey = 'NODE';
        if (field.labelkey.startsWith('NODEUSER_')) groupKey = 'NODEUSER';
        if (field.labelkey.startsWith('NODECONDITION')) groupKey = 'NODECONDITION';

        if (!acc[groupKey]) acc[groupKey] = [];
        acc[groupKey].push(field);
        return acc;

    }, { NODE: [], NODEUSER: [], NODECONDITION: [], OTHER: [] });



    // 🌟 當表單內容改變時，同步回 BPMN 節點
    const onValuesChange = (changedValues: any) => {
        if (!selectedElement || !modelerRef.current) return;

        console.log(selectedElement)
        const modeling = modelerRef.current.get('modeling');
        // 使用 modeling 服務更新屬性，這樣才會有「復原/重做」的功能
        modeling.updateProperties(selectedElement, changedValues);

    };

    const export_bpmN_xml = async () => {
        const modeling = modelerRef.current.get('modeling');

        if (!modelerRef.current) return;

        try {
            // 1. 呼叫 saveXML 取得最新的 XML 字串
            // format: true 會讓 XML 自動排版縮排，方便人類閱讀
            const { xml } = await modelerRef.current.saveXML({ format: true });


            console.log(xml)
            // 2. 建立一個 Blob 物件 (將字串轉為檔案)
            const blob = new Blob([xml], { type: 'application/xml' });

            // 3. 建立一個隱藏的下載連結 (a 標籤)
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            // 設定下載檔名 (可以加上時間戳記)
            link.download = `process_diagram_${new Date().getTime()}.bpmn`;

            // 4. 觸發點擊並清理
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url); // 釋放記憶體

            console.log('XML 導出成功！');
        } catch (err) {
            console.error('導出失敗:', err);
        }
    };




    const [currentFlow, setCurrentFlow] = useState<{ id: string, name: string } | null>(null);

    const handleFlowSelect = (flow: { id: string, name: string }) => {
        setCurrentFlow(flow); // 更新當前流程狀態


        if(currentFlow){
            console.log(currentFlow.SID)

            const importXML = async() => 
            {
                var FlowXML = await FlowService.GetFlowXMLByFlowID(currentFlow.SID);


                console.log(FlowXML);

                // const layoutedXml = await layoutProcess(FlowXML);
                
                modelerRef.current.importXML(FlowXML);
            }

            importXML();

        }


    };


    const renderFormField = (field) => (
        <Form.Item
            key={field.labelkey}
            label={t(field.labelkey)}
            name={field.labelkey}
        >
            {field.type === 'input' && <Input />}
            
            {field.type === 'select' && (
                <Select options={field.options} placeholder="請選擇" />
            )}

            {field.type === 'textarea' && (
                <Input.TextArea rows={4} placeholder={field.placeholder} />
            )}

            {field.type === 'date' && <Input type="date" />}
        </Form.Item>
    );
    return (

        <div style={{ display: 'flex', height: '100vh', width: '100vw' }}>

            <div style={{ height: '100%', borderRight: '1px solid #ddd', background: '#f5f5f5' }}>
                <FlowSelector onSelect={handleFlowSelect} />
            </div>
            {/* 左側畫布 */}
            <Button onClick={export_bpmN_xml}>
                {t("export_BpmN")}
            </Button>

            <div ref={containerRef} style={{ border: '1px solid #eee', width: '100%', height: '100vh', display: 'flex', position: 'relative' }} />

            {/* 右側 Ant Design 屬性面板 */}
            <div style={{ width: 300, padding: 16, background: '#fafafa', borderLeft: '1px solid #ddd', maxHeight:'100vh',overflowY:'auto' }}>
                {selectedElement ? (
                    <Card title="節點屬性設定" size="small">
                        {/* 🌟 Key Point: 當選取不同節點時，強制銷毀並重建 Form，避免舊資料殘留 */}
                        <Form
                            key={selectedElement.id}
                            form={form}
                            layout="vertical"
                            onValuesChange={onValuesChange}
                        >
                            {configs.length > 0 ? (
                            <Collapse defaultActiveKey={['NODE', 'NODEUSER']} ghost>
                                {/* 節點相關設定分組 */}
                                {groupedConfigs.NODE.length > 0 && (
                                    <Panel header={<b><Tag color="blue">節點屬性 (NODE)</Tag></b>} key="NODE">
                                        {groupedConfigs.NODE.map(field => renderFormField(field))}
                                    </Panel>
                                )}

                                {/* 用戶相關設定分組 */}
                                {groupedConfigs.NODEUSER.length > 0 && (
                                    <Panel header={<b><Tag color="orange">人員設定 (NODEUSER)</Tag></b>} key="NODEUSER">
                                        {groupedConfigs.NODEUSER.map(field => renderFormField(field))}
                                    </Panel>
                                )}

                                {groupedConfigs.NODECONDITION.length > 0 && (
                                    <Panel header={<b><Tag color="red">人員設定 (NODECONDITION)</Tag></b>} key="NODECONDITION">
                                        {groupedConfigs.NODECONDITION.map(field => renderFormField(field))}
                                    </Panel>
                                )}

                                {/* 其他未分類設定 */}
                                {groupedConfigs.OTHER.length > 0 && (
                                    <Panel header="其他設定" key="OTHER">
                                        {groupedConfigs.OTHER.map(field => renderFormField(field))}
                                    </Panel>
                                )}
                            </Collapse>
                        ) : (
                            <Empty description="此節點無可設定屬性" />
                        )}
                        </Form>
                    </Card>
                ) : (
                    <Empty description="請點擊任意節點" style={{ marginTop: 100 }} />
                )}
            </div>
        </div>
    );
}