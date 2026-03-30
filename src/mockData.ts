import { Session } from './types';

const DEFAULT_AVATAR = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="32" fill="%23374151"/><path d="M32 34C24.268 34 18 27.732 18 20C18 12.268 24.268 6 32 6C39.732 6 46 12.268 46 20C46 27.732 39.732 34 32 34ZM32 38C44.15 38 54 47.85 54 60H10C10 47.85 19.85 38 32 38Z" fill="%239CA3AF"/></svg>`;

export const getMockSessions = (lang: 'zh' | 'en'): Session[] => {
  if (lang === 'zh') {
    return [
      {
        id: 's1',
        agent: {
          id: 'a1',
          name: 'Nexus 核心',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u1',
          name: '陈明',
          avatar: DEFAULT_AVATAR,
        },
        last_message: '如何使用新 API 优化我的工作流？',
        last_user_activity_at: '2026-03-29T01:50:00Z',
        creator_handled_at: '2026-03-29T01:45:00Z',
        verified: false,
        system_prompt: '你是一位精通云基础设施的高效技术助手。',
        session_prompt: '重点关注 AWS Lambda 和 Terraform。',
        messages: [
          { id: 'm1', role: 'user', content: '你好', timestamp: '2026-03-29T01:40:00Z' },
          { id: 'm2', role: 'agent', content: '你好，陈明，有什么我可以帮你的吗？', timestamp: '2026-03-29T01:41:00Z' },
          { id: 'm3', role: 'user', content: '如何使用新 API 优化我的工作流？', timestamp: '2026-03-29T01:50:00Z' },
        ],
      },
      {
        id: 's2',
        agent: {
          id: 'a2',
          name: '灵感缪斯',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u2',
          name: '张小雅',
          avatar: DEFAULT_AVATAR,
        },
        last_message: '谢谢你的诗！',
        last_user_activity_at: '2026-03-28T22:00:00Z',
        creator_handled_at: null,
        verified: true,
        system_prompt: '你是一位创意写作助手。',
        session_prompt: '使用轻快活泼的语气。',
        messages: [
          { id: 'm4', role: 'user', content: '帮我写一首关于春天的诗。', timestamp: '2026-03-28T21:55:00Z' },
          { id: 'm5', role: 'agent', content: '春风拂面花儿开...', timestamp: '2026-03-28T21:56:00Z' },
          { id: 'm6', role: 'user', content: '谢谢你的诗！', timestamp: '2026-03-28T22:00:00Z' },
        ],
      },
      {
        id: 's3',
        agent: {
          id: 'a1',
          name: 'Nexus 核心',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u3',
          name: '李伟',
          avatar: DEFAULT_AVATAR,
        },
        last_message: '服务器宕机了吗？',
        last_user_activity_at: '2026-03-29T01:30:00Z',
        creator_handled_at: '2026-03-29T01:35:00Z',
        verified: false,
        system_prompt: '你是一位技术支持专员。',
        session_prompt: '',
        messages: [
          { id: 'm7', role: 'user', content: '服务器宕机了吗？', timestamp: '2026-03-29T01:30:00Z' },
        ],
      },
      {
        id: 's4',
        agent: {
          id: 'a3',
          name: '数据可视化专家',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u4',
          name: '王芳',
          avatar: DEFAULT_AVATAR,
        },
        last_message: '你能根据这些数据生成图表吗？',
        last_user_activity_at: '2026-03-29T01:55:00Z',
        creator_handled_at: '2026-03-29T01:50:00Z',
        verified: false,
        system_prompt: '你是一位数据可视化专家。',
        session_prompt: '使用 D3.js 概念。',
        messages: [
          { id: 'm8', role: 'user', content: '你能根据这些数据生成图表吗？', timestamp: '2026-03-29T01:55:00Z' },
        ],
      },
    ];
  } else {
    return [
      {
        id: 's1',
        agent: {
          id: 'a1',
          name: 'Nexus Prime',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u1',
          name: 'Alex Chen',
          avatar: DEFAULT_AVATAR,
        },
        last_message: 'How can I optimize my workflow using the new API?',
        last_user_activity_at: '2026-03-29T01:50:00Z',
        creator_handled_at: '2026-03-29T01:45:00Z',
        verified: false,
        system_prompt: 'You are a highly efficient technical assistant specialized in cloud infrastructure.',
        session_prompt: 'Focus on AWS Lambda and Terraform.',
        messages: [
          { id: 'm1', role: 'user', content: 'Hello', timestamp: '2026-03-29T01:40:00Z' },
          { id: 'm2', role: 'agent', content: 'Hi Alex, how can I help?', timestamp: '2026-03-29T01:41:00Z' },
          { id: 'm3', role: 'user', content: 'How can I optimize my workflow using the new API?', timestamp: '2026-03-29T01:50:00Z' },
        ],
      },
      {
        id: 's2',
        agent: {
          id: 'a2',
          name: 'Creative Muse',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u2',
          name: 'Sarah Jenkins',
          avatar: DEFAULT_AVATAR,
        },
        last_message: 'Thanks for the poem!',
        last_user_activity_at: '2026-03-28T22:00:00Z',
        creator_handled_at: null,
        verified: true,
        system_prompt: 'You are a creative writing assistant.',
        session_prompt: 'Use a whimsical tone.',
        messages: [
          { id: 'm4', role: 'user', content: 'Write me a poem about spring.', timestamp: '2026-03-28T21:55:00Z' },
          { id: 'm5', role: 'agent', content: 'Flowers bloom in the sun...', timestamp: '2026-03-28T21:56:00Z' },
          { id: 'm6', role: 'user', content: 'Thanks for the poem!', timestamp: '2026-03-28T22:00:00Z' },
        ],
      },
      {
        id: 's3',
        agent: {
          id: 'a1',
          name: 'Nexus Prime',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u3',
          name: 'David Miller',
          avatar: DEFAULT_AVATAR,
        },
        last_message: 'Is the server down?',
        last_user_activity_at: '2026-03-29T01:30:00Z',
        creator_handled_at: '2026-03-29T01:35:00Z',
        verified: false,
        system_prompt: 'You are a technical support agent.',
        session_prompt: '',
        messages: [
          { id: 'm7', role: 'user', content: 'Is the server down?', timestamp: '2026-03-29T01:30:00Z' },
        ],
      },
      {
        id: 's4',
        agent: {
          id: 'a3',
          name: 'Data Viz Pro',
          avatar: DEFAULT_AVATAR,
        },
        user: {
          id: 'u4',
          name: 'Elena Rodriguez',
          avatar: DEFAULT_AVATAR,
        },
        last_message: 'Can you generate a chart for this data?',
        last_user_activity_at: '2026-03-29T01:55:00Z',
        creator_handled_at: '2026-03-29T01:50:00Z',
        verified: false,
        system_prompt: 'You are a data visualization expert.',
        session_prompt: 'Use D3.js concepts.',
        messages: [
          { id: 'm8', role: 'user', content: 'Can you generate a chart for this data?', timestamp: '2026-03-29T01:55:00Z' },
        ],
      },
    ];
  }
};
