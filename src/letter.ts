import type { Account, Plan } from './db';
import { digits } from './ku';
import { findService } from './services';

// Keeps English menu names and usernames readable inside right-to-left text.
const ltr = (text: string) => `\u2066${text}\u2069`;

/** The message for the friend. It never contains passwords, because the app never has any. */
export function buildLetter(plan: Plan, accounts: Account[]): string {
  const lines = [
    plan.friendName ? `سڵاو ${plan.friendName}،` : 'سڵاو،',
    '',
    'ئەگەر دڵنیا بوویتەوە کە مردووم، تکایە یارمەتیم بدە ئەم هەژمارانە بسڕیتەوە.',
    '',
    'سەرەتا:',
    '• دڵنیا ببەرەوە کە بەڕاستی مردووم. پەیوەندی بە خێزانەکەمەوە بکە.',
    '• زەرفە داخراوەکە بهێنە. کۆد و وشە نهێنییەکانی تێدایە.',
    '• مۆبایلەکەم بە شەحنکراوی بهێڵەرەوە و سیمکارتەکەم کار بکات، چونکە کۆدەکان بۆ ئەوێ دێن.',
  ];
  // Google goes last: codes for the other accounts arrive in Gmail.
  const ordered = [...accounts].sort((a, b) => Number(a.service === 'google') - Number(b.service === 'google'));
  ordered.forEach((account, index) => {
    const service = findService(account.service);
    lines.push('', `${digits(index + 1)}. ${ltr(service.name)}: ${ltr(account.username)}`);
    for (const step of service.steps) lines.push(`• ${step.text}${step.path ? ` ${ltr(step.path.join(' > '))}` : ''}`);
    if (account.note) lines.push(`• تێبینی: ${account.note}`);
  });
  lines.push('', 'زۆر سوپاس.');
  return lines.join('\n');
}
