import React from 'react';

type Props = {
  children: React.ReactNode;
  className?: string;
};

export function Container({ children, className = '' }: Props) {
  return (
    <div className={`w-full px-[20px] tab:px-[36px] desk:px-[64px] ${className}`}>
      {children}
    </div>
  );
}
