import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db, getPlan, savePlan, type Plan as PlanData } from '../db';
import { ku } from '../ku';
import { buildLetter } from '../letter';
import { Button, Card, Field, Sheet, Stepper, useToast } from '../ui';

function Letter({ plan, onClose }: { plan: PlanData; onClose: () => void }) {
  const toast = useToast();
  const accounts = useLiveQuery(() => db.accounts.orderBy('createdAt').toArray());
  if (!accounts) return null;
  const text = buildLetter(plan, accounts);
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast({ text: ku.plan.copied });
      }
    } catch (error) {
      // Closing the share menu is not a failure.
      if ((error as Error).name !== 'AbortError') toast({ text: ku.common.failed });
    }
  };
  return (
    <Sheet title={ku.plan.letter} onClose={onClose}>
      <p className="mb-5 whitespace-pre-wrap break-words rounded-xl bg-page p-4 text-[0.95rem]">{text}</p>
      <div className="grid gap-3">
        <Button onClick={send}>{'share' in navigator ? ku.plan.share : ku.plan.copy}</Button>
        <Button look="plain" onClick={onClose}>{ku.common.close}</Button>
      </div>
    </Sheet>
  );
}

function Friend({ plan }: { plan: PlanData }) {
  const toast = useToast();
  const [form, setForm] = useState({ friendName: plan.friendName, friendPhone: plan.friendPhone, friendEmail: plan.friendEmail });
  // Saves shortly after typing stops, and at once when leaving the screen.
  useEffect(() => {
    const save = () => savePlan(form).catch(() => toast({ text: ku.common.failed }));
    const same = form.friendName === plan.friendName && form.friendPhone === plan.friendPhone && form.friendEmail === plan.friendEmail;
    if (same) return;
    const timer = setTimeout(save, 300);
    return () => clearTimeout(timer);
  }, [form, plan, toast]);
  const set = (key: keyof typeof form) => ({ value: form[key], onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }), onBlur: () => void savePlan(form), maxLength: 200 });
  return (
    <Card title={ku.plan.friend} hint={ku.plan.friendHint}>
      <Field label={ku.plan.name} {...set('friendName')} />
      <Field label={ku.plan.phone} type="tel" dir="ltr" {...set('friendPhone')} />
      <Field label={ku.plan.email} type="email" dir="ltr" autoCapitalize="none" {...set('friendEmail')} />
    </Card>
  );
}

export function Plan() {
  const plan = useLiveQuery(getPlan);
  const [letter, setLetter] = useState(false);
  if (!plan) return null;
  const toggle = (id: string) => savePlan({ done: plan.done.includes(id) ? plan.done.filter((d) => d !== id) : [...plan.done, id] });

  return (
    <>
      <h1 className="mb-5 text-3xl font-extrabold">{ku.plan.title}</h1>
      <Card title={ku.plan.prepare} hint={ku.plan.prepareHint}>
        <ul className="divide-y divide-line">
          {ku.plan.tasks.map((task) => (
            <li key={task.id} className="py-3">
              <label className="flex cursor-pointer gap-3">
                <input type="checkbox" className="mt-1 size-6 shrink-0 accent-act" checked={plan.done.includes(task.id)} onChange={() => toggle(task.id)} />
                <span>
                  <span className="font-bold">{task.title}</span>
                  <span className="block text-[0.95rem] text-soft">{task.text}</span>
                </span>
              </label>
              {'link' in task && <a className="ms-9 inline-block py-2 font-semibold text-act underline" href={task.link} target="_blank" rel="noreferrer">{ku.plan.open}</a>}
            </li>
          ))}
        </ul>
      </Card>
      <Friend plan={plan} />
      <Card title={ku.plan.days}>
        <Stepper label={ku.plan.checkEvery} value={plan.checkEvery} min={1} max={plan.alertAfter - 1} onChange={(checkEvery) => savePlan({ checkEvery })} />
        <Stepper label={ku.plan.alertAfter} value={plan.alertAfter} min={plan.checkEvery + 1} max={180} onChange={(alertAfter) => savePlan({ alertAfter })} />
      </Card>
      <Card title={ku.plan.letter} hint={ku.plan.letterHint}>
        <Button look="plain" onClick={() => setLetter(true)}>{ku.plan.letterShow}</Button>
      </Card>
      {letter && <Letter plan={plan} onClose={() => setLetter(false)} />}
    </>
  );
}
