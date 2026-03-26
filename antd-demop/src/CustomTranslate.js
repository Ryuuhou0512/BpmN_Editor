// 引入你的中文翻譯字典
import translations_zh_CN from './zh_CN'; 

/**
 * 這是覆寫 bpmn-js 內建 translate 服務的核心函數。
 * 它會首先在我們的字典中查找翻譯，如果找不到，則回傳原始 Key。
 * * @param {string} template - 要翻譯的原始 Key (e.g., 'Task' 或 'Append {type}')
 * @param {object} [replacements] - 用於替換 Key 中佔位符 (如 {type}) 的物件
 */

// todo 在這裡可以加上不同的語言包，就可以達到多語系功能 20251015 by mingyi
function customTranslate(template, replacements) {

  
  replacements = replacements || {};

  const userLang = navigator.language || navigator.userLanguage;


  // 1. 在我們提供的中文字典中查找
  let translated = translations_zh_CN[template];

  // 2. 如果找到翻譯，則使用中文；否則回退到原始 Key
  if (translated) {
    template = translated;
  }
  
  // 3. 替換佔位符 (例如：將 '附加 {type}' 中的 {type} 替換為 '任務')
  return template.replace(/{([^}]+)}/g, function(_, key) {
    return replacements[key] || '{' + key + '}';
  });
}

/**
 * 匯出一個 bpmn-js 模組，它將覆寫內建的 'translate' 服務。
 * 這是讓 bpmn-js 依賴注入系統知道使用我們 customTranslate 函數的標準方式。
 */
export const CustomTranslateModule = {
  // 覆寫內建的 'translate' 服務
  customTranslate
};