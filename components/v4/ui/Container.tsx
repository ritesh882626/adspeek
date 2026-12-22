import React from 'react';

type Props = {
  children: React.ReactNode;
  className?: string;
};

export function Container({ children, className = '' }: Props) {
  return (
    <div className={`w-full px-[20px] md:px-[64px] ${className}`}>
      {children}
    </div>
  );
}
