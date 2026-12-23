/** `path` holds menu names exactly as the site shows them in English. */
export type Step = { text: string; path?: string[] };
export type Service = { id: string; name: string; steps: Step[] };

const META_PATH = ['Settings', 'Accounts Center', 'Personal details', 'Account ownership and control', 'Deactivation or deletion'];

export const services: Service[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    steps: [
      { text: 'لە مۆبایلەکەمدا ئینستاگرام بکەرەوە و بڕۆ بۆ:', path: META_PATH },
      { text: 'هەژمارەکە هەڵبژێرە، پاشان:', path: ['Delete account', 'Continue'] },
      { text: 'ئەگەر داوای وشەی نهێنی یان کۆدی کرد، لەناو زەرفەکەدایە.' },
      { text: 'دوای نزیکەی ٣٠ ڕۆژ بە تەواوی دەسڕدرێتەوە. لەو ماوەیەدا مەچۆرە ناو هەژمارەکە.' },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    steps: [
      { text: 'لە مۆبایلەکەمدا فەیسبووک بکەرەوە و بڕۆ بۆ:', path: META_PATH },
      { text: 'هەژمارەکە هەڵبژێرە، پاشان:', path: ['Delete account', 'Continue'] },
      { text: 'ئەگەر نەتوانیت بچیتە ناوی، مردنەکەم بە فەیسبووک ڕابگەیەنە. ڕەنگە داوای بەڵگەی مردن بکات.' },
    ],
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    steps: [
      { text: 'لە مۆبایلەکەمدا X بکەرەوە و بڕۆ بۆ:', path: ['Settings and privacy', 'Your account', 'Deactivate your account'] },
      { text: 'وشەی نهێنی بنووسە و پشتڕاستی بکەرەوە.' },
      { text: 'دوای ٣٠ ڕۆژ دەسڕدرێتەوە. لەو ماوەیەدا مەچۆرە ناو هەژمارەکە.' },
    ],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    steps: [
      { text: 'ئەگەر دەتەوێت، سەرەتا پۆست و کۆمێنتەکان بسڕەوە، چونکە دوای سڕینەوەی هەژمارەکە دەمێننەوە.' },
      { text: 'پاشان بڕۆ بۆ:', path: ['Settings', 'Account settings', 'Delete account'] },
      { text: 'ئەمە یەکسەر دەسڕدرێتەوە و ناگەڕێتەوە.' },
    ],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    steps: [
      { text: 'دەبێت مۆبایلەکەم یان سیمکارتەکەم لەلات بێت.' },
      { text: 'لە واتساپ بڕۆ بۆ:', path: ['Settings', 'Account', 'Delete my account'] },
      { text: 'ژمارەی مۆبایلەکەم بنووسە و پشتڕاستی بکەرەوە.' },
    ],
  },
  {
    id: 'viber',
    name: 'Viber',
    steps: [
      { text: 'دەبێت مۆبایلەکەم یان سیمکارتەکەم لەلات بێت.' },
      { text: 'لە ڤایبەر بڕۆ بۆ:', path: ['More', 'Settings', 'Account', 'Deactivate account'] },
      { text: 'ژمارەی مۆبایلەکەم بنووسە و پشتڕاستی بکەرەوە.' },
    ],
  },
  {
    id: 'google',
    name: 'Google / YouTube',
    steps: [
      { text: 'ئەگەر Inactive Account Manager م چالاک کردبێت، گووگڵ خۆی دەیسڕێتەوە و پێویست بە هیچ ناکات.' },
      { text: 'ئەمە دوا هەژمار بێت، چونکە کۆدی هەژمارەکانی تر بۆ جیمەیڵ دێن.' },
    ],
  },
  {
    id: 'other',
    name: 'هیتر',
    steps: [{ text: 'لە ڕێکخستنەکانی هەژمارەکەدا بگەڕێ بۆ:', path: ['Settings', 'Account', 'Delete account'] }],
  },
];

export const findService = (id: string): Service => services.find((s) => s.id === id) ?? services[services.length - 1]!;
