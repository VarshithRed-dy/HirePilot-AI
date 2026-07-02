export const STOP_WORDS = new Set([
    'a',
    'an',
    'and',
    'are',
    'as',
    'at',
    'be',
    'by',
    'for',
    'from',
    'in',
    'is',
    'it',
    'of',
    'on',
    'or',
    'the',
    'to',
    'use',
    'using',
    'with',
    'work',
    'working',
    'learn',
    'end',
    'local',
    'software',
  ]);
  
  export function cleanMatchedKeywords(keywords = []) {
    return [
      ...new Set(
        (Array.isArray(keywords) ? keywords : [])
          .map((keyword) => String(keyword || '').trim().toLowerCase())
          .filter((keyword) => keyword.length > 2)
          .filter((keyword) => !STOP_WORDS.has(keyword))
      ),
    ];
  }