import { db, DEFAULT_PLAN, deleteEverything, type Account, type CheckIn, type Plan } from './db';

const APP = 'still-there';
const VERSION = 1;
export const MAX_BACKUP_BYTES = 5_000_000;

export type Backup = {
  app: typeof APP;
  version: number;
  exportedAt: string;
  checkIns: CheckIn[];
  accounts: Account[];
  plan: Plan | null;
};

export type BackupProblem = 'not-json' | 'not-ours' | 'too-new' | 'damaged';
export class BackupError extends Error {
  problem: BackupProblem;
  constructor(problem: BackupProblem) {
    super(problem);
    this.problem = problem;
  }
}

export async function createBackup(): Promise<Backup> {
  return db.transaction('r', db.checkIns, db.accounts, db.plan, async () => ({
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    checkIns: await db.checkIns.toArray(),
    accounts: await db.accounts.toArray(),
    plan: (await db.plan.get('plan')) ?? null,
  }));
}

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value.length <= 5_000;
const isTime = (value: unknown): value is number => typeof value === 'number' && value > 0 && value < 8.64e15;
const isDays = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 365;

function need(ok: boolean): asserts ok {
  if (!ok) throw new BackupError('damaged');
}

/** Checks every field, and keeps only the ones this app knows. Changes nothing in the database. */
export function readBackup(text: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError('not-json');
  }
  if (!isRow(data) || data.app !== APP) throw new BackupError('not-ours');
  if (typeof data.version === 'number' && data.version > VERSION) throw new BackupError('too-new');
  need(data.version === VERSION && isText(data.exportedAt));
  need(Array.isArray(data.checkIns) && Array.isArray(data.accounts));

  const checkIns = data.checkIns.map((row: unknown): CheckIn => {
    need(isRow(row) && isText(row.id) && row.id !== '' && isTime(row.at));
    return { id: row.id, at: row.at };
  });
  const accounts = data.accounts.map((row: unknown): Account => {
    need(isRow(row) && isText(row.id) && row.id !== '' && isText(row.service) && isText(row.username));
    need(isText(row.note) && isTime(row.createdAt));
    return { id: row.id, service: row.service, username: row.username, note: row.note, createdAt: row.createdAt };
  });

  let plan: Plan | null = null;
  if (data.plan !== null) {
    const row: unknown = data.plan;
    need(isRow(row) && isText(row.friendName) && isText(row.friendPhone) && isText(row.friendEmail));
    need(isDays(row.checkEvery) && isDays(row.alertAfter) && row.alertAfter > row.checkEvery);
    need(Array.isArray(row.done) && row.done.every(isText));
    plan = {
      id: 'plan',
      friendName: row.friendName,
      friendPhone: row.friendPhone,
      friendEmail: row.friendEmail,
      checkEvery: row.checkEvery,
      alertAfter: row.alertAfter,
      done: row.done as string[],
    };
  }
  return { app: APP, version: VERSION, exportedAt: data.exportedAt, checkIns, accounts, plan };
}

/** Adds what is missing. Anything already on this device wins. */
export async function mergeBackup(backup: Backup): Promise<{ added: number }> {
  return db.transaction('rw', db.checkIns, db.accounts, db.plan, async () => {
    const haveCheckIns = new Set(await db.checkIns.toCollection().primaryKeys());
    const haveAccounts = new Set(await db.accounts.toCollection().primaryKeys());
    const checkIns = backup.checkIns.filter((row) => !haveCheckIns.has(row.id));
    const accounts = backup.accounts.filter((row) => !haveAccounts.has(row.id));
    await db.checkIns.bulkPut(checkIns);
    await db.accounts.bulkPut(accounts);
    if (backup.plan && !(await db.plan.get('plan'))) await db.plan.put({ ...DEFAULT_PLAN, ...backup.plan });
    return { added: checkIns.length + accounts.length };
  });
}

/** Makes this device match the file. If anything fails, the old data stays. */
export async function replaceWithBackup(backup: Backup): Promise<void> {
  await db.transaction('rw', db.checkIns, db.accounts, db.plan, async () => {
    await deleteEverything();
    await db.checkIns.bulkPut(backup.checkIns);
    await db.accounts.bulkPut(backup.accounts);
    if (backup.plan) await db.plan.put(backup.plan);
  });
}
