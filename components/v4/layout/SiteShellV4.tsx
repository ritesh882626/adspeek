import React from 'react';
import SkipLink from '@/components/layout/SkipLink';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWhatsApp } from '../ui/FloatingWhatsApp';
import { V4Motion } from '../motion/V4Motion';

type Props = {
  children: React.ReactNode;
  headerVariant?: 'onBlue' | 'onLight' | 'onHero';
  showPhonePill?: boolean;
};

export function SiteShellV4({
  children,
  headerVariant = 'onBlue',
  showPhonePill = false,
}: Props) {
  return (
    <>
      <SkipLink />
      <Header variant={headerVariant} showPhonePill={showPhonePill} />
      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
      <V4Motion />
    </>
  );
}
