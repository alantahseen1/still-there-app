// All text in the app, in Kurdish (Sorani). Change words here only.

export const digits = (value: number | string) => String(value).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]!);

const MONTHS = ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'];

export function formatDate(time: number): string {
  const date = new Date(time);
  return `${digits(date.getDate())}ی ${MONTHS[date.getMonth()]} ${digits(date.getFullYear())}`;
}
export function formatTime(time: number): string {
  const date = new Date(time);
  return digits(`${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`);
}

export const ku = {
  appName: 'هێشتا لێرەم',
  nav: { home: 'سەرەکی', accounts: 'هەژمارەکان', plan: 'پلان', settings: 'ڕێکخستن' },
  common: {
    save: 'پاشەکەوتکردن',
    cancel: 'پاشگەزبوونەوە',
    delete: 'سڕینەوە',
    edit: 'دەستکاری',
    close: 'داخستن',
    undo: 'گەڕاندنەوە',
    day: 'ڕۆژ',
    less: 'کەمتر',
    more: 'زیاتر',
    failed: 'سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدەرەوە.',
  },
  home: {
    button: 'هێشتا لێرەم',
    saved: 'تۆمار کرا',
    last: (when: string) => `دوایین جار: ${when}`,
    never: 'هێشتا هیچ جارێک دەستت لە دوگمەکە نەداوە',
    neverHint: 'بۆ دەستپێکردن دەست لە دوگمەکە بدە.',
    ok: (n: number) => `${digits(n)} ڕۆژت ماوە`,
    okHint: 'تا ئەو کاتە پێویست ناکات هیچ بکەیت.',
    today: 'ئەمڕۆ کاتیەتی',
    todayHint: 'دەست لە دوگمەکە بدە بۆ ئەوەی بزانرێت باشیت.',
    late: (n: number) => `${digits(n)} ڕۆژ دواکەوتوویت`,
    lateHint: 'تکایە ئێستا دەست لە دوگمەکە بدە.',
    silent: (n: number) => `${digits(n)} ڕۆژە هەواڵت نییە`,
    silentHint: 'ئەمە ئەو کاتەیە کە بە پێی پلانەکەت دەبێت هاوڕێکەت ئاگادار بکرێتەوە.',
    deleteList: 'ئەو ئەکاونتانەی دیلیت دەبن پاش ٧ رۆژ لە مردنت',
    notAdded: 'زیاد نەکراوە',
    history: 'مێژوو',
    localOnly: 'ئەم وەشانە تەنها لەسەر ئەم ئامێرە تۆمار دەکات. هێشتا ئاگاداری بۆ کەس نانێرێت.',
  },
  accounts: {
    title: 'هەژمارەکان',
    intro: 'ئەو هەژمارانەی دەتەوێت دوای مردنت بسڕدرێنەوە.',
    add: 'زیادکردنی هەژمار',
    empty: 'هێشتا هیچ هەژمارێک نییە',
    emptyHint: 'یەکەم هەژمارت زیاد بکە، بۆ نموونە ئینستاگرام.',
    service: 'تۆڕ',
    username: 'ناوی بەکارهێنەر',
    usernameMissing: 'تکایە ناوی بەکارهێنەر بنووسە.',
    note: 'تێبینی (ئارەزوومەندانە)',
    noPassword: 'وشەی نهێنی لێرە مەنووسە. لەناو زەرفە داخراوەکەدا بینووسە.',
    steps: 'هەنگاوەکانی سڕینەوە',
    deleteTitle: 'ئەم هەژمارە لە لیستەکە بسڕدرێتەوە؟',
    deleteText: 'تەنها لە لیستی ئەم ئەپە دەسڕدرێتەوە. هەژمارە ڕاستەقینەکەت دەمێنێتەوە.',
    deleted: 'لە لیستەکە سڕایەوە',
  },
  plan: {
    title: 'پلان',
    friend: 'هاوڕێکەم',
    friendHint: 'ئەو کەسەی دڵنیا دەبێتەوە کە مردوویت، پاشان هەژمارەکان دەسڕێتەوە.',
    name: 'ناو',
    phone: 'ژمارەی مۆبایل',
    email: 'ئیمەیڵ',
    days: 'کاتەکان',
    checkEvery: 'هەر چەند ڕۆژ جارێک دەست لە دوگمەکە بدەم',
    alertAfter: 'دوای چەند ڕۆژ بێدەنگی هاوڕێکەم ئاگادار بکرێتەوە',
    prepare: 'ئامادەکاری',
    prepareHint: 'ئەمانە ئێستا بکە، تا هەموو شتێک ئامادە بێت.',
    tasks: [
      { id: 'google', title: 'گووگڵ و یوتیوب', text: 'Inactive Account Manager چالاک بکە، ٣ مانگ هەڵبژێرە و سڕینەوەی هەژمار دابگیرسێنە. ئاگاداربە: جیمەیڵ و درایڤ و وێنەکانیشت دەسڕدرێنەوە.', link: 'https://myaccount.google.com/inactive' },
      { id: 'facebook', title: 'فەیسبووک', text: 'لە Accounts Center بڕۆ بۆ بەشی Memorialization و سڕینەوەی هەژمار دوای مردن هەڵبژێرە.' },
      { id: 'friend', title: 'قسە لەگەڵ هاوڕێکەم', text: 'لێی بپرسە ئایا ئامادەیە ئەمەت بۆ بکات.' },
      { id: 'envelope', title: 'زەرفی داخراو', text: 'کۆدی مۆبایل، ناوی بەکارهێنەر، وشەی نهێنی و کۆدە یەدەگەکان لەسەر کاغەز بنووسە و لە شوێنێکی پارێزراو دایبنێ.' },
    ],
    open: 'کردنەوە',
    letter: 'نامە بۆ هاوڕێکەم',
    letterHint: 'لیستی هەژمارەکان و هەنگاوەکان، بەبێ وشەی نهێنی.',
    letterShow: 'بینینی نامەکە',
    share: 'ناردن',
    copy: 'کۆپیکردن',
    copied: 'کۆپی کرا',
  },
  settings: {
    title: 'ڕێکخستن',
    theme: 'ڕووکار',
    themes: { auto: 'خۆکار', light: 'ڕووناک', dark: 'تاریک' },
    backup: 'کۆپی یەدەگ',
    backupHint: 'زانیارییەکانت تەنها لەسەر ئەم مۆبایلەن. ئەگەر ئەپەکە بسڕیتەوە، ئەوانیش دەسڕدرێنەوە. مانگی جارێک کۆپییەک لە Files یان iCloud Drive پاشەکەوت بکە.',
    lastBackup: (when: string) => `دوایین کۆپی: ${when}`,
    noBackup: 'هێشتا هیچ کۆپییەکت نەکردووە',
    export: 'دروستکردنی کۆپی',
    exported: 'کۆپییەکە دروست کرا',
    import: 'گەڕاندنەوە لە فایل',
    importTitle: 'ئەم فایلە چۆن بهێنرێتەوە؟',
    importInfo: (when: string, accounts: number, checkIns: number) =>
      `کۆپیی ${when}، ${digits(accounts)} هەژمار و ${digits(checkIns)} تۆماری دوگمەکە.`,
    merge: 'تەنها ئەوەی نییە زیاد بکە',
    mergeHint: 'هیچ شتێکی ئێستات ناگۆڕدرێت.',
    replace: 'هەموو شتێک بگۆڕە بەم فایلە',
    replaceTitle: 'دڵنیایت؟',
    replaceText: 'هەموو زانیارییەکانی ئێستات دەسڕدرێنەوە و ئەوەی ناو فایلەکە جێگەیان دەگرێتەوە.',
    replaceConfirm: 'بەڵێ، بیگۆڕە',
    merged: (n: number) => (n === 0 ? 'هیچ شتێکی نوێ لە فایلەکەدا نەبوو' : `${digits(n)} شت زیاد کرا`),
    replaced: 'زانیارییەکان گەڕێنرانەوە',
    problems: {
      'not-json': 'ئەم فایلە ناخوێنرێتەوە. فایلێکی کۆپیی ئەم ئەپە هەڵبژێرە.',
      'not-ours': 'ئەمە فایلی کۆپیی ئەم ئەپە نییە.',
      'too-new': 'ئەم فایلە لە وەشانێکی نوێتری ئەپەکەوەیە. سەرەتا ئەپەکە نوێ بکەرەوە.',
      damaged: 'فایلەکە تێکچووە. هیچ شتێک نەگۆڕدرا.',
      'too-big': 'فایلەکە زۆر گەورەیە.',
    },
    danger: 'سڕینەوەی زانیارییەکان',
    wipe: 'سڕینەوەی هەموو زانیارییەکان',
    wipeTitle: 'هەموو زانیارییەکان بسڕدرێنەوە؟',
    wipeText: 'هەژمارەکان، پلان و مێژوو لەسەر ئەم ئامێرە دەسڕدرێنەوە و ناگەڕێنەوە. سەرەتا کۆپییەک دروست بکە.',
    wipeConfirm: 'بەڵێ، هەمووی بسڕەوە',
    wiped: 'هەموو زانیارییەکان سڕانەوە',
  },
  update: { ready: 'وەشانێکی نوێ ئامادەیە', apply: 'نوێکردنەوە' },
};
