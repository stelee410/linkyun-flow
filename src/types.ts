export interface Agent {
  id: string | number;
  uuid?: string;
  name: string;
  avatar: string;
  code?: string;
  description?: string;
  agent_type?: string;
  online?: boolean;
  system_prompt?: string;
  systemPrompt?: string;
  system_instruction?: string;
}

export interface User {
  id: string | number;
  uuid?: string;
  name: string;
  avatar: string;
  username?: string;
  display_name?: string;
}

export interface Message {
  id: string | number;
  role: 'user' | 'agent' | 'creator' | 'assistant';
  content: string;
  timestamp: string;
  attachments?: any[];
}

export interface Session {
  id: string | number;
  uuid?: string;
  title?: string;
  status?: string;
  source?: string;
  message_count?: number;
  total_tokens?: number;
  agent: Agent;
  user: User;
  last_message: string;
  last_user_activity_at: string;
  creator_handled_at: string | null;
  verified: boolean;
  system_prompt?: string;
  systemPrompt?: string;
  system_instruction?: string;
  session_prompt?: string;
  sessionPrompt?: string;
  session_instruction?: string;
  custom_prompt_patch?: string;
  customPromptPatch?: string;
  messages?: Message[];
  metadata?: any;
  created_at?: string;
  updated_at?: string;
  last_message_at?: string;
  // Compatibility aliases
  lastMessage?: string;
  lastUserActivityAt?: string;
  creatorHandledAt?: string | null;
}

export interface SharedH2ASession {
  session: {
    id: number;
    uuid: string;
    title: string;
    status: string;
    source: string;
    message_count: number;
    total_tokens: number;
    verified: boolean;
    created_at: string;
    updated_at: string;
    last_message_at: string;
  };
  agent: Agent;
  human: User;
}

export interface SharedSessionsResponse {
  sessions: SharedH2ASession[];
}

export interface MessagesResponse {
  messages: any[];
  total: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    message: string;
  };
}

export interface LoginResponse {
  api_key: string;
  creator: any;
  user: any;
  workspace?: any;
}
