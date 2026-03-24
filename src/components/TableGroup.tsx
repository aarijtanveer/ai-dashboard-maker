import React from 'react';
import clsx from 'clsx';

interface TableGroupProps {
  children: React.ReactNode;
  title?: string;
}

export function TableGroup({ children, title }: TableGroupProps) {
  return (
    <div className="mb-6">
      {title && (
        <h2 className="ml-4 mb-2 text-sm font-bold text-gray-700 dark:text-gray-200 text-shadow-sm uppercase tracking-wider">
          {title}
        </h2>
      )}
      <div className="color-card overflow-hidden flex flex-col p-1 gap-1">
        {children}
      </div>
    </div>
  );
}

interface TableCellProps {
  children: React.ReactNode;
  onClick?: () => void;
  rightIcon?: React.ReactNode;
  className?: string;
}

export function TableCell({ children, onClick, rightIcon, className }: TableCellProps) {
  return (
    <div 
      className={clsx(
        'px-6 py-4 flex items-center justify-between rounded-full transition-colors',
        onClick ? 'cursor-pointer hover:bg-indigo-50/50 dark:hover:bg-indigo-900/50 active:bg-indigo-100/50 dark:active:bg-indigo-800/50' : '',
        className
      )} 
      onClick={onClick}
    >
      <div className="flex-1 font-bold text-gray-700 dark:text-gray-200 truncate">{children}</div>
      {rightIcon && (
        <div className="ml-2 text-gray-500 dark:text-gray-400">
          {rightIcon}
        </div>
      )}
    </div>
  );
}
