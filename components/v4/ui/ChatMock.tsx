import React from 'react';
import { Spark } from '@/components/icons';

type Message = {
  sender: 'lead' | 'client';
  author: string;
  text: string;
  time: string;
};

const MESSAGES: Message[] = [
  {
    sender: 'lead',
    author: 'Ritesh · adspeek',
    text: 'Private preview link is updated — check the mobile cart drawer and UPI checkout flow when you get 2 mins.',
    time: '10:14 AM',
  },
  {
    sender: 'client',
    author: 'Founder',
    text: 'Looks super clean on iPhone. Can we add the size guide link right above Add to Cart?',
    time: '10:19 AM',
  },
  {
    sender: 'lead',
    author: 'Ritesh · adspeek',
    text: 'Done and pushed to preview. Also verified Meta CAPI Purchase deduplication on test order #1042.',
    time: '10:42 AM',
  },
];

export function ChatMock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-[26px] bg-v4-off border border-v4-line-light overflow-hidden shadow-soft ${className}`}
      aria-label="Example project WhatsApp group conversation"
    >
      <div className="bg-v4-ink text-white px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-full bg-v4-blue grid place-items-center shrink-0">
            <Spark size={18} color="#D7FF3A" />
          </span>
          <div className="min-w-0">
            <div className="font-ui font-bold text-[15px] leading-tight truncate">
              Your Brand × adspeek
            </div>
            <div className="text-[12px] text-white/65 truncate">
              Project lead, dev, media buyer
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-ui font-bold uppercase tracking-[0.12em] text-v4-lime whitespace-nowrap shrink-0">
          <span className="w-2 h-2 rounded-full bg-v4-lime shrink-0" />
          Live group
        </span>
      </div>

      <div className="p-5 flex flex-col gap-3">
        {MESSAGES.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[88%] rounded-[18px] px-4 py-3 text-[14px] leading-[1.5] v4-chat-bubble ${
              m.sender === 'client'
                ? 'self-end bg-v4-lime text-v4-ink'
                : 'self-start bg-white text-v4-ink border border-v4-line-light'
            }`}
          >
            <div className="font-ui font-bold text-[11px] uppercase tracking-[0.08em] text-v4-muted mb-1">
              {m.author}
            </div>
            <p className="m-0">{m.text}</p>
            <div className="text-[11px] text-v4-muted text-right mt-1">{m.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
