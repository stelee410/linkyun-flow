import { ApiResponse, LoginResponse, Session, Message, SharedSessionsResponse, MessagesResponse } from '../types';

const BASE_URL = 'https://linkyun.co/api/v1';

class ApiService {
  private baseUrl: string = 'https://linkyun.co/api/v1';

  constructor() {
    const savedUrl = localStorage.getItem('linkyun_api_url');
    if (savedUrl) {
      this.baseUrl = savedUrl;
    }
  }

  private getApiKey(): string | null {
    return localStorage.getItem('linkyun_api_key');
  }

  private setApiKey(key: string) {
    localStorage.setItem('linkyun_api_key', key);
  }

  private setBaseUrl(url: string) {
    let formattedUrl = url.replace(/\/$/, '');
    if (!formattedUrl.endsWith('/api/v1')) {
      formattedUrl = `${formattedUrl}/api/v1`;
    }
    this.baseUrl = formattedUrl;
    localStorage.setItem('linkyun_api_url', formattedUrl);
  }

  private clearAuth() {
    localStorage.removeItem('linkyun_api_key');
    localStorage.removeItem('linkyun_api_url');
    this.baseUrl = 'https://linkyun.co/api/v1';
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const apiKey = this.getApiKey();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'X-API-Key': apiKey } : {}),
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    const text = await response.text();

    if (!response.ok) {
      let errorMsg = 'API Request Failed';
      try {
        const errJson = JSON.parse(text);
        errorMsg = errJson.error?.message || errJson.message || errorMsg;
      } catch (e) {
        errorMsg = text || errorMsg;
      }

      if (response.status === 401) {
        this.clearAuth();
        window.location.reload();
      }
      throw new Error(errorMsg);
    }

    try {
      // Some APIs might return multiple JSON objects or prepended values
      // We try to find the first valid JSON object if parsing the whole thing fails
      let result: any;
      try {
        result = JSON.parse(text);
      } catch (e) {
        // If it fails with "Unexpected non-whitespace character after JSON", 
        // it might be that the server prepended something (like "true")
        // We attempt to find the first '{' and parse from there
        const firstBrace = text.indexOf('{');
        const firstBracket = text.indexOf('[');
        const start = (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) ? firstBrace : firstBracket;
        
        if (start !== -1) {
          result = JSON.parse(text.substring(start));
        } else {
          throw e;
        }
      }

      if (result && typeof result === 'object' && result.success !== undefined) {
        if (!result.success) {
          throw new Error(result.error?.message || 'API Request Failed');
        }
        return result.data;
      }
      return result;
    } catch (e) {
      console.error(`Failed to parse JSON from ${path}:`, text);
      throw e;
    }
  }

  async login(username: string, password: string, apiPath?: string): Promise<LoginResponse> {
    let targetBaseUrl = 'https://linkyun.co/api/v1';
    if (apiPath) {
      targetBaseUrl = apiPath.replace(/\/$/, '');
      if (!targetBaseUrl.endsWith('/api/v1')) {
        targetBaseUrl = `${targetBaseUrl}/api/v1`;
      }
    }
    const url = `${targetBaseUrl}/auth/login`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const result: ApiResponse<LoginResponse> = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error?.message || 'Login Failed');
    }

    this.setApiKey(result.data.api_key);
    if (apiPath) {
      this.setBaseUrl(apiPath);
    } else {
      localStorage.removeItem('linkyun_api_url');
      this.baseUrl = 'https://linkyun.co/api/v1';
    }
    
    return result.data;
  }

  logout() {
    this.clearAuth();
  }

  isLoggedIn(): boolean {
    return !!this.getApiKey();
  }

  getAvatarUrl(filename: string): string {
    const DEFAULT_AVATAR = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="32" fill="%23374151"/><path d="M32 34C24.268 34 18 27.732 18 20C18 12.268 24.268 6 32 6C39.732 6 46 12.268 46 20C46 27.732 39.732 34 32 34ZM32 38C44.15 38 54 47.85 54 60H10C10 47.85 19.85 38 32 38Z" fill="%239CA3AF"/></svg>`;
    if (!filename) return DEFAULT_AVATAR;
    if (filename.startsWith('http')) return filename;
    // The user said: 前端拼接 /api/v1/avatars/{filename} 得到完整 URL
    // Our baseUrl already ends with /api/v1
    return `${this.baseUrl}/avatars/${filename}`;
  }

  async getSessions(): Promise<Session[]> {
    const data = await this.request<SharedSessionsResponse>('/sessions/shared');
    
    if (!data || !data.sessions) {
      return [];
    }

    return data.sessions.map(s => {
      const agentId = s.agent?.id || s.session?.agent_id || s.agent_id;
      const userId = s.human?.id || s.session?.user_id || s.session?.human_id || s.user_id || s.human_id;
      
      return {
        id: s.session.id,
        uuid: s.session.uuid,
        title: s.session.title,
        status: s.session.status,
        source: s.session.source,
        message_count: s.session.message_count,
        total_tokens: s.session.total_tokens,
        verified: s.session.verified,
        created_at: s.session.created_at,
        updated_at: s.session.updated_at,
        last_message_at: s.session.last_message_at,
        agent: {
          id: agentId,
          uuid: s.agent.uuid,
          name: s.agent.name,
          code: s.agent.code,
          avatar: this.getAvatarUrl(s.agent.avatar),
          agent_type: s.agent.agent_type,
          online: s.agent.online,
          system_prompt: s.agent.system_prompt || s.agent.systemPrompt || s.agent.system_instruction || ''
        },
        user: {
          id: userId,
          uuid: s.human.uuid,
          name: s.human.display_name || s.human.username || 'User',
          avatar: this.getAvatarUrl(s.human.avatar),
          username: s.human.username,
          display_name: s.human.display_name
        },
        last_message: s.session.title || '',
        last_user_activity_at: s.session.last_message_at || s.session.updated_at || s.session.created_at,
        creator_handled_at: null,
        system_prompt: '',
        session_prompt: '',
        messages: []
      };
    });
  }

  async getSessionMessages(sessionId: string | number): Promise<Message[]> {
    const data = await this.request<MessagesResponse>(`/sessions/${sessionId}/messages`);
    
    if (!data || !data.messages) {
      return [];
    }

    return data.messages.map(m => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.created_at || new Date().toISOString(),
      attachments: m.attachments || []
    }));
  }

  async sendMessage(sessionId: string | number, content: string): Promise<Message> {
    const m = await this.request<any>(`/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });

    return {
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.created_at || new Date().toISOString(),
      attachments: m.attachments || []
    };
  }

  async verifySession(sessionId: string | number, verified: boolean): Promise<any> {
    return this.request(`/sessions/${sessionId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verified }),
    });
  }

  async updateSessionPrompt(sessionId: string | number, custom_prompt_patch: string, system_prompt?: string): Promise<any> {
    return this.request(`/sessions/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        custom_prompt_patch,
        customPromptPatch: custom_prompt_patch,
        session_prompt: custom_prompt_patch,
        sessionPrompt: custom_prompt_patch,
        system_prompt,
        systemPrompt: system_prompt,
        system_instruction: system_prompt
      }),
    });
  }

  async getUserPrompt(agentId: string | number, userId: string | number): Promise<string> {
    try {
      const data = await this.request<any>(`/agents/${agentId}/users/${userId}/prompt`);
      return data.prompt || '';
    } catch (e) {
      console.warn(`Failed to fetch user prompt for agent ${agentId} and user ${userId}:`, e);
      return '';
    }
  }

  async updateUserPrompt(agentId: string | number, userId: string | number, prompt: string): Promise<any> {
    // Try POST first as it's the most common for these endpoints
    // Send both 'prompt' and 'system_prompt' for maximum compatibility
    return this.request(`/agents/${agentId}/users/${userId}/prompt`, {
      method: 'POST',
      body: JSON.stringify({ 
        prompt,
        system_prompt: prompt,
        systemPrompt: prompt,
        system_instruction: prompt
      }),
    });
  }

  async getSessionPrompt(sessionId: string | number): Promise<{ system_prompt: string; custom_prompt_patch: string }> {
    try {
      const data = await this.request<any>(`/sessions/${sessionId}`);
      
      // The API response for a single session typically contains { session, agent, human }
      // We need to extract the agent and user (human) IDs to fetch the dedicated user prompt
      const agentId = data.agent?.id || data.agent_id || data.session?.agent_id || data.session?.agent?.id;
      const userId = data.human?.id || data.user?.id || data.user_id || data.session?.user_id || data.session?.human_id || data.session?.human?.id;

      let systemPrompt = '';
      if (agentId && userId) {
        systemPrompt = await this.getUserPrompt(agentId, userId);
      }

      const sessionObj = data.session || data;
      
      // Fallback to session/agent level prompts if dedicated user prompt is not found
      if (!systemPrompt) {
        systemPrompt = sessionObj.system_prompt || sessionObj.systemPrompt || sessionObj.system_instruction || 
                       data.agent?.system_prompt || data.agent?.systemPrompt || data.agent?.system_instruction || '';
      }

      return {
        system_prompt: systemPrompt,
        custom_prompt_patch: sessionObj.custom_prompt_patch || sessionObj.customPromptPatch || 
                             sessionObj.session_prompt || sessionObj.sessionPrompt || sessionObj.session_instruction || ''
      };
    } catch (e) {
      console.warn(`Failed to fetch session ${sessionId} details, using defaults:`, e);
      return { system_prompt: '', custom_prompt_patch: '' };
    }
  }

  async getAgentPrompt(agentId: string | number): Promise<string> {
    try {
      const data = await this.request<any>(`/agents/${agentId}`);
      return data.system_prompt || data.systemPrompt || data.system_instruction || '';
    } catch (e) {
      console.warn(`Failed to fetch agent ${agentId} details:`, e);
      return '';
    }
  }
}

export const api = new ApiService();
