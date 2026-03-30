/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'zh' | 'en';

export const translations = {
  zh: {
    user: '用户',
    pending: '条待处理',
    allSynced: '已全部同步',
    activeSession: '活跃会话',
    verified: '已验证',
    verify: '验证',
    stream: '消息流',
    logic: '逻辑配置',
    systemPrompt: '用户级prompt',
    sessionPrompt: '会话级prompt',
    placeholderAgent: '定义用户级行为...',
    placeholderContext: '定义当前会话背景...',
    placeholderIntervene: '介入对话流程...',
    discard: '放弃修改',
    commit: '提交并同步',
    loginTitle: 'FLOW 节点验证',
    username: '用户名',
    password: '密码',
    apiPath: 'API 路径',
    login: '进入系统',
    logout: '退出',
    welcome: '欢迎回来',
  },
  en: {
    user: 'User',
    pending: 'PENDING',
    allSynced: 'All Synchronized',
    activeSession: 'Active Session',
    verified: 'Verified',
    verify: 'Verify',
    stream: 'Stream',
    logic: 'Logic',
    systemPrompt: 'User Prompt',
    sessionPrompt: 'Session Prompt',
    placeholderAgent: 'Define user-level behavior...',
    placeholderContext: 'Define current session context...',
    placeholderIntervene: 'Intervene in the flow...',
    discard: 'Discard',
    commit: 'Commit & Sync',
    loginTitle: 'FLOW Node Auth',
    username: 'Username',
    password: 'Password',
    apiPath: 'API Path',
    login: 'Enter System',
    logout: 'Logout',
    welcome: 'Welcome Back',
  }
};

export const DEFAULT_AVATAR = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="32" fill="%23374151"/><path d="M32 34C24.268 34 18 27.732 18 20C18 12.268 24.268 6 32 6C39.732 6 46 12.268 46 20C46 27.732 39.732 34 32 34ZM32 38C44.15 38 54 47.85 54 60H10C10 47.85 19.85 38 32 38Z" fill="%239CA3AF"/></svg>`;
