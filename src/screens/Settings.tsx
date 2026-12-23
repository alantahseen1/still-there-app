import { useRef, useState } from 'react';
import { BackupError, createBackup, MAX_BACKUP_BYTES, mergeBackup, readBackup, replaceWithBackup, type Backup } from '../backup';
import { deleteEverything } from '../db';
import { formatDate, ku } from '../ku';
import { readTheme, saveTheme, type Theme } from '../theme';
import { Button, Card, Confirm, Sheet, useToast } from '../ui';

const LAST_BACKUP = 'last-backup';

export function Settings() {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [lastBackup, setLastBackup] = useState(() => Number(localStorage.getItem(LAST_BACKUP)) || 0);
  const [incoming, setIncoming] = useState<Backup | null>(null);
  const [asking, setAsking] = useState<'replace' | 'wipe' | null>(null);

  const attempt = async (work: () => Promise<unknown>) => {
    try {
      await work();
    } catch {
      toast({ text: ku.common.failed });
    }
  };

  const exportFile = async () => {
    try {
      const name = `still-there-${new Date().toISOString().slice(0, 10)}.json`;
      const file = new File([JSON.stringify(await createBackup(), null, 2)], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      }
      localStorage.setItem(LAST_BACKUP, String(Date.now()));
      setLastBackup(Date.now());
      toast({ text: ku.settings.exported });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') toast({ text: ku.common.failed });
    }
  };

  const choose = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) return toast({ text: ku.settings.problems['too-big'] });
    try {
      setIncoming(readBackup(await file.text()));
    } catch (error) {
      toast({ text: error instanceof BackupError ? ku.settings.problems[error.problem] : ku.common.failed });
    }
  };

  return (
    <>
      <h1 className="mb-5 text-3xl font-extrabold">{ku.settings.title}</h1>
      <Card title={ku.settings.theme}>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={ku.settings.theme}>
          {(['auto', 'light', 'dark'] as const).map((value) => (
            <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => { saveTheme(value); setTheme(value); }} className={`min-h-12 rounded-xl border font-semibold ${theme === value ? 'border-act bg-act text-act-ink' : 'border-line'}`}>
              {ku.settings.themes[value]}
            </button>
          ))}
        </div>
      </Card>
      <Card title={ku.settings.backup} hint={ku.settings.backupHint}>
        <p className="mb-3 font-semibold">{lastBackup ? ku.settings.lastBackup(formatDate(lastBackup)) : ku.settings.noBackup}</p>
        <div className="grid gap-3">
          <Button onClick={exportFile}>{ku.settings.export}</Button>
          <Button look="plain" onClick={() => fileInput.current?.click()}>{ku.settings.import}</Button>
        </div>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={(e) => choose(e.target.files?.[0])} />
      </Card>
      <Card title={ku.settings.danger}>
        <Button look="danger" className="mt-2" onClick={() => setAsking('wipe')}>{ku.settings.wipe}</Button>
      </Card>

      {incoming && !asking && (
        <Sheet title={ku.settings.importTitle} onClose={() => setIncoming(null)}>
          <p className="mb-5 text-soft">{ku.settings.importInfo(formatDate(Date.parse(incoming.exportedAt) || Date.now()), incoming.accounts.length, incoming.checkIns.length)}</p>
          <div className="grid gap-3">
            <Button onClick={() => attempt(async () => { const { added } = await mergeBackup(incoming); setIncoming(null); toast({ text: ku.settings.merged(added) }); })}>{ku.settings.merge}</Button>
            <p className="-mt-1 text-center text-[0.95rem] text-soft">{ku.settings.mergeHint}</p>
            <Button look="danger" onClick={() => setAsking('replace')}>{ku.settings.replace}</Button>
            <Button look="plain" onClick={() => setIncoming(null)}>{ku.common.cancel}</Button>
          </div>
        </Sheet>
      )}
      {incoming && asking === 'replace' && (
        <Confirm title={ku.settings.replaceTitle} text={ku.settings.replaceText} yes={ku.settings.replaceConfirm} onClose={() => setAsking(null)}
          onYes={() => attempt(async () => { await replaceWithBackup(incoming); setAsking(null); setIncoming(null); toast({ text: ku.settings.replaced }); })} />
      )}
      {asking === 'wipe' && (
        <Confirm title={ku.settings.wipeTitle} text={ku.settings.wipeText} yes={ku.settings.wipeConfirm} onClose={() => setAsking(null)}
          onYes={() => attempt(async () => { await deleteEverything(); setAsking(null); toast({ text: ku.settings.wiped }); })} />
      )}
    </>
  );
}
