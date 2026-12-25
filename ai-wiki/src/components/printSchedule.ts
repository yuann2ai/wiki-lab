export const jobIds = ['cover', 'edit', 'scan', 'layout', 'proof', 'bind'] as const;
export type JobId = (typeof jobIds)[number];
export const labels: Record<JobId, string> = {
  cover: '표지', edit: '편집', scan: '스캔', layout: '배치', proof: '교정', bind: '제본',
};
export const policies = ['batch', 'ready'] as const;
type Policy = (typeof policies)[number];
type Job = { id: JobId; lane: number; start: number; end: number };

const prerequisites: Record<JobId, JobId[]> = {
  cover: [], edit: [], scan: [], layout: ['edit', 'scan'], proof: ['layout'], bind: ['cover', 'proof'],
};

function simulate(policy: Policy, lanes: number, duration: Record<JobId, number>) {
  // 이 작업표에서는 표지를 기다리는 조건 하나가 두 규칙의 차이를 만든다.
  const deps = policy === 'batch' ? { ...prerequisites, layout: prerequisites.layout.concat('cover') } : prerequisites;
  const pending = new Set([...jobIds].sort());
  const rows: Job[] = [];
  let now = 0;

  while (pending.size) {
    // 같은 시각에 끝나는 작업은 전부 반영한 다음 가장 작은 빈 번호부터 배정한다.
    const finished = new Set(rows.filter(job => job.end <= now).map(job => job.id));
    const running = rows.filter(job => job.end > now);
    const available = [...pending].filter(id => deps[id].every(p => finished.has(p)));
    for (let lane = 1; lane <= lanes && available.length; lane++) {
      if (running.some(job => job.lane === lane)) continue;
      const id = available.shift()!;
      pending.delete(id);
      rows.push({ id, lane, start: now, end: now + duration[id] });
    }
    now = Math.min(...rows.filter(job => job.end > now).map(job => job.end));
  }

  const jobs = Object.fromEntries(rows.map(job => [job.id, job])) as Record<JobId, Job>;
  const finish = Math.max(...rows.map(job => job.end));
  return { jobs, finish };
}

export function compareSchedules(lanes: number, cover: number) {
  if (![1, 2, 3].includes(lanes) || !Number.isInteger(cover) || cover < 1 || cover > 16) {
    throw new RangeError('작업대는 1대에서 3대, 표지는 1분에서 16분으로 설정하세요.');
  }
  const minutes = { cover, edit: 4, scan: 3, layout: 5, proof: 2, bind: 1 };
  const batch = simulate('batch', lanes, minutes);
  const ready = simulate('ready', lanes, minutes);
  const difference = batch.finish - ready.finish;
  const { layout, proof } = ready.jobs;
  const wait = ready.jobs.cover.end - proof.end;
  let reason: string;
  if (lanes === 1) {
    reason = '작업대가 한 대라 여섯 일을 차례로 처리합니다. 두 일정이 같습니다.';
  } else if (!difference) {
    reason = `편집과 스캔을 모두 마치는 ${layout.start}분에는 표지도 준비돼 두 일정에서 지면 배치를 함께 시작합니다.`;
  } else {
    reason = `지면 배치 시작을 ${batch.jobs.layout.start}분에서 ${layout.start}분으로 앞당겨 교정까지 ${proof.end}분에 마칩니다. `;
    reason += wait > 0
      ? `제본은 표지가 끝날 때까지 ${wait}분 더 기다립니다.`
      : `표지도 준비돼 ${proof.end}분에 바로 제본합니다.`;
  }

  const end = Math.max(batch.finish, ready.finish);
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(end * i / 4));
  return { lanes, cover, batch, ready, end, ticks, difference, reason };
}

export function interval(job: Job) {
  return `${job.lane}번 · ${job.start}–${job.end}분`;
}

export function position(job: Job) {
  // 첫 번째 열은 작업대 번호, 이후 한 열이 1분이다.
  return `grid-row:${job.lane};grid-column:${job.start + 2} / ${job.end + 2}`;
}
