/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  Zap,
  Sun,
  Moon,
  Languages,
  LogOut,
  CheckCircle2
} from 'lucide-react';
import { Session } from './types';
import { getMockSessions } from './mockData';
import { api } from './services/api';
import { translations, Language } from './constants';
import { LoginPage } from './components/LoginPage';
import { SessionItem } from './components/SessionItem';
import { Modal } from './components/Modal';

export default function App() {
  const [lang, setLang] = useState<Language>('zh');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | number | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(() => api.isLoggedIn());
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[lang];

  const fetchSessions = async () => {
    if (!isLoggedIn) return;
    setIsLoading(true);
    try {
      const data = await api.getSessions();
      if (Array.isArray(data)) {
        setSessions(data);
      } else {
        console.error('API returned non-array sessions data:', data);
        setSessions([]);
      }
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      setSessions(getMockSessions(lang));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [isLoggedIn, lang]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const visibleSessions = useMemo(() => {
    if (!Array.isArray(sessions)) return [];
    return sessions.filter(s => {
      const lastActivity = s.last_user_activity_at || s.lastUserActivityAt || new Date().toISOString();
      const handledAt = s.creator_handled_at || s.creatorHandledAt;
      return !handledAt || new Date(lastActivity) > new Date(handledAt);
    }).sort((a, b) => {
      const aTime = new Date(a.last_user_activity_at || a.lastUserActivityAt || 0).getTime();
      const bTime = new Date(b.last_user_activity_at || b.lastUserActivityAt || 0).getTime();
      return bTime - aTime;
    });
  }, [sessions]);

  const selectedSession = useMemo(() => 
    sessions.find(s => s.id === selectedSessionId), 
  [sessions, selectedSessionId]);

  const handleUpdateSession = (updated: Session) => {
    setSessions(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleSaveSession = (updated: Session) => {
    setSelectedSessionId(null);
    fetchSessions();
  };

  if (!isLoggedIn) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
          <button 
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            className="p-3 rounded-2xl bg-bg-card border border-border-main text-text-muted hover:text-text-main transition-all shadow-sm flex items-center gap-2 active:scale-95"
          >
            <Languages size={18} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{lang === 'zh' ? 'EN' : '中文'}</span>
          </button>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 rounded-2xl bg-bg-card border border-border-main text-text-muted hover:text-text-main transition-all shadow-sm active:scale-95"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <LoginPage onLogin={() => setIsLoggedIn(true)} lang={lang} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col w-full bg-bg-main relative">
        <div className="bg-mesh" />

        {/* Minimal Header */}
      <header className="h-20 px-8 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b border-border-main bg-bg-card/50">
        <div className="flex items-center gap-3">
          <Zap size={24} className="text-brand-purple" />
          <h1 className="text-lg font-display font-black tracking-[0.3em] text-gradient uppercase">linkyun-flow</h1>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            className="px-4 py-3 rounded-2xl bg-bg-card border border-border-main text-text-muted hover:text-text-main transition-all shadow-sm flex items-center gap-3 group active:scale-95"
          >
            <Languages size={20} className="group-hover:text-brand-purple transition-colors" />
            <div className="flex flex-col items-start leading-none">
              <span className="text-[8px] font-black opacity-40 uppercase tracking-tighter mb-0.5">Language</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{lang === 'zh' ? 'English' : '简体中文'}</span>
            </div>
          </button>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 rounded-2xl bg-bg-card border border-border-main text-text-muted hover:text-text-main transition-all shadow-sm active:scale-95"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button 
            onClick={() => {
              api.logout();
              setIsLoggedIn(false);
            }}
            className="p-3 rounded-2xl bg-bg-card border border-border-main text-text-muted hover:text-text-main transition-all shadow-sm active:scale-95"
          >
            <LogOut size={20} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-brand-neon/10 border border-brand-neon/20 text-[10px] font-black text-brand-neon uppercase tracking-widest hidden md:block">
            {visibleSessions.length} {t.pending}
          </div>
        </div>
      </header>

      {/* Simple List */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {visibleSessions.length > 0 ? (
            visibleSessions.map(session => (
              <SessionItem 
                key={session.id} 
                session={session} 
                onClick={() => setSelectedSessionId(session.id)} 
                lang={lang}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-text-muted opacity-40">
              <CheckCircle2 size={32} className="mb-4" />
              <p className="text-xs font-bold uppercase tracking-widest">{t.allSynced}</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {selectedSession && (
          <Modal 
            session={selectedSession} 
            onClose={() => setSelectedSessionId(null)} 
            onSave={handleSaveSession}
            onUpdate={handleUpdateSession}
            lang={lang}
          />
        )}
      </AnimatePresence>
      </div>
  );
}
