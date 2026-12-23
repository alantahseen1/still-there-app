import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState, type CSSProperties } from 'react';
import { checkIn, db, getPlan } from '../db';
import { formatDate, formatTime, ku } from '../ku';
import { getStatus, type Status } from '../status';
import { Card, useToast } from '../ui';

/** The current time, refreshed each minute and whenever the app is opened again. */
function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return now;
}

function words(status: Status): { title: string; hint: string } {
  switch (status.kind) {
    case 'never': return { title: ku.home.never, hint: ku.home.neverHint };
    case 'ok': return { title: ku.home.ok(status.daysLeft), hint: ku.home.okHint };
    case 'today': return { title: ku.home.today, hint: ku.home.todayHint };
    case 'late': return { title: ku.home.late(status.daysLate), hint: ku.home.lateHint };
    case 'silent': return { title: ku.home.silent(status.daysSilent), hint: ku.home.silentHint };
  }
}

export function Home() {
  const now = useNow();
  const toast = useToast();
  const data = useLiveQuery(async () => ({ plan: await getPlan(), recent: await db.checkIns.orderBy('at').reverse().limit(5).toArray() }));
  if (!data) return null;

  const last = data.recent[0]?.at;
  const status = getStatus(last, data.plan, Math.max(now, last ?? 0));
  const glow = status.kind === 'ok' ? 0.35 + 0.65 * (status.daysLeft / data.plan.checkEvery) : status.kind === 'today' ? 0.25 : 0.08;
  const { title, hint } = words(status);

  const press = async () => {
    try {
      const undo = await checkIn();
      toast({ text: ku.home.saved, undo });
      // Ask the browser not to clear this data when storage runs low.
      void navigator.storage?.persist?.().catch(() => {});
    } catch {
      toast({ text: ku.common.failed });
    }
  };

  return (
    <>
      <div className="flex flex-col items-center pt-10 pb-8 text-center">
        <button type="button" onClick={press} className="lamp size-56 rounded-full text-3xl font-extrabold text-lamp-ink" style={{ '--glow': glow } as CSSProperties}>
          {ku.home.button}
        </button>
        <div aria-live="polite" className="mt-12">
          <h1 className={`text-2xl font-extrabold ${status.kind === 'late' || status.kind === 'silent' ? 'text-bad' : ''}`}>{title}</h1>
          <p className="mt-1 text-soft">{hint}</p>
        </div>
      </div>
      <p className="mb-4 rounded-2xl border border-line px-4 py-3 text-[0.95rem] text-soft">{ku.home.localOnly}</p>
      {data.recent.length > 0 && (
        <Card title={ku.home.history}>
          <ul className="mt-1 divide-y divide-line">
            {data.recent.map((row) => (
              <li key={row.id} className="flex justify-between py-2">
                <span>{formatDate(row.at)}</span>
                <span className="text-soft">{formatTime(row.at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
