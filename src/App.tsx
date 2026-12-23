import { useCallback, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { ku } from './ku';
import { Accounts } from './screens/Accounts';
import { Home } from './screens/Home';
import { Plan } from './screens/Plan';
import { Settings } from './screens/Settings';
import { Icon, ToastContext, type Toast } from './ui';

const screens = { home: Home, accounts: Accounts, plan: Plan, settings: Settings };
type Name = keyof typeof screens;
const names = Object.keys(screens) as Name[];
const readHash = (): Name => names.find((name) => location.hash === `#${name}`) ?? 'home';

/** True while a text box is in use, so the bottom bar does not sit on the keyboard. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const update = () => setTyping(!!document.activeElement?.matches('input:not([type=checkbox]):not([type=file])'));
    const later = () => setTimeout(update, 50);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', later);
    return () => {
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', later);
    };
  }, []);
  return typing;
}

export function App() {
  const [name, setName] = useState(readHash);
  const [toast, setToast] = useState<Toast | null>(null);
  const typing = useTyping();
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  const showToast = useCallback((next: Toast) => setToast(next), []);

  useEffect(() => {
    const change = () => {
      setName(readHash());
      setToast(null);
      scrollTo(0, 0);
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5_000);
    return () => clearTimeout(timer);
  }, [toast]);

  const Screen = screens[name];
  return (
    <ToastContext value={showToast}>
      <main className="mx-auto max-w-[34rem] px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)]">
        {needRefresh && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-2">
            <span>{ku.update.ready}</span>
            <button type="button" className="min-h-11 px-2 font-bold text-act" onClick={() => updateServiceWorker(true)}>{ku.update.apply}</button>
          </div>
        )}
        <Screen />
      </main>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-20 flex justify-center px-5">
        {toast && (
          <div className="pointer-events-auto flex min-h-12 items-center gap-4 rounded-2xl bg-ink px-5 py-2 text-page shadow-lg">
            <span>{toast.text}</span>
            {toast.undo && <button type="button" className="min-h-11 font-bold underline" onClick={() => { toast.undo?.(); setToast(null); }}>{ku.common.undo}</button>}
          </div>
        )}
      </div>
      {!typing && (
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto grid max-w-[34rem] grid-cols-4">
            {names.map((item) => (
              <a key={item} href={`#${item}`} aria-current={item === name ? 'page' : undefined} className={`flex min-h-16 flex-col items-center justify-center text-[0.8rem] ${item === name ? 'font-bold text-act' : 'text-soft'}`}>
                <Icon name={item} />
                {ku.nav[item]}
              </a>
            ))}
          </div>
        </nav>
      )}
    </ToastContext>
  );
}
