// 작업 시간표 실습: 본문의 pool_plan.py와 같은 계산을 한다.
export const samples = [
  { label: '본문 순서', durations: [4, 2, 3, 6, 1] },
  { label: '긴 작업 먼저', durations: [6, 4, 3, 2, 1] },
  { label: '모두 3초', durations: [3, 3, 3, 3, 3, 3] },
  { label: '하나만 길 때', durations: [1, 1, 1, 1, 12] },
];
export const maxWorkers = 8;

/** 1부터 60까지의 정수를 쉼표나 빈칸으로 나눠 12개까지 읽는다. 틀리면 null. */
export function parseDurations(text: string): number[] | null {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length || parts.length > 12) return null;
  if (!parts.every(part => /^[1-9][0-9]?$/.test(part) && Number(part) <= 60)) return null;
  return parts.map(Number);
}

export type Row = { worker: number; start: number; end: number };

/** 맡긴 순서대로, 가장 먼저 비는 작업자에게 준다. 같으면 번호가 작은 쪽이 맡는다. */
export function plan(durations: number[], workers: number): Row[] {
  const free = Array<number>(workers).fill(0);
  return durations.map(duration => {
    const index = free.indexOf(Math.min(...free));
    const start = free[index];
    free[index] = start + duration;
    return { worker: index + 1, start, end: free[index] };
  });
}

export const finish = (rows: Row[]) => Math.max(0, ...rows.map(row => row.end));

export function explain(durations: number[], workers: number) {
  const rows = plan(durations, workers);
  const end = finish(rows);
  const longest = Math.max(...durations);
  const total = durations.reduce((sum, value) => sum + value, 0);
  const floor = Math.max(longest, Math.ceil(total / workers));
  const reason =
    workers === 1 ? '한 명이 차례로 하므로 모든 시간을 더한 값입니다.'
    : end === longest ? `가장 긴 작업이 ${longest}초라 작업자를 늘려도 더 빨라지지 않습니다.`
    : end === floor ? `전체 ${total}초를 ${workers}명이 나눠 맡을 때 가장 빠른 시간입니다.`
    : `아무리 잘 나눠도 ${floor}초보다 빨라질 수는 없습니다. 맡기는 순서에 따라 끝나는 시각이 달라질 수 있습니다.`;
  return { rows, end, reason };
}
