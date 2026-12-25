// 추첨 확인 실습: 본문의 draw_proof.py와 같은 계산을 한다.
export const names = ['가온', '나래', '다온', '라온', '마루', '바다'];
export const secret = 'winter-draw-1226';
export const published = {
  notice: 'd811ba117c879ffe',
  winners: ['나래', '마루'],
};

export const samples = [
  { label: '그대로 확인', secret, names },
  { label: '비밀값 바꾸기', secret: 'winter-draw-1227', names },
  { label: '명단 순서 뒤집기', secret, names: [...names].reverse() },
  { label: '당첨자 빼기', secret, names: names.filter(name => name !== '나래') },
];

export async function digest(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

/** 쉼표나 줄바꿈으로 나눈 명단. 앞뒤 빈칸과 빈 항목은 뺀다. */
export const parseNames = (text: string) => text.split(/[,\n]/).map(name => name.trim()).filter(Boolean);

export function findProblem(key: string, people: string[]): string {
  if (!key) return '비밀값을 한 글자 이상 적습니다.';
  if (people.length < published.winners.length) return '이름을 두 개 이상 적습니다.';
  if (people.length > 20) return '이름은 20개까지 적습니다.';
  if (new Set(people).size !== people.length) return '같은 이름이 두 번 있습니다.';
  return '';
}

export async function rank(key: string, people: string[]) {
  const rows = await Promise.all(people.map(async name => ({ name, hash: await digest(`${key}\n${name}`) })));
  return rows.sort((a, b) => (a.hash < b.hash ? -1 : a.hash > b.hash ? 1 : 0));
}

export async function verify(key: string, people: string[]) {
  const [notice, rows] = await Promise.all([digest(key), rank(key, people)]);
  const sameNotice = notice.startsWith(published.notice);
  const sameWinners = published.winners.every((name, i) => rows[i].name === name);
  const reason =
    sameNotice && sameWinners ? '공개한 해시와 당첨자가 모두 맞습니다.'
    : sameNotice ? '비밀값은 맞지만 이 명단으로 뽑으면 당첨자가 다릅니다.'
    : sameWinners ? '당첨자는 같지만 비밀값의 해시가 공개한 값과 다릅니다.'
    : '비밀값의 해시와 당첨자가 모두 다릅니다.';
  return { notice, rows, ok: sameNotice && sameWinners, reason };
}
