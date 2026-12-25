export const forms = ['keep', 'NFC', 'NFKC'] as const;
export type Form = typeof forms[number];

export const descriptions: Record<Form, string> = {
  keep: '한글 음절과 자모를 구별하고 전각 번호도 그대로 비교합니다.',
  NFC: '한글 음절과 조합용 자모를 같게 봅니다. 번호의 폭은 구별합니다.',
  NFKC: '한글 조합과 전각 번호의 폭 차이를 모두 무시합니다.',
};

export const labels = {
  same: '같음',
  folded: '규칙 일치',
  replace: '교체',
  insert: '삽입',
  delete: '삭제',
};

// These two editions have a fixed alignment. Only the comparison keys change.
// A null is a gap in one edition, distinct from an empty line of text.
const pairs: [string | null, string | null][] = [
  ['가을 전시', '가을 전시'],
  ['장소 가람관', '장소 \u1100\u1161람관'],
  ['번호 Ａ１', '번호 A1'],
  ['입장 무료', '입장 무료  '],
  ['개장 10시', '개장 11시'],
  ['폐장 18시', '폐장 18시'],
  ['기념품 증정', null],
  ['문의 안내소', '문의 안내소'],
  [null, '해설 14시'],
  ['휴관 월요일', '휴관 월요일'],
];

function key(text: string, form: Form, trim: boolean) {
  const line = trim ? text.replace(/[ \t]+$/, '') : text;
  return form === 'keep' ? line : line.normalize(form);
}

function classify(left: string | null, right: string | null, form: Form, trim: boolean): keyof typeof labels {
  if (left === null) return 'insert';
  if (right === null) return 'delete';
  if (left === right) return 'same';
  return key(left, form, trim) === key(right, form, trim) ? 'folded' : 'replace';
}

function cell(number: number, text: string) {
  let note = '';
  if (number === 2) note = text.includes('가') ? '가 · U+AC00' : '자모 · U+1100 + U+1161';
  if (number === 3) note = text.endsWith('A1') ? 'ASCII 문자' : '전각 문자';
  if (number === 4) note = text.endsWith(' ') ? '끝 공백 2칸' : '끝 공백 없음';
  return { number, text, note };
}

export function compareEditions(form: Form, trim: boolean) {
  let before = 0;
  let after = 0;
  let same = 0;
  const rows = pairs.map(([a, b]) => {
    const kind = classify(a, b, form, trim);
    const matched = kind === 'same' || kind === 'folded';
    if (matched) same++;
    return {
      left: a === null ? null : cell(++before, a),
      right: b === null ? null : cell(++after, b),
      kind, matched,
    };
  });
  return { rows, counts: [same, before - same, after - same] };
}
