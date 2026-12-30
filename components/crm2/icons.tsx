import React from 'react';

type IconProps = { size?: number; className?: string };

export function IconOverview({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="7" height="9" rx="2" />
      <rect x="4" y="16" width="7" height="4" rx="1.6" />
      <rect x="14" y="11" width="6" height="9" rx="2" />
      <rect x="14" y="4" width="6" height="4" rx="1.6" fill="#D7FF3A" />
    </svg>
  );
}

export function IconLeads({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16l-6 7.5v5L10 19.5v-7z" />
      <path d="M4 5h16l-3.2 4H7.2z" fill="#D7FF3A" />
    </svg>
  );
}

export function IconFind({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9.5" cy="8" r="3.7" />
      <path d="M3.5 19.5c.4-3.4 2.7-5.5 6-5.5" />
      <circle cx="15.8" cy="15.3" r="3.4" fill="#D7FF3A" />
      <path d="M18.3 17.8L21 20.5" />
    </svg>
  );
}

export function IconProjects({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <rect x="7.5" y="7.5" width="3.2" height="9" rx="1" fill="#D7FF3A" />
      <rect x="13.3" y="7.5" width="3.2" height="5" rx="1" />
    </svg>
  );
}

export function IconPayments({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="#D7FF3A" />
      <path stroke="#121318" d="M9 7.8h6M9 10.8h6M10.5 7.8a3 3 0 0 1 0 6H9.3l4 3.7" />
    </svg>
  );
}

export function IconQuotes({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3.5h8L18.5 8v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5z" />
      <path d="M14 3.5V8h4.5z" fill="#D7FF3A" />
      <path d="M8 12.5h7M8 16h4" />
    </svg>
  );
}

export function IconClients({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 11.5v8h14v-8" />
      <path d="M4.5 4.5h15L21 9.5a2.25 2.25 0 0 1-4.5.3 2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0A2.25 2.25 0 0 1 3 9.5z" fill="#D7FF3A" />
      <path d="M10 19.5V15h4v4.5" />
    </svg>
  );
}

export function IconExpenses({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="6.5" width="17" height="13" rx="3" />
      <path d="M20.5 10.7h-4a2.3 2.3 0 0 0 0 4.6h4z" fill="#D7FF3A" />
      <path d="M6 6.5l8.5-3 1 3" />
    </svg>
  );
}

export function IconReports({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="12" width="3.6" height="8" rx="1.2" />
      <rect x="10.2" y="4" width="3.6" height="16" rx="1.2" fill="#D7FF3A" />
      <rect x="15.9" y="9" width="3.6" height="11" rx="1.2" />
    </svg>
  );
}

export function IconSettings({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7.5h8.5M18.5 7.5H20M4 16.5h1.5M11.5 16.5H20" />
      <circle cx="15.5" cy="7.5" r="2.8" fill="#D7FF3A" />
      <circle cx="8.5" cy="16.5" r="2.8" />
    </svg>
  );
}

export function IconSearch({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <circle cx="11" cy="11" r="2.8" fill="#D7FF3A" />
      <path d="M20.5 20.5l-4.5-4.5" />
    </svg>
  );
}

export function IconBell({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M9.7 18a2.4 2.4 0 0 0 4.6 0z" fill="#D7FF3A" />
    </svg>
  );
}

export function IconPlus({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconMore({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M5 12h.01M12 12h.01M19 12h.01" />
    </svg>
  );
}

export function IconMessage({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z" />
      <rect x="7.5" y="9" width="9" height="4" rx="2" fill="#D7FF3A" />
    </svg>
  );
}

export function IconCheck({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="5" fill="#D7FF3A" />
      <path stroke="#121318" d="M8.3 12.3l2.6 2.6 4.9-5.4" />
    </svg>
  );
}

export function IconWarn({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4.2l8.7 15H3.3z" fill="#D7FF3A" />
      <path stroke="#121318" d="M12 9.8v4M12 16.5v.01" />
    </svg>
  );
}

export function IconClock({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 12V6.5a5.5 5.5 0 0 1 5.5 5.5z" fill="#D7FF3A" />
    </svg>
  );
}

export function IconPhone({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 4h3L11 8 9 9.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z" />
      <circle cx="17.5" cy="6.5" r="2.3" fill="#D7FF3A" />
    </svg>
  );
}

export function IconCalendar({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5.5" width="16" height="14.5" rx="3" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      <rect x="12.8" y="12.8" width="4" height="4" rx="1" fill="#D7FF3A" />
    </svg>
  );
}

export function IconTarget({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.8" fill="#D7FF3A" />
    </svg>
  );
}

export function IconCompany({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="9" width="9" height="11" rx="1.5" />
      <path d="M13 20V5.5A1.5 1.5 0 0 1 14.5 4h4A1.5 1.5 0 0 1 20 5.5V20z" fill="#D7FF3A" />
      <path d="M7 13h3M7 16.5h3" />
      <path stroke="#121318" d="M16 8.5h1.5M16 12.5h1.5" />
    </svg>
  );
}

export function IconFolder({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5L11.5 8H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z" />
      <path d="M3.5 12h17v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z" fill="#D7FF3A" />
    </svg>
  );
}

export function IconLaunch({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5c3.5 2.5 4.5 6 4.5 9V16h-9v-3.5c0-3 1-6.5 4.5-9z" />
      <circle cx="12" cy="10.3" r="1.9" fill="#D7FF3A" />
      <path d="M7.5 12l-3 3.5V18l3-1.5M16.5 12l3 3.5V18l-3-1.5M10.5 18.8v1.7M13.5 18.8v1.7" />
    </svg>
  );
}

export function IconPause({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <rect x="8.6" y="8.5" width="2.4" height="7" rx="1" fill="#D7FF3A" />
      <rect x="13" y="8.5" width="2.4" height="7" rx="1" fill="#D7FF3A" />
    </svg>
  );
}

export function IconReceipt({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3.5h14v17l-2.3-1.7-2.4 1.7-2.3-1.7-2.3 1.7-2.4-1.7L5 20.5z" />
      <rect x="8" y="7" width="8" height="4.5" rx="1.2" fill="#D7FF3A" />
      <path d="M8 15h5" />
    </svg>
  );
}

export function IconBuild({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.5 3.5V9L5.5 17.5a2 2 0 0 0 1.7 3h9.6a2 2 0 0 0 1.7-3L13.5 9V3.5M9 3.5h6" />
      <path d="M7.6 14h8.8l2.1 3.5a2 2 0 0 1-1.7 3H7.2a2 2 0 0 1-1.7-3z" fill="#D7FF3A" />
    </svg>
  );
}

export function IconCode({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="3" />
      <path d="M9 9.3L6.5 12 9 14.7M15 9.3l2.5 2.7-2.5 2.7" />
      <rect x="10.9" y="8.7" width="2.2" height="6.6" rx="1.1" fill="#D7FF3A" />
    </svg>
  );
}
