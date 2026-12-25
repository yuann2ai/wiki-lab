// 접속 검사 실습: 본문의 access_rules.py, request_frame.py와 같은 계산을 한다.
export const rules = [
  { network: '10.20.0.0/16', use: '회사 전체', ports: [443] },
  { network: '10.20.8.0/24', use: '개발실', ports: [443, 8443] },
  { network: '10.20.8.64/26', use: '손님 자리', ports: [] as number[] },
  { network: '10.20.8.70/32', use: '안내 단말', ports: [443] },
] as const;

export const samples = [
  ['10.20.8.15', 8443],
  ['10.20.8.70', 443],
  ['10.20.8.71', 443],
  ['10.20.3.9', 8443],
  ['10.21.0.5', 443],
] as const;

/** 파이썬 IPv4Address처럼 빈칸과 0으로 시작하는 칸을 거절한다. */
export function parseAddress(text: string): number[] | null {
  const parts = text.split('.');
  if (parts.length !== 4) return null;
  if (!parts.every(part => /^(0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255)) return null;
  return parts.map(Number);
}

export function parsePort(text: string): number | null {
  return /^(0|[1-9][0-9]{0,4})$/.test(text) && Number(text) <= 65535 ? Number(text) : null;
}

const toInteger = (octets: number[]) => octets.reduce((sum, octet) => sum * 256 + octet, 0);

export function check(octets: number[], port: number) {
  const value = toInteger(octets);
  const matches = rules.map(({ network }) => {
    const [start, length] = network.split('/');
    const size = 2 ** (32 - Number(length));
    const first = toInteger(start.split('.').map(Number));
    return value >= first && value < first + size;
  });
  // 규칙 네 줄은 뒤로 갈수록 좁으므로 마지막으로 맞은 줄이 가장 긴 대역이다.
  const chosen = matches.lastIndexOf(true);
  const ports: readonly number[] = chosen < 0 ? [] : rules[chosen].ports;
  const ok = ports.includes(port);
  const reason =
    chosen < 0 ? '맞는 대역이 없습니다.'
    : ok ? `${rules[chosen].use} 규칙에 ${port}번 포트가 있습니다.`
    : ports.length ? `${rules[chosen].use} 규칙에 ${port}번 포트가 없습니다.`
    : `${rules[chosen].use} 규칙에는 열린 포트가 없습니다.`;
  return { matches, chosen, ok, reason, network: chosen < 0 ? '없음' : rules[chosen].network };
}

/** 버전 1, 요청 번호 1, 포트 두 바이트, 주소 네 바이트 */
export function frame(octets: number[], port: number): string[] {
  return [1, 1, Math.floor(port / 256), port % 256, ...octets].map(byte => byte.toString(16).padStart(2, '0'));
}

export const fields = [
  { name: '버전', bytes: [0] },
  { name: '번호', bytes: [1] },
  { name: '포트', bytes: [2, 3] },
  { name: '주소', bytes: [4, 5, 6, 7] },
];
