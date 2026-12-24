import { createContext, useContext, useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { digits, ku } from './ku';

export type Toast = { text: string; undo?: () => void };
export const ToastContext = createContext<(toast: Toast) => void>(() => {});
export const useToast = () => useContext(ToastContext);

const looks = {
  main: 'bg-act text-act-ink',
  plain: 'border border-line bg-card text-ink',
  danger: 'border border-bad text-bad',
};
export function Button({ look = 'main', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof looks }) {
  return <button type="button" className={`min-h-12 w-full rounded-2xl px-4 py-2 font-semibold active:opacity-70 disabled:opacity-50 ${looks[look]} ${className}`} {...rest} />;
}

/** `fit` shrinks a long title on narrow phones so it stays on one line. `light` adds the moving yellow border. */
export function Card({ title, hint, fit, light, children }: { title?: string; hint?: string; fit?: boolean; light?: boolean; children: ReactNode }) {
  return (
    <section className={`mb-4 rounded-3xl ${light ? 'travelling-light p-[1.125rem]' : 'bg-card p-5'}`}>
      {title && <h2 className={`font-bold ${fit ? 'text-[min(1rem,3.35vw)] leading-7' : 'text-lg'}`}>{title}</h2>}
      {hint && <p className="mb-3 text-[0.95rem] text-soft">{hint}</p>}
      {children}
    </section>
  );
}

export const boxStyle = 'mt-1 block min-h-12 w-full rounded-xl border border-line bg-page px-3 py-2 text-ink';

export function Field({ label, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="mb-3 block">
      <span className="text-[0.95rem] text-soft">{label}</span>
      <input className={boxStyle} autoComplete="off" aria-invalid={!!error} {...rest} />
      {error && <span role="alert" className="mt-1 block text-[0.95rem] text-bad">{error}</span>}
    </label>
  );
}

export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  const button = 'size-11 shrink-0 rounded-full border border-line text-2xl leading-none active:opacity-60 disabled:opacity-30';
  return (
    <div className="flex items-center justify-between gap-3 py-2" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" className={button} aria-label={ku.common.less} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output className="min-w-9 text-center text-lg font-bold">{digits(value)}</output>
        <button type="button" className={button} aria-label={ku.common.more} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    // Start at the top. By default the first button gets focus, which can be far below.
    heading.current?.focus();
    // Keep the page behind from scrolling.
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      dialog.close();
    };
  }, []);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      <h2 ref={heading} tabIndex={-1} className="mb-2 text-xl font-bold outline-none">{title}</h2>
      {children}
    </dialog>
  );
}

export function Confirm({ title, text, yes, onYes, onClose }: { title: string; text: string; yes: string; onYes: () => void; onClose: () => void }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mb-5 text-soft">{text}</p>
      <div className="grid gap-3">
        <Button look="danger" onClick={onYes}>{yes}</Button>
        <Button look="plain" onClick={onClose}>{ku.common.cancel}</Button>
      </div>
    </Sheet>
  );
}

const paths = {
  home: 'M4 11.5 12 5l8 6.5V20H4zM10 20v-5h4v5',
  accounts: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.8-5.5 7.500-5.500s6.700 1.900 7.500 5.500',
  plan: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  settings: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 4.500v5M9 14.500v5',
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
