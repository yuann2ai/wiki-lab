// A browser counterpart of pick_select_files.py for the seven fixed examples.
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const sample: Record<string, string> = {
  'data/items.csv': 'id,qty\n' + 'A,4\n'.repeat(128),
  'docs/.memo.txt': '메모\n',
  'docs/draft.txt': '초안\n',
  'docs/readme.txt': '안내\n',
  'east/day1.txt': '동쪽 기록\n',
  'west/day1.txt': '서쪽 기록\n',
  'west/day10.txt': '열흘\n',
};

export const files = Object.keys(sample).sort().map(path => ({
  path,
  name: path.slice(path.lastIndexOf('/') + 1),
  bytes: encoder.encode(sample[path]),
}));

export const patterns = ['*.txt', 'day?.txt', '*.csv', '*'];
export const reasons = { include: '포함', draft: '초안 제외', other: '불일치' };

type Test = '*' | ((letter: string) => boolean);

function parse(pattern: string): Test[] | string {
  if (!pattern) return '패턴을 입력하세요. 전체 이름은 별표 하나로 고릅니다.';
  if (pattern.length > 40) return '패턴은 40자 이내로 입력하세요.';
  if (/[/\\]/.test(pattern)) return '폴더를 빼고 마지막 파일 이름만 입력하세요.';
  const tests: Test[] = [];
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === '*') {
      if (tests.at(-1) !== '*') tests.push('*');
    } else if (ch === '?') {
      tests.push(() => true);
    } else if (ch === '[') {
      const end = pattern.indexOf(']', i + 1);
      if (end < 0) return '닫는 대괄호를 붙이세요. 예를 들어 day[01].txt를 써 보세요.';
      const exclude = pattern[i + 1] === '!';
      const members = pattern.slice(i + (exclude ? 2 : 1), end);
      if (!/^[a-zA-Z0-9._-]+$/.test(members)) return '대괄호에는 영문자, 숫자, 점, 밑줄, 하이픈을 넣으세요.';
      const set = new Set<string>();
      for (let j = 0; j < members.length; j++) {
        if (members[j + 1] === '-' && j + 2 < members.length) {
          const from = members.charCodeAt(j);
          const to = members.charCodeAt(j + 2);
          if (from > to) return '범위는 작은 값부터 씁니다. [0-9]처럼 바꿔 보세요.';
          for (let k = from; k <= to; k++) set.add(String.fromCharCode(k));
          j += 2;
        } else set.add(members[j]);
      }
      tests.push(letter => set.has(letter) !== exclude);
      i = end;
    } else if (/[a-zA-Z0-9._-]/.test(ch)) {
      tests.push(letter => letter === ch);
    } else return '영문자, 숫자, 점, 밑줄, 하이픈과 *, ?, [ ] 패턴을 쓸 수 있습니다.';
  }
  return tests;
}

// reachable[i] means that the pattern so far can consume the first i letters.
// The names are ASCII. No user input is run as a regular expression.
function matches(name: string, tests: Test[]) {
  let reachable = [true, ...Array<boolean>(name.length).fill(false)];
  for (const test of tests) {
    if (test === '*') {
      for (let i = 1; i <= name.length; i++) reachable[i] ||= reachable[i - 1];
    } else {
      const next = [false];
      for (let i = 0; i < name.length; i++) next.push(reachable[i] && test(name[i]));
      reachable = next;
    }
  }
  return reachable[name.length];
}

type FileRow = typeof files[number];
type Block = 'header' | 'content' | 'end' | 'space';
const blockSize = 512;
const recordBlocks = 20;
export const labels = { header: '헤더', content: '내용', end: '끝', space: '여백' };

// Only short ASCII paths and regular files from the literal sample reach here.
// Use TarInfo's defaults and the record padding of Python 3.11 tarfile.
function makeArchive(selected: FileRow[]) {
  const blocks: Block[] = [];
  const parts = selected.map(file => {
    const offset = blocks.length * blockSize;
    blocks.push('header');
    for (let i = 0; i < file.bytes.length; i += blockSize) blocks.push('content');
    return { file, offset };
  });
  blocks.push('end', 'end');
  while (blocks.length % recordBlocks) blocks.push('space');
  const raw = new Uint8Array(blocks.length * blockSize);
  for (const { file, offset } of parts) {
    const header = raw.subarray(offset, offset + blockSize);
    header.set(encoder.encode(file.path));
    const octal = (n: number, width: number) => encoder.encode(n.toString(8).padStart(width, '0'));
    header.set(octal(0o644, 7), 100);
    header.set(octal(0, 7), 108);
    header.set(octal(0, 7), 116);
    header.set(octal(file.bytes.length, 11), 124);
    header.set(octal(0, 11), 136);
    header.fill(32, 148, 156);
    header[156] = 48; // typeflag '0' for a regular file
    header.set(encoder.encode('ustar\0' + '00'), 257);
    const checksum = header.reduce((sum, b) => sum + b, 0);
    header.set(octal(checksum, 6), 148);
    header[154] = 0;
    raw.set(file.bytes, offset + blockSize);
  }
  return { blocks, raw };
}

// Read back our own fixed-layout sample. Never parse an uploaded archive.
export function sameContents(raw: Uint8Array, expected: FileRow[]) {
  let offset = 0;
  for (const file of expected) {
    const header = raw.subarray(offset, offset + blockSize);
    if (header.length !== blockSize || header[156] !== 48) return false;
    const path = decoder.decode(header.subarray(0, 100)).split('\0', 1)[0];
    const size = parseInt(decoder.decode(header.subarray(124, 135)), 8);
    if (path !== file.path || size !== file.bytes.length) return false;
    offset += blockSize;
    if (file.bytes.some((b, i) => b !== raw[offset + i])) return false;
    offset += Math.ceil(size / blockSize) * blockSize;
  }
  const tail = raw.subarray(offset);
  return tail.length >= 2 * blockSize && tail.every(b => b === 0);
}

export function preview(pattern: string, skipDrafts: boolean) {
  const tests = parse(pattern);
  if (typeof tests === 'string') return { ok: false as const, error: tests };
  const rows = files.map(file => {
    const reason = !matches(file.name, tests) ? 'other'
      : skipDrafts && file.name.startsWith('draft') ? 'draft' : 'include';
    return { ...file, reason } as const;
  });
  const selected = rows.filter(row => row.reason === 'include');
  const { blocks, raw } = makeArchive(selected);
  const count = selected.length;
  const size = selected.reduce((sum, row) => sum + row.bytes.length, 0);
  const verified = sameContents(raw, selected);
  return { ok: true as const, rows, count, size, raw, blocks, verified };
}
