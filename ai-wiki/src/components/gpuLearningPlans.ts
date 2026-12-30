import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const cutmixArea: Plan = {
  id: 'cutmix-area',
  title: '붙여 넣은 면적 계산기',
  fields: [
    { name: 'width', label: '사진 너비', min: 1, max: 8192, step: 1, initial: 200 },
    { name: 'height', label: '사진 높이', min: 1, max: 8192, step: 1, initial: 100 },
    { name: 'left', label: '시작 가로 좌표', min: 0, max: 8192, step: 1, initial: 150 },
    { name: 'top', label: '시작 세로 좌표', min: 0, max: 8192, step: 1, initial: 20 },
    { name: 'spanX', label: '붙일 너비', min: 1, max: 8192, step: 1, initial: 80 },
    { name: 'spanY', label: '붙일 높이', min: 1, max: 8192, step: 1, initial: 60 },
  ],
  hint: '왼쪽 위 픽셀을 가로 0, 세로 0으로 셉니다. 시작점에서 오른쪽 아래로 뻗은 사각형 중 사진 안에 들어오는 칸만 씁니다.',
  choices: [
    { label: '왼쪽 위로 이동', set: { left: 0, top: 0 } },
    { label: '오른쪽 아래 예시', set: { width: 200, height: 100, left: 150, top: 70, spanX: 80, spanY: 60 } },
    { label: '경계에서 시작', set: { left: 'width' } },
  ],
  labels: ['원본 정답 비율', '새 정답 비율'],
  note: '두 사진의 종류가 다르고 한 칸의 넓이가 같다고 가정합니다. 사각형을 뽑는 방법과 관계없이 잘라 낸 뒤의 면적으로 셉니다.',
  calculate({ width, height, left, top, spanX, spanY }) {
    const x = Math.max(0, Math.min(width - left, spanX));
    const y = Math.max(0, Math.min(height - top, spanY));
    const patch = x * y;
    const area = width * height;
    const slots = (n: number) => fmt(n) + '칸';
    return {
      title: patch ? '새 사진이 ' + slots(patch) + '을 채웁니다' : '사진 안에 붙는 부분이 없습니다',
      missed: !patch,
      values: [fraction(area - patch, area), fraction(patch, area)],
      bars: [
        { label: '원본', value: slots(area - patch), amount: area - patch },
        { label: '붙인 부분', value: slots(patch), amount: patch, highlight: true },
      ],
      detail: patch ? '붙이려던 ' + slots(spanX * spanY) + ' 중 가로 ' + slots(x) + ', 세로 ' +
        slots(y) + '이 남습니다. 전체 ' + slots(area) + '에서 이 부분을 뺀 만큼 원본의 정답이 남습니다.' :
        '시작점이 사진 경계에 있거나 사진 밖에 있습니다. 가로와 세로 좌표를 줄여 보세요.',
    };
  },
};

export const classWeight: Plan = {
  id: 'class-weight',
  title: '종류별 평균 손실 계산기',
  fields: [
    { name: 'countA', label: 'A 표본 수', min: 0, max: 10000, step: 1, initial: 6 },
    { name: 'countB', label: 'B 표본 수', min: 0, max: 10000, step: 1, initial: 2 },
    { name: 'weightA', label: 'A 가중치', min: 0, max: 100, step: 1, initial: 1 },
    { name: 'weightB', label: 'B 가중치', min: 0, max: 100, step: 1, initial: 3 },
  ],
  hint: '가중 전 손실은 A 한 건에 0.5, B 한 건에 2라고 가정합니다. 종류 번호로 정답을 주고 제외한 표본과 정답 완화가 없는 경우입니다. 이 예에서는 정수 가중치를 씁니다.',
  choices: [
    { label: '같은 가중치', set: { weightA: 1, weightB: 1 } },
    { label: '기본 가중치의 두 배', set: { weightA: 2, weightB: 6 } },
    { label: 'A 가중치 0', set: { weightA: 0, weightB: 1 } },
  ],
  labels: ['가중치 합', '평균 손실'],
  note: '막대는 각 종류가 분자에 더한 손실입니다. 정답을 확률로 입력하는 경우에는 평균을 내는 기준을 다시 확인하세요.',
  calculate({ countA, countB, weightA, weightB }) {
    const a = countA * weightA;
    const b = countB * weightB;
    const lossA = a / 2;
    const lossB = b * 2;
    const total = a + b;
    const average = total ? (lossA + lossB) / total : 0;
    const shown = average.toLocaleString('ko-KR', { maximumFractionDigits: 3 });
    return {
      title: total ? '평균 손실은 ' + shown + '입니다' : '평균의 분모가 0입니다',
      missed: !total,
      values: [fmt(total), total ? shown : '산출 보류'],
      bars: [
        { label: 'A 손실 합', value: fmt(lossA), amount: lossA },
        { label: 'B 손실 합', value: fmt(lossB), amount: lossB, highlight: true },
      ],
      detail: total ? '표본 ' + fmt(countA + countB) + '개의 가중 손실 합(' + fmt(lossA + lossB) +
        ')을 표본별 가중치 합(' + fmt(total) + ')으로 나눕니다. 평균은 소수 셋째 자리까지 표시합니다.' :
        '표본이 있는 종류에 양수 가중치를 주세요. 가중치 합이 0이면 평균을 구할 수 없습니다.',
    };
  },
};

export const taskWaves: Plan = {
  id: 'task-waves',
  title: '파티션 실행 시간 계산기',
  fields: [
    { name: 'parts', label: '파티션 수', min: 1, max: 100000, step: 1, initial: 65 },
    { name: 'slots', label: '실행 자리 수', min: 1, max: 10000, step: 1, initial: 16 },
    { name: 'seconds', label: '작업당 시간(초)', min: 1, max: 3600, step: 1, initial: 12 },
  ],
  hint: '한 단계에서 파티션마다 작업 하나가 실행 자리 하나를 씁니다. 작업 시간은 모두 같고 자리가 비면 다음 작업이 바로 시작합니다.',
  choices: [
    { label: '파티션 64개', set: { parts: 64 } },
    { label: '실행 자리 17개', set: { slots: 17 } },
    { label: '한 차례에 완료', set: { parts: 16, slots: 16 } },
  ],
  labels: ['총 실행 시간', '마지막 빈자리'],
  note: '마지막 차례의 자리 수를 비교합니다. 실제로는 파티션 크기와 실행 시간이 달라지고 재시도와 준비 시간도 생길 수 있습니다.',
  calculate({ parts, slots, seconds }) {
    const waves = Math.ceil(parts / slots);
    const last = parts - slots * (waves - 1);
    const free = slots - last;
    const duration = waves * seconds;
    const seats = (x: number) => fmt(x) + '개';
    return {
      title: '모든 작업이 ' + fmt(waves) + '차례에 끝납니다',
      missed: false,
      values: [fmt(duration) + '초', seats(free)],
      bars: [
        { label: '사용한 자리', value: seats(last), amount: last, highlight: true },
        { label: '빈자리', value: seats(free), amount: free },
      ],
      detail: '마지막 차례는 ' + fmt(duration - seconds) + '초에 시작합니다. 실행 자리 ' +
        seats(slots) + ' 중 ' + seats(last) + '를 사용하고 ' + fmt(seconds) + '초 뒤 끝납니다.',
    };
  },
};

export const pendingClock: Plan = {
  id: 'pending-clock',
  title: '경보 확정 시각 계산기',
  fields: [
    { name: 'since', label: '조건 변화 시점(초)', min: 0, max: 3600, step: 1, initial: 7 },
    { name: 'period', label: '평가 간격(초)', min: 1, max: 600, step: 1, initial: 30 },
    { name: 'hold', label: '유지 조건(초)', min: 0, max: 7200, step: 1, initial: 125 },
  ],
  hint: '0초부터 일정한 간격으로 평가합니다. 상태 변화가 평가와 동시에 일어나도 바로 보이고 같은 이름표의 조건이 계속 참이라고 가정합니다.',
  choices: [
    { label: '2분 유지', set: { hold: 120 } },
    { label: '2분 1초 유지', set: { hold: 121 } },
    { label: '첫 확인에 확정', set: { hold: 0 } },
  ],
  labels: ['첫 확인 시각', '변화부터 걸린 시간'],
  note: '두 막대는 경보가 확정되기까지 걸린 시간을 나눠 보여 줍니다. 수집 지연과 알림을 보내고 받는 시간은 뺐습니다.',
  calculate({ since, period, hold }) {
    const first = Math.ceil(since / period) * period;
    const wait = Math.ceil(hold / period) * period;
    const fire = first + wait;
    const at = (n: number) => fmt(n) + '초';
    return {
      title: '경보 확정 시각은 ' + at(fire) + '입니다',
      missed: false,
      values: [at(first), at(fire - since)],
      bars: [
        { label: '첫 확인까지', value: at(first - since), amount: first - since },
        { label: '확인 후 대기', value: at(wait), amount: wait, highlight: true },
      ],
      detail: hold ? '유지 조건은 ' + at(first + hold) + '에 채워집니다. ' + (wait === hold ?
        '그때 평가가 있어 바로 확정됩니다.' : '다음 평가까지 ' + at(wait - hold) + '를 더 기다립니다.') :
        '유지 조건이 0초여서 처음 확인한 평가에서 바로 경보를 확정합니다.',
    };
  },
};
