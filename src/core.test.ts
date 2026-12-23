import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { BackupError, createBackup, mergeBackup, readBackup, replaceWithBackup } from './backup';
import { checkIn, db, deleteEverything, getPlan, savePlan, type Account } from './db';
import { digits, formatDate } from './ku';
import { daysBetween, getStatus } from './status';

const at = (day: number, hour = 12) => new Date(2026, 0, day, hour).getTime();
const account = (id: string, username = id): Account => ({ id, service: 'reddit', username, note: '', createdAt: 1 });
const plan = { checkEvery: 7, alertAfter: 21 };

beforeEach(deleteEverything);

describe('day counter', () => {
  test('counts calendar days', () => {
    expect(daysBetween(at(1, 23), at(2, 1))).toBe(1);
    expect(daysBetween(at(1, 1), at(1, 23))).toBe(0);
    expect(daysBetween(at(5), at(1))).toBe(0);
  });
  test('moves through each stage at the right day', () => {
    expect(getStatus(undefined, plan, at(1))).toEqual({ kind: 'never' });
    expect(getStatus(at(1), plan, at(1))).toEqual({ kind: 'ok', daysLeft: 7 });
    expect(getStatus(at(1), plan, at(7))).toEqual({ kind: 'ok', daysLeft: 1 });
    expect(getStatus(at(1), plan, at(8))).toEqual({ kind: 'today' });
    expect(getStatus(at(1), plan, at(9))).toEqual({ kind: 'late', daysLate: 1 });
    expect(getStatus(at(1), plan, at(21))).toEqual({ kind: 'late', daysLate: 13 });
    expect(getStatus(at(1), plan, at(22))).toEqual({ kind: 'silent', daysSilent: 21 });
  });
});

describe('Kurdish text', () => {
  test('writes numbers and dates in Kurdish', () => {
    expect(digits(2026)).toBe('٢٠٢٦');
    expect(formatDate(at(23))).toBe('٢٣ی کانوونی دووەم ٢٠٢٦');
  });
});

describe('database', () => {
  test('a check-in can be taken back', async () => {
    const undo = await checkIn();
    expect(await db.checkIns.count()).toBe(1);
    await undo();
    expect(await db.checkIns.count()).toBe(0);
  });
  test('changing one part of the plan keeps the rest', async () => {
    await savePlan({ friendName: 'A' });
    await savePlan({ checkEvery: 3 });
    expect(await getPlan()).toMatchObject({ friendName: 'A', checkEvery: 3, alertAfter: 21 });
  });
});

describe('backup', () => {
  const fill = async () => {
    await checkIn(at(1));
    await db.accounts.add(account('one'));
    await savePlan({ friendName: 'A' });
  };

  test('restores everything after the data is lost', async () => {
    await fill();
    const before = await createBackup();
    await deleteEverything();
    await replaceWithBackup(readBackup(JSON.stringify(before)));
    expect({ ...(await createBackup()), exportedAt: '' }).toEqual({ ...before, exportedAt: '' });
  });

  test('merging never changes what is already here', async () => {
    await fill();
    const file = await createBackup();
    await db.accounts.update('one', { username: 'newer' });
    await savePlan({ friendName: 'B' });
    file.accounts.push(account('two'));
    expect(await mergeBackup(file)).toEqual({ added: 1 });
    expect((await db.accounts.get('one'))?.username).toBe('newer');
    expect(await db.accounts.count()).toBe(2);
    expect((await getPlan()).friendName).toBe('B');
  });

  test('refuses bad files and says why', async () => {
    const good = await createBackup();
    const problem = (value: unknown) => {
      try {
        readBackup(typeof value === 'string' ? value : JSON.stringify(value));
        return 'accepted';
      } catch (error) {
        return (error as BackupError).problem;
      }
    };
    expect(problem(good)).toBe('accepted');
    expect(problem('hello')).toBe('not-json');
    expect(problem([])).toBe('not-ours');
    expect(problem({ ...good, app: 'other' })).toBe('not-ours');
    expect(problem({ ...good, version: 2 })).toBe('too-new');
    expect(problem({ ...good, checkIns: [{ id: 'x', at: 'yesterday' }] })).toBe('damaged');
    expect(problem({ ...good, accounts: [{ id: 'x' }] })).toBe('damaged');
    expect(problem({ ...good, accounts: undefined })).toBe('damaged');
  });
});
