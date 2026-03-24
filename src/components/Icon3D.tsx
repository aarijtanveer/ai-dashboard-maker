import React from 'react';

interface Icon3DProps {
  icon: React.ReactNode;
  label: string;
  gradient?: string;
  onClick?: () => void;
  badge?: number;
  active?: boolean;
}

export function Icon3D({ icon, label, gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', onClick, badge, active }: Icon3DProps) {
  return (
    <div className="flex flex-col items-center cursor-pointer group" onClick={onClick}>
      <div className="relative mb-2">
        <div 
          className={`w-16 h-16 flex items-center justify-center rounded-full transition-all duration-500 ${
            active 
              ? 'scale-110 shadow-[0_15px_35px_rgba(0,0,0,0.25)] border-2 border-white/60 ring-4 ring-white/20' 
              : 'hover:scale-105 hover:-translate-y-1 shadow-xl border border-white/30'
          }`}
          style={{ 
            background: gradient,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
        >
          <div className={`text-white transition-transform duration-500 ${active ? 'scale-110' : ''}`}>
            {icon}
          </div>
        </div>
        
        {badge !== undefined && badge > 0 && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black min-w-[20px] h-[20px] flex items-center justify-center rounded-full shadow-lg z-20 px-1 border-2 border-white animate-in zoom-in duration-300">
            {badge}
          </div>
        )}
      </div>
      <span className={`text-[10px] uppercase tracking-widest font-black w-24 text-center leading-tight transition-colors duration-300 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'}`}>
        {label}
      </span>
    </div>
  );
}
