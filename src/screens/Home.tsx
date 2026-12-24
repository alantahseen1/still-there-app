import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState, type CSSProperties } from 'react';
import { checkIn, db, getPlan } from '../db';
import { formatDate, formatTime, ku } from '../ku';
import { Logo } from '../Logo';
import { findService } from '../services';
import { Song } from '../Song';
import { getStatus, type Status } from '../status';
import { Card, useToast } from '../ui';

/** The accounts shown on the main screen, in this order. */
const SHOWN = ['reddit', 'x', 'facebook', 'instagram'];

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

/** Only a day that needs action gets words. Before the first check-in and while days are left, nothing is shown. */
function words(status: Status): { title: string; hint: string } | null {
  switch (status.kind) {
    case 'never':
    case 'ok': return null;
    case 'today': return { title: ku.home.today, hint: ku.home.todayHint };
    case 'late': return { title: ku.home.late(status.daysLate), hint: ku.home.lateHint };
    case 'silent': return { title: ku.home.silent(status.daysSilent), hint: ku.home.silentHint };
  }
}

export function Home() {
  const now = useNow();
  const toast = useToast();
  const data = useLiveQuery(async () => ({ plan: await getPlan(), accounts: await db.accounts.orderBy('createdAt').toArray(), recent: await db.checkIns.orderBy('at').reverse().limit(5).toArray() }));
  if (!data) return null;

  const last = data.recent[0]?.at;
  const status = getStatus(last, data.plan, Math.max(now, last ?? 0));
  const glow = status.kind === 'ok' ? 0.35 + 0.65 * (status.daysLeft / data.plan.checkEvery) : status.kind === 'today' ? 0.25 : 0.08;
  const text = words(status);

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
      <Song />
      <div className="flex flex-col items-center pt-4 pb-[clamp(3rem,19dvh-4.05rem,7rem)] text-center">
        <button type="button" onClick={press} className="lamp size-[clamp(7.75rem,20.5dvh,12rem)] rounded-full text-[clamp(1rem,2.55dvh,1.5rem)] whitespace-nowrap font-extrabold text-lamp-ink" style={{ '--glow': glow } as CSSProperties}>
          {ku.home.button}
        </button>
        <div aria-live="polite">
          {text && (
            <div className="mt-6">
              <h1 className={`text-2xl font-extrabold ${status.kind === 'late' || status.kind === 'silent' ? 'text-bad' : ''}`}>{text.title}</h1>
              <p className="text-soft">{text.hint}</p>
            </div>
          )}
        </div>
      </div>
      <Card title={ku.home.deleteList} fit light>
        <ul className="mt-1 -mb-2 divide-y divide-line">
          {SHOWN.map((id) => {
            const usernames = data.accounts.filter((account) => account.service === id).map((account) => account.username);
            return (
              <li key={id}>
                <a href="#accounts" className="flex min-h-11 items-center justify-between gap-4 py-1">
                  <span className="flex shrink-0 items-center gap-3">
                    <Logo service={id} />
                    <bdi className="font-semibold">{findService(id).name}</bdi>
                  </span>
                  <bdi className="min-w-0 break-words text-soft">{usernames.join(', ')}</bdi>
                </a>
              </li>
            );
          })}
        </ul>
      </Card>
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
