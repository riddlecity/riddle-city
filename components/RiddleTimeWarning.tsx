'use client';

import { useState, useEffect } from 'react';
import { isTodayBankHoliday } from '@/lib/bankHolidays';

interface LocationStatus {
  type: 'closed' | 'closing_soon' | 'open';
  message: string;
  closingTime?: string;
  hoursUntilClose?: number;
}

function describe(status: LocationStatus) {
  if (status.type === 'open') {
    return { text: `🟢 Open now · closes ${status.closingTime}`, style: 'text-emerald-300/90' };
  }
  if (status.type === 'closing_soon') {
    const minutes = Math.round((status.hoursUntilClose ?? 0) * 60);
    const left = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    return { text: `⏰ Closes in ${left} (${status.closingTime})`, style: 'text-amber-300' };
  }
  const opens = status.message.split('. ')[1];
  return { text: `🔒 Closed now${opens ? ` · ${opens.toLowerCase()}` : ''}`, style: 'text-red-300' };
}

export default function RiddleTimeWarning({ riddleId }: { riddleId: string }) {
  const [status, setStatus] = useState<LocationStatus | null>(null);
  const [bankHoliday, setBankHoliday] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setStatus(null);

    async function load() {
      setBankHoliday(isTodayBankHoliday());
      try {
        const response = await fetch(`/api/riddles/${riddleId}/time-warning`, { cache: 'no-store' });
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled) setStatus(data?.type ? data : null);
      } catch (error) {
        console.error('Error checking location hours:', error);
      }
    }

    load();
    const interval = setInterval(load, 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [riddleId]);

  if (!status && !bankHoliday) return null;

  const line = status && describe(status);

  return (
    <p className="mb-2 text-center text-xs font-medium">
      {line && <span className={line.style}>{line.text}</span>}
      {bankHoliday && (
        <span className="text-amber-200/80">{line ? ' · ' : ''}🏦 Bank holiday{line ? '' : ': times may differ'}</span>
      )}
    </p>
  );
}
