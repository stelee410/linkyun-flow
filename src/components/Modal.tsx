import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Zap, Bot, ShieldCheck, X, Send } from 'lucide-react';
import { Session, Message } from '../types';
import { api } from '../services/api';
import { translations, Language, DEFAULT_AVATAR } from '../constants';

interface ModalProps {
  session: Session;
  onClose: () => void;
  onSave: (updated: Session) => void;
  onUpdate?: (updated: Session) => void;
  lang: Language;
}

export const Modal: React.FC<ModalProps> = ({ session, onClose, onSave, onUpdate, lang }) => {
  const [activeTab, setActiveTab] = useState<'stream' | 'logic'>('stream');
  const [message, setMessage] = useState('');
  const [sysPrompt, setSysPrompt] = useState(
    session.system_prompt || 
    session.systemPrompt || 
    session.agent?.system_prompt || 
    session.agent?.systemPrompt || 
    ''
  );
  const [sessPrompt, setSessPrompt] = useState(
    session.session_prompt || 
    session.sessionPrompt || 
    session.custom_prompt_patch || 
    session.customPromptPatch || 
    ''
  );
  const [isVerified, setIsVerified] = useState(session.verified);
  const [messages, setMessages] = useState<Message[]>(session.messages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const t = translations[lang];
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const data = await api.getSessionPrompt(session.id);
        setSysPrompt(data.system_prompt);
        setSessPrompt(data.custom_prompt_patch);
      } catch (err) {
        console.error('Failed to fetch prompts:', err);
      }
    };
    fetchPrompts();
  }, [session.id]);

  useEffect(() => {
    const fetchMessages = async () => {
      setIsMessagesLoading(true);
      try {
        const data = await api.getSessionMessages(session.id);
        if (Array.isArray(data)) {
          setMessages(data);
        }
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      } finally {
        setIsMessagesLoading(false);
      }
    };
    fetchMessages();
  }, [session.id]);

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const result = await api.pushMessage(
        session.user?.id,
        session.agent?.id,
        message,
        session.id
      );
      setMessages(prev => [...prev, {
        id: result.message_id || Date.now(),
        role: 'assistant',
        content: message,
        timestamp: new Date().toISOString(),
        attachments: [],
      }]);
      setMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVerify = async () => {
    const nextState = !isVerified;
    try {
      await api.verifySession(session.id, nextState);
      setIsVerified(nextState);
      const now = new Date().toISOString();
      onUpdate?.({ ...session, verified: nextState, updated_at: now });
    } catch (err) {
      console.error('Failed to verify session:', err);
    }
  };

  const [commitError, setCommitError] = useState<string | null>(null);

  const handleCommit = async () => {
    setIsLoading(true);
    setCommitError(null);
    try {
      // Update User Level Prompt via the specific endpoint if possible
      if (session.agent?.id && session.user?.id) {
        await api.updateUserPrompt(session.agent.id, session.user.id, sysPrompt);
      }

      // Update session prompt (custom_prompt_patch) AND system_prompt
      await api.updateSessionPrompt(session.id, sessPrompt, sysPrompt);

      onSave({
        ...session,
        system_prompt: sysPrompt,
        session_prompt: sessPrompt,
        verified: isVerified,
        messages: messages,
        creator_handled_at: new Date().toISOString()
      });
    } catch (err: any) {
      const msg = err?.message || 'Failed to save prompts';
      setCommitError(msg);
      console.error('Failed to update session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-50 flex flex-col bg-bg-main"
    >
      {/* High-Tech Header */}
      <div className="flex items-center justify-between p-4 border-b border-border-main bg-bg-card/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img src={session.agent?.avatar || DEFAULT_AVATAR} className="w-10 h-10 rounded-xl object-cover border border-border-main" referrerPolicy="no-referrer" />
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 ${session.agent?.online ? 'bg-brand-neon' : 'bg-brand-purple'} rounded-full border-2 border-bg-main ${session.agent?.online ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <h2 className="text-sm font-display font-black text-text-main tracking-tight">{session.agent?.name || 'Agent'}</h2>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-text-muted uppercase tracking-widest font-mono">{t.user}: {session.user?.name || 'User'}</span>
              <div className="w-1 h-1 rounded-full bg-border-main" />
              <span className="text-[9px] text-brand-purple font-bold uppercase tracking-widest">{session.total_tokens || 0} TOKENS</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Persistent Verification Toggle in Header */}
          <button 
            onClick={handleToggleVerify}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all duration-300 shadow-sm ${
              isVerified 
                ? 'bg-brand-neon/20 border-brand-neon/50 text-brand-neon' 
                : 'bg-brand-purple text-white border-brand-purple hover:bg-brand-purple/90 hover:shadow-lg hover:shadow-brand-purple/20'
            }`}
          >
            <ShieldCheck size={16} className={isVerified ? 'animate-pulse' : ''} />
            <span className="text-[11px] font-black uppercase tracking-widest">{isVerified ? t.verified : t.verify}</span>
          </button>
          
          <button onClick={onClose} className="p-2 text-text-muted hover:text-text-main transition-colors">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border-main bg-bg-card/50">
        <button 
          onClick={() => setActiveTab('stream')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${
            activeTab === 'stream' ? 'text-text-main' : 'text-text-muted'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <MessageSquare size={12} />
            {t.stream}
          </div>
          {activeTab === 'stream' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-neon" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab('logic')}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${
            activeTab === 'logic' ? 'text-text-main' : 'text-text-muted'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Zap size={12} />
            {t.logic}
          </div>
          {activeTab === 'logic' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple" />
          )}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === 'stream' ? (
            <motion.div 
              key="stream"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar"
            >
              {isMessagesLoading && messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full opacity-40">
                  <div className="w-6 h-6 border-2 border-brand-purple border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Loading Stream...</span>
                </div>
              ) : messages.length > 0 ? (
                messages.map((m, idx) => (
                  <motion.div 
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`flex flex-col ${m.role === 'user' ? 'items-start' : (m.role === 'agent' || m.role === 'assistant' || m.role === 'creator') ? 'items-end' : 'items-center'}`}
                  >
                    <div className={`max-w-[85%] p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-sm ${
                      m.role === 'user' ? 'bg-bg-card text-text-main rounded-bl-none border border-border-main' : 
                      m.role === 'agent' || m.role === 'assistant' ? 'bg-brand-purple/10 text-text-main rounded-br-none border border-brand-purple/20' :
                      m.role === 'creator' ? 'bg-brand-neon/10 text-text-main rounded-br-none border border-brand-neon/20' :
                      'bg-bg-card/50 text-text-muted border border-border-main italic text-center font-medium'
                    }`}>
                      <div className="markdown-body">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 px-1">
                      <span className={`text-[8px] uppercase font-mono tracking-tighter ${
                        m.role === 'user' ? 'text-text-muted' : 
                        m.role === 'agent' || m.role === 'assistant' ? 'text-brand-purple' : 
                        m.role === 'creator' ? 'text-brand-neon' : 'text-text-muted'
                      }`}>{m.role}</span>
                      <div className="w-0.5 h-0.5 rounded-full bg-border-main" />
                      <span className="text-[8px] text-text-muted font-mono">{new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full opacity-40">
                  <MessageSquare size={32} className="mb-4" />
                  <p className="text-xs font-bold uppercase tracking-widest">No messages yet</p>
                </div>
              )}
              <div ref={messagesEndRef} className="h-24" /> {/* Spacer and Scroll Anchor */}
            </motion.div>
          ) : (
            <motion.div 
              key="logic"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar"
            >
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] flex items-center gap-2">
                    <Bot size={14} className="text-brand-neon" /> {t.systemPrompt}
                  </label>
                  <textarea 
                    value={sysPrompt}
                    onChange={(e) => setSysPrompt(e.target.value)}
                    className="w-full h-48 bg-bg-card border border-border-main rounded-2xl p-4 text-[11px] font-mono text-text-main focus:outline-none focus:border-brand-neon/30 resize-none leading-relaxed transition-all"
                    placeholder={t.placeholderAgent}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] flex items-center gap-2">
                    <Zap size={14} className="text-brand-purple" /> {t.sessionPrompt}
                  </label>
                  <textarea 
                    value={sessPrompt}
                    onChange={(e) => setSessPrompt(e.target.value)}
                    className="w-full h-48 bg-bg-card border border-border-main rounded-2xl p-4 text-[11px] font-mono text-text-main focus:outline-none focus:border-brand-purple/30 resize-none leading-relaxed transition-all"
                    placeholder={t.placeholderContext}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Intervention Bar */}
      <div className="p-4 border-t border-border-main bg-bg-card/80 backdrop-blur-xl safe-bottom">
        {activeTab === 'stream' && (
          <div className="relative mb-4 group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-purple to-brand-neon rounded-2xl blur opacity-0 group-focus-within:opacity-20 transition-opacity" />
            <div className="relative flex items-center bg-bg-main border border-border-main rounded-2xl overflow-hidden focus-within:border-brand-purple/50 transition-colors">
              <input 
                type="text" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={t.placeholderIntervene}
                className="flex-1 bg-transparent py-3.5 px-4 text-xs text-text-main placeholder:text-text-muted focus:outline-none"
              />
              <button 
                onClick={handleSendMessage} 
                className={`p-3.5 transition-all ${message.trim() ? 'text-brand-neon' : 'text-text-muted'}`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        )}
        
        {commitError && (
          <div className="mb-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] font-mono">
            {commitError}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 rounded-2xl text-[11px] font-bold text-text-muted bg-bg-main border border-border-main hover:bg-bg-card transition-colors"
          >
            {t.discard}
          </button>
          <button 
            onClick={handleCommit}
            disabled={isLoading}
            className="flex-[2] py-3.5 rounded-2xl text-[11px] font-bold bg-brand-purple text-white shadow-xl shadow-brand-purple/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : t.commit}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
