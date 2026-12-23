import Dexie, { type EntityTable } from 'dexie';

export type CheckIn = { id: string; at: number };

export type Account = {
  id: string;
  service: string;
  username: string;
  note: string;
  createdAt: number;
};

export type Plan = {
  id: 'plan';
  friendName: string;
  friendPhone: string;
  friendEmail: string;
  /** Days between check-ins. */
  checkEvery: number;
  /** Days of silence before the friend should be asked. */
  alertAfter: number;
  /** Ids of finished preparation steps. */
  done: string[];
};

export const DEFAULT_PLAN: Plan = {
  id: 'plan',
  friendName: '',
  friendPhone: '',
  friendEmail: '',
  checkEvery: 7,
  alertAfter: 21,
  done: [],
};

export const db = new Dexie('still-there') as Dexie & {
  checkIns: EntityTable<CheckIn, 'id'>;
  accounts: EntityTable<Account, 'id'>;
  plan: EntityTable<Plan, 'id'>;
};

db.version(1).stores({ checkIns: 'id, at', accounts: 'id, createdAt', plan: 'id' });

export async function getPlan(): Promise<Plan> {
  return { ...DEFAULT_PLAN, ...(await db.plan.get('plan')) };
}

export async function savePlan(changes: Partial<Omit<Plan, 'id'>>): Promise<void> {
  await db.transaction('rw', db.plan, async () => {
    await db.plan.put({ ...(await getPlan()), ...changes });
  });
}

/** Saves a check-in and returns a function that takes it back. */
export async function checkIn(now = Date.now()): Promise<() => Promise<void>> {
  const id = crypto.randomUUID();
  await db.checkIns.add({ id, at: now });
  return () => db.checkIns.delete(id);
}

export async function deleteEverything(): Promise<void> {
  await db.transaction('rw', db.checkIns, db.accounts, db.plan, async () => {
    await Promise.all([db.checkIns.clear(), db.accounts.clear(), db.plan.clear()]);
  });
}
