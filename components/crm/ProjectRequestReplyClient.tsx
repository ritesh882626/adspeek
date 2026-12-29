'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QuietToast } from './ui';

export function ProjectRequestReplyClient({
  quoteNo,
  index,
  initialStatus,
  initialReply,
}: {
  quoteNo: string;
  index: number;
  initialStatus: string;
  initialReply: string;
}) {
  const router = useRouter();
  const [reply, setReply] = useState(initialReply || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (initialStatus !== 'Open') {
    return initialReply ? (
      <div className="text-xs text-amber-900 mt-1">Reply: {initialReply}</div>
    ) : null;
  }

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteNo,
          action: 'replyRequest',
          index,
          reply: reply.trim() || 'Done',
          requestId: crypto.randomUUID(),
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not close request');
        return;
      }
      setToast('Request replied and closed');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleClose} className="mt-2 flex flex-wrap items-center gap-2">
      <input
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="Write reply to client…"
        className="flex-1 min-w-[180px] min-h-[34px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs"
      />
      <button
        type="submit"
        disabled={busy}
        className="min-h-[34px] px-3 rounded-lg bg-amber-900 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
      >
        Reply &amp; close
      </button>
      {error && <span className="text-xs text-red-700">{error}</span>}
      <QuietToast message={toast} />
    </form>
  );
}
