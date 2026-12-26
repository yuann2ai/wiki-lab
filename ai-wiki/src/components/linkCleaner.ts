// 링크 정리 실습: 본문의 clean_link.py와 같은 계산을 한다.
export const samples = [
  { label: '광고 링크', url: 'https://shop.example/item?id=7&utm_campaign=sale&color=' },
  { label: '대문자와 포트', url: 'HTTPS://Shop.Example:443?utm_source=mail' },
  { label: '한글 검색', url: 'https://shop.example/find?q=감 귤&gclid=x1#top' },
  { label: '다른 사이트', url: 'https://shop.example@other.example/' },
];

const defaultPort: Record<string, number> = { http: 80, https: 443 };
const tracking = new Set(['fbclid', 'gclid']);
const isTracking = (name: string) => name.toLowerCase().startsWith('utm_') || tracking.has(name.toLowerCase());

/** 파이썬 unquote_plus와 같다. 잘못된 바이트는 �로 바꾼다. */
function decode(text: string) {
  return text.replaceAll('+', ' ').replace(/[\x00-\x7f]+/g, run => {
    if (!run.includes('%')) return run;
    const bytes: number[] = [];
    for (let i = 0; i < run.length; i++) {
      const hex = /^%[0-9a-f]{2}/i.test(run.slice(i, i + 3));
      bytes.push(hex ? parseInt(run.slice(i + 1, i + 3), 16) : run.charCodeAt(i));
      if (hex) i += 2;
    }
    return new TextDecoder('utf-8', { ignoreBOM: true }).decode(new Uint8Array(bytes));
  });
}

/** 파이썬 quote_plus와 같다. */
function encode(text: string) {
  return [...new TextEncoder().encode(text)].map(byte => {
    const char = String.fromCharCode(byte);
    if (/[A-Za-z0-9_.~-]/.test(char)) return char;
    return char === ' ' ? '+' : `%${byte.toString(16).toUpperCase().padStart(2, '0')}`;
  }).join('');
}

export type Row = { name: string; value: string; note: string; removed: boolean };
export type Result = { rows: Row[]; clean: string; error: string };

export function cleanLink(text: string): Result {
  const fail = (error: string): Result => ({ rows: [], clean: '', error });
  const url = text.trim().replace(/[\t\r\n]/g, '');
  const found = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/i.exec(url);
  const scheme = found?.[1].toLowerCase() ?? '';
  if (!found || !(scheme in defaultPort) || !found[2]) return fail('http나 https로 시작하는 주소가 아닙니다.');
  const [, , netloc, path, query = '', fragment = ''] = found;
  if (netloc.includes('@')) return fail(`@ 앞은 아이디 자리입니다. 실제로 접속하는 곳은 ${netloc.slice(netloc.lastIndexOf('@') + 1) || '없음'}입니다.`);
  const site = /^([a-z0-9.-]+)(?::([0-9]*))?$/i.exec(netloc);
  const port = site?.[2] ? Number(site[2]) : null;
  if (!site || (port !== null && port > 65535)) return fail('이 화면은 영문 도메인과 0부터 65535까지의 포트만 읽습니다.');

  const host = site[1].toLowerCase();
  const keepPort = port !== null && port !== defaultPort[scheme];
  const pairs = query.split('&').filter(Boolean).map(part => {
    const at = part.indexOf('=');
    return at < 0 ? [decode(part), ''] : [decode(part.slice(0, at)), decode(part.slice(at + 1))];
  });
  const row = (name: string, value: string, note = '', removed = false): Row => ({ name, value, note, removed });
  const rows = [
    row('프로토콜', found[1], found[1] === scheme ? '' : '소문자로'),
    row('호스트', site[1], site[1] === host ? '' : '소문자로'),
    ...(port === null ? [] : [row('포트', String(port), keepPort ? '' : '기본값이라 지움', !keepPort)]),
    row('경로', path || '(없음)', path ? '' : '/로 채움'),
    ...pairs.map(([name, value]) => row('조건', `${name} = ${value || '(빈 값)'}`, isTracking(name) ? '추적값이라 지움' : '', isTracking(name))),
    ...(fragment ? [row('# 뒤', fragment, '서버로 가지 않아 지움', true)] : []),
  ];
  const kept = pairs.filter(([name]) => !isTracking(name)).map(pair => pair.map(encode).join('=')).join('&');
  const clean = `${scheme}://${host}${keepPort ? `:${port}` : ''}${path || '/'}${kept ? `?${kept}` : ''}`;
  return { rows, clean, error: '' };
}
