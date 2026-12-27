import React from 'react';
import { motion } from 'motion/react';
import { Activity, Bot, MessageSquare, ShieldCheck } from 'lucide-react';
import { Session } from '../types';
import { translations, Language, DEFAULT_AVATAR } from '../constants';

interface SessionItemProps {
  session: Session;
  onClick: () => void;
  lang: Language;
}

export const SessionItem: React.FC<SessionItemProps> = ({ session, onClick, lang }) => {
  const lastActivity = session.last_user_activity_at || session.lastUserActivityAt || new Date().toISOString();
  const handledAt = session.creator_handled_at || session.creatorHandledAt;
  const isNew = !handledAt || new Date(lastActivity) > new Date(handledAt);
  const t = translations[lang];

  return (
    <div className="w-full flex justify-center">
      <motion.button
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className="relative w-[92%] md:w-[80%] flex items-center gap-4 md:gap-6 p-4 md:p-6 border-b border-border-main hover:bg-brand-purple/5 transition-colors cursor-pointer text-left"
      >
        {isNew && (
          <motion.div 
            layoutId={`indicator-${session.id}`}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 md:w-1.5 md:h-12 bg-brand-neon rounded-r-full shadow-[0_0_15px_rgba(0,255,157,0.6)]" 
          />
        )}
        
        {/* Left: Avatar Group (Responsive Overlap) */}
        <div className="relative flex-shrink-0 flex items-center">
          {/* AI Agent Avatar (Back on mobile) */}
          <div className="relative z-0">
            <img 
              src={session.agent?.avatar || DEFAULT_AVATAR} 
              className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl object-cover border-2 border-border-main" 
              referrerPolicy="no-referrer" 
            />
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 md:w-5 md:h-5 ${session.agent?.online ? 'bg-brand-neon' : 'bg-brand-purple'} rounded-md md:rounded-lg flex items-center justify-center ring-2 ring-bg-main`}>
              {session.agent?.online ? (
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full animate-pulse" />
              ) : (
                <Bot size={10} className="text-white md:hidden" />
              )}
              {session.agent?.online ? null : <Bot size={12} className="text-white hidden md:block" />}
            </div>
          </div>
          
          {/* User Avatar (Overlay on mobile only) */}
          <div className="absolute -bottom-1.5 -right-1.5 md:hidden z-10">
            <img 
              src={session.user?.avatar || DEFAULT_AVATAR} 
              className="w-8 h-8 rounded-lg object-cover border-2 border-bg-main shadow-lg" 
              referrerPolicy="no-referrer" 
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-bg-card rounded-sm flex items-center justify-center ring-1 ring-bg-main border border-border-main">
              <Activity size={8} className="text-brand-neon" />
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5 md:mb-1">
            <h3 className="font-display font-black text-sm md:text-base text-text-main truncate tracking-tight">{session.agent?.name || 'Agent'}</h3>
            <span className="text-[10px] md:text-xs text-text-muted font-mono opacity-60">
              {new Date(lastActivity).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
            <div className="flex items-center gap-2 mb-1 md:mb-2">
              <span className="text-[10px] md:text-xs text-text-muted font-bold uppercase tracking-wider truncate max-w-[120px] md:max-w-[150px]">{t.user}: {session.user?.name || 'User'}</span>
              {session.verified && <ShieldCheck size={10} className="text-brand-neon md:hidden" />}
              {session.verified && <ShieldCheck size={12} className="text-brand-neon hidden md:block" />}
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-bg-card border border-border-main text-[8px] md:text-[10px] text-text-muted font-mono">
                <MessageSquare size={8} className="md:w-2.5 md:h-2.5" />
                <span>{session.message_count || 0}</span>
              </div>
            </div>
          <p className="text-xs md:text-sm text-text-muted truncate italic leading-relaxed opacity-80">"{session.last_message || session.lastMessage}"</p>
        </div>

        {/* Right: User Avatar (Desktop only) */}
        <div className="hidden md:block relative flex-shrink-0">
          <img src={session.user?.avatar || DEFAULT_AVATAR} className="w-16 h-16 rounded-2xl object-cover border-2 border-border-main" referrerPolicy="no-referrer" />
          <div className="absolute -bottom-1 -left-1 w-5 h-5 bg-bg-card rounded-lg flex items-center justify-center ring-2 ring-bg-main border border-border-main">
            <Activity size={12} className="text-brand-neon" />
          </div>
        </div>
      </motion.button>
    </div>
  );
};
