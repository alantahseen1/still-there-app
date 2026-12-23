import type { Plan } from './db';

export type Status =
  | { kind: 'never' }
  | { kind: 'ok'; daysLeft: number }
  | { kind: 'today' }
  | { kind: 'late'; daysLate: number }
  | { kind: 'silent'; daysSilent: number };

/** Calendar days between two moments, so 23:00 to 01:00 the next night counts as one day. */
export function daysBetween(from: number, to: number): number {
  const day = (time: number) => {
    const date = new Date(time);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  };
  return Math.max(0, day(to) - day(from));
}

export function getStatus(last: number | undefined, plan: Pick<Plan, 'checkEvery' | 'alertAfter'>, now: number): Status {
  if (last === undefined) return { kind: 'never' };
  const days = daysBetween(last, now);
  if (days >= plan.alertAfter) return { kind: 'silent', daysSilent: days };
  if (days > plan.checkEvery) return { kind: 'late', daysLate: days - plan.checkEvery };
  if (days === plan.checkEvery) return { kind: 'today' };
  return { kind: 'ok', daysLeft: plan.checkEvery - days };
}
