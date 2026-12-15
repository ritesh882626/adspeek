'use client';

import React from 'react';
import SkipLink from './SkipLink';
import Nav from './Nav';
import Footer from './Footer';
import PageTransition from './PageTransition';

export interface SiteShellProps {
  children: React.ReactNode;
}

export const SiteShell: React.FC<SiteShellProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-brand-ground text-brand-navy font-body">
      <SkipLink />
      <PageTransition />
      <Nav />
      <main id="main-content" className="flex-1 flex flex-col w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default SiteShell;
