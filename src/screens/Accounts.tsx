import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { db, type Account } from '../db';
import { digits, ku } from '../ku';
import { Logo } from '../Logo';
import { findService, services } from '../services';
import { boxStyle, Button, Card, Confirm, Field, Sheet, useToast } from '../ui';

function Editor({ account, onClose }: { account: Account | null; onClose: () => void }) {
  const toast = useToast();
  const [service, setService] = useState(account?.service ?? 'instagram');
  const [username, setUsername] = useState(account?.username ?? '');
  const [note, setNote] = useState(account?.note ?? '');
  const [error, setError] = useState('');

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!username.trim()) return setError(ku.accounts.usernameMissing);
    try {
      await db.accounts.put({
        id: account?.id ?? crypto.randomUUID(),
        createdAt: account?.createdAt ?? Date.now(),
        service,
        username: username.trim(),
        note: note.trim(),
      });
      onClose();
    } catch {
      toast({ text: ku.common.failed });
    }
  };

  return (
    <Sheet title={account ? ku.common.edit : ku.accounts.add} onClose={onClose}>
      <form onSubmit={save} noValidate>
        <label className="mb-3 block">
          <span className="text-[0.95rem] text-soft">{ku.accounts.service}</span>
          <select className={boxStyle} value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <Field label={ku.accounts.username} value={username} onChange={(e) => setUsername(e.target.value)} error={error} dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} />
        <Field label={ku.accounts.note} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
        <p className="mb-5 rounded-xl bg-page px-4 py-3 text-[0.95rem]">{ku.accounts.noPassword}</p>
        <div className="grid gap-3">
          <Button type="submit">{ku.common.save}</Button>
          <Button look="plain" onClick={onClose}>{ku.common.cancel}</Button>
        </div>
      </form>
    </Sheet>
  );
}

export function Accounts() {
  const toast = useToast();
  const accounts = useLiveQuery(() => db.accounts.orderBy('createdAt').toArray());
  const [editing, setEditing] = useState<Account | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);
  if (!accounts) return null;

  const remove = async (account: Account) => {
    await db.accounts.delete(account.id);
    setDeleting(null);
    toast({ text: ku.accounts.deleted, undo: () => void db.accounts.put(account) });
  };

  return (
    <>
      <h1 className="text-3xl font-extrabold">{ku.accounts.title}</h1>
      <p className="mb-5 text-soft">{ku.accounts.intro}</p>
      {accounts.length === 0 && (
        <div className="mb-4 rounded-3xl border border-dashed border-line px-5 py-10 text-center">
          <p className="font-bold">{ku.accounts.empty}</p>
          <p className="text-soft">{ku.accounts.emptyHint}</p>
        </div>
      )}
      {accounts.map((account) => {
        const service = findService(account.service);
        return (
          <Card key={account.id}>
            <div className="flex items-center gap-3">
              <Logo service={account.service} />
              <div className="min-w-0">
                <h2 className="text-lg leading-snug font-bold"><bdi>{service.name}</bdi></h2>
                <p className="break-words text-soft"><bdi>{account.username}</bdi></p>
              </div>
            </div>
            {account.note && <p className="mt-1 break-words">{account.note}</p>}
            <details className="mt-2 border-t border-line pt-1">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-act">{ku.accounts.steps}</summary>
              <ol className="space-y-3 pb-3">
                {service.steps.map((step, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="font-bold text-soft">{digits(index + 1)}.</span>
                    <div>
                      {step.text}
                      {step.path && <span dir="ltr" className="mt-1 block text-left text-[0.95rem] font-semibold">{step.path.join(' › ')}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </details>
            <div className="mt-1 flex gap-3">
              <Button look="plain" onClick={() => setEditing(account)}>{ku.common.edit}</Button>
              <Button look="danger" onClick={() => setDeleting(account)}>{ku.common.delete}</Button>
            </div>
          </Card>
        );
      })}
      <Button onClick={() => setEditing('new')}>{ku.accounts.add}</Button>
      {editing && <Editor account={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && <Confirm title={ku.accounts.deleteTitle} text={ku.accounts.deleteText} yes={ku.common.delete} onYes={() => remove(deleting)} onClose={() => setDeleting(null)} />}
    </>
  );
}
