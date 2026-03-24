import React from 'react';
import clsx from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'blue';
  fullWidth?: boolean;
}

export function Button({ variant = 'default', fullWidth, className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        variant === 'blue' ? 'btn-primary' : 'btn-success',
        fullWidth && 'w-full',
        'px-4 py-3 text-lg',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
