import { createContext } from 'react';

// 確保這裡的變數名稱是 defaultTranslator
export const defaultTranslator = (key) => key;

// 確保這裡的變數名稱是 BpmTranslateContext (無 N)
export const BpmTranslateContext = createContext(defaultTranslator);
