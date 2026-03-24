import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Linkedin, Mail, Phone, Moon, Sun, Heart } from 'lucide-react';

interface ScreenProps {
  title?: string;
  children: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  rightAction?: React.ReactNode;
  showFooter?: boolean;
  showHeader?: boolean;
}

export function Screen({ title, children, onBack, backLabel = 'Back', rightAction, showFooter = false, showHeader = true }: ScreenProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.05, y: -20 }}
      transition={{ duration: 0.3, type: 'spring', bounce: 0.3 }}
      className="fixed inset-0 flex flex-col bg-transparent"
    >
      {/* 3D Header */}
      {showHeader && (
        <div className="h-20 flex items-center justify-between px-4 glass-panel z-10 mx-3 mt-3 mb-2 shrink-0">
        <div className="w-24 flex items-center">
          {onBack && (
            <button onClick={onBack} className="btn-primary px-4 py-2 flex items-center text-sm font-bold shadow-md">
              <ChevronLeft size={18} className="mr-1" />
              {backLabel}
            </button>
          )}
        </div>
        
        <div className="flex-1 text-center flex flex-col items-center justify-center">
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 tracking-tight drop-shadow-sm">AI Dashboard Maker</h1>
        </div>
        
        <div className="w-24 flex justify-end items-center gap-2">
          {rightAction}
          <button 
            onClick={toggleDarkMode} 
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-gray-600 dark:text-gray-300"
            title="Toggle Dark Mode"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
      )}

      {title && showHeader && (
        <div className="flex justify-center z-10 mb-4 shrink-0">
          <div className="glass-panel px-6 py-1.5 rounded-full border-indigo-200/50 bg-indigo-50/40 dark:bg-indigo-900/40 dark:border-indigo-700/50 shadow-sm">
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest">{title}</span>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-4 pb-8 relative z-0">
        {children}
      </div>

      {/* Footer */}
      {showFooter && (
        <div className="p-4 flex justify-center shrink-0 z-20">
          <div className="glass-panel px-6 py-3 rounded-2xl border-white/40 dark:border-white/10 flex flex-col items-center gap-2 shadow-lg w-full max-w-2xl mx-4">
            <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 text-shadow-sm flex items-center gap-1">
              Made with <Heart size={16} className="text-red-500 fill-red-500 animate-pulse" /> by Arij Tanveer
            </p>
            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-xs font-bold text-gray-600 dark:text-gray-400">
              <a href="https://www.linkedin.com/in/aarij-tanveer/" target="_blank" rel="noreferrer" className="flex items-center hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Linkedin size={14} className="mr-1" /> LinkedIn
              </a>
              <a href="mailto:aarij.tanveer@hotmail.com" className="flex items-center hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Mail size={14} className="mr-1" /> Email
              </a>
              <a href="https://wa.me/923475007070" target="_blank" rel="noreferrer" className="flex items-center hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Phone size={14} className="mr-1" /> WhatsApp (+92-347-5007070)
              </a>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
