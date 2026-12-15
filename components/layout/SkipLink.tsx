import React from 'react';

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-5 focus:py-3 focus:rounded-pill focus:bg-brand-navy focus:text-brand-lime focus:font-display focus:font-bold focus:text-sm focus:shadow-hard-sm"
    >
      Skip to content
    </a>
  );
}

export default SkipLink;
