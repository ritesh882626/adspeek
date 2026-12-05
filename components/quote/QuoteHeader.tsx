import React from 'react';
import Link from 'next/link';

export interface TopStep {
  n: number;
  name: string;
  id: string;
  current: boolean;
  done: boolean;
  go: () => void;
}

interface QuoteHeaderProps {
  isStaff: boolean;
  isSignedIn?: boolean;
  staffName?: string;
  showTopSteps: boolean;
  topSteps: TopStep[];
  showMobCrumb: boolean;
  mobCrumb: string;
  onLogout?: () => void;
}

export const QuoteHeader: React.FC<QuoteHeaderProps> = ({
  isStaff,
  isSignedIn = false,
  staffName,
  showTopSteps,
  topSteps,
  showMobCrumb,
  mobCrumb,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E3E3E3] flex-none">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-12 py-3.5 flex items-center justify-between gap-4 flex-wrap">
        {/* Brand & Team Badge */}
        <div className="flex items-center gap-2.5">
          <Link href="/" className="text-[22px] font-bold tracking-tight text-[#1A1A1A] hover:opacity-90">
            adspeek
          </Link>
          {isStaff && (
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1A1A1A] text-white">
              Team
            </span>
          )}
        </div>

        {/* Desktop Progress Nav */}
        {showTopSteps && (
          <nav aria-label="Quote progress" className="hidden md:flex">
            <ol className="flex items-center gap-1 list-none m-0 p-0">
              {topSteps.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={s.go}
                    aria-current={s.current ? 'step' : undefined}
                    className="flex items-center gap-2 min-h-[44px] px-2 border-0 bg-transparent font-inherit cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold box-border ${
                        s.current
                          ? 'bg-[#1A1A1A] text-white border border-[#1A1A1A]'
                          : s.done
                          ? 'bg-[#008060] text-white border border-[#008060]'
                          : 'bg-white text-[#5C5F62] border border-[#8C9196]'
                      }`}
                    >
                      {s.n}
                    </span>
                    <span
                      className={`text-sm ${
                        s.current ? 'font-semibold text-[#1A1A1A]' : s.done ? 'font-medium text-[#1A1A1A]' : 'font-medium text-[#5C5F62]'
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Mobile Crumb */}
        {showMobCrumb && (
          <span className="md:hidden text-[13px] font-semibold text-[#5C5F62]">
            {mobCrumb}
          </span>
        )}

        {/* Right Info */}
        <div className="hidden sm:flex items-center gap-3 text-sm text-[#5C5F62]">
          {isStaff ? (
            isSignedIn ? (
              <div className="flex items-center gap-3">
                <span>Signed in · {staffName || 'Representative'}</span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="text-xs text-[#8E1F0B] hover:underline cursor-pointer"
                  >
                    Sign out
                  </button>
                )}
              </div>
            ) : null
          ) : (
            <a
              href="https://wa.me/918796279223"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1A1A1A] transition-colors"
            >
              Questions? WhatsApp +91 87962 79223
            </a>
          )}
        </div>
      </div>
    </header>
  );
};
