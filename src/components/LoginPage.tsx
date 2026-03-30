import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, User, Lock, Globe } from 'lucide-react';
import { api } from '../services/api';
import { translations, Language } from '../constants';

interface LoginPageProps {
  onLogin: () => void;
  lang: Language;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, lang }) => {
  const t = translations[lang];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiPath, setApiPath] = useState('https://linkyun.co');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!username || !password) return;
    setIsLoading(true);
    setError(null);
    try {
      await api.login(username, password, apiPath);
      onLogin();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg-main relative overflow-hidden">
      <div className="bg-mesh opacity-30" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm z-10"
      >
        <div className="flex flex-col items-center mb-12">
          <div className="w-16 h-16 bg-brand-purple rounded-3xl flex items-center justify-center shadow-2xl shadow-brand-purple/40 mb-6">
            <Zap size={32} className="text-white fill-white" />
          </div>
          <h1 className="text-2xl font-display font-black tracking-[0.4em] text-gradient mb-2 uppercase">linkyun-flow</h1>
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] opacity-60">{t.loginTitle}</p>
        </div>

        <div className="space-y-4">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-bold uppercase tracking-widest text-center"
            >
              {error}
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">{t.username}</label>
            <div className="relative flex items-center bg-bg-card border border-border-main rounded-2xl overflow-hidden focus-within:border-brand-purple/50 transition-colors">
              <div className="pl-4 text-text-muted">
                <User size={16} />
              </div>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 bg-transparent py-4 px-3 text-xs text-text-main placeholder:text-text-muted focus:outline-none"
                placeholder="admin"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">{t.password}</label>
            <div className="relative flex items-center bg-bg-card border border-border-main rounded-2xl overflow-hidden focus-within:border-brand-purple/50 transition-colors">
              <div className="pl-4 text-text-muted">
                <Lock size={16} />
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent py-4 px-3 text-xs text-text-main placeholder:text-text-muted focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">{t.apiPath}</label>
            <div className="relative flex items-center bg-bg-card border border-border-main rounded-2xl overflow-hidden focus-within:border-brand-purple/50 transition-colors">
              <div className="pl-4 text-text-muted">
                <Globe size={16} />
              </div>
              <input 
                type="text" 
                value={apiPath}
                onChange={(e) => setApiPath(e.target.value)}
                className="flex-1 bg-transparent py-4 px-3 text-xs text-text-main placeholder:text-text-muted focus:outline-none font-mono"
              />
            </div>
          </div>

          <button 
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-brand-purple text-white text-xs font-bold uppercase tracking-widest shadow-xl shadow-brand-purple/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-4 disabled:opacity-50 disabled:hover:scale-100"
          >
            {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : t.login}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
