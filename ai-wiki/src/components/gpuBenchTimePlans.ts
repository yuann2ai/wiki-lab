import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const meanDraw: Plan = {
  id: 'mean-draw',
  title: '세 기록을 다시 뽑은 평균 계산기',
  fields: [
    { name: 'a', label: '기록 1(ms)', min: 1, max: 10000, step: 1, initial: 6 },
    { name: 'b', label: '기록 2(ms)', min: 1, max: 10000, step: 1, initial: 9 },
    { name: 'c', label: '기록 3(ms)', min: 1, max: 10000, step: 1, initial: 15 },
    { name: 'i', label: '첫 번호', min: 1, max: 3, step: 1, initial: 1 },
    { name: 'j', label: '둘째 번호', min: 1, max: 3, step: 1, initial: 1 },
    { name: 'k', label: '셋째 번호', min: 1, max: 3, step: 1, initial: 3 },
  ],
  hint: '처음 세 칸에는 시간을, 나머지 세 칸에는 뽑을 기록의 번호를 넣으세요. 같은 번호를 여러 번 쓸 수 있습니다.',
  choices: [
    { label: '한 번씩', set: { a: 6, b: 9, c: 15, i: 1, j: 2, k: 3 } },
    { label: '긴 시간 두 번', set: { a: 6, b: 9, c: 15, i: 1, j: 3, k: 3 } },
    { label: '첫 기록만', set: { a: 6, b: 9, c: 15, i: 1, j: 1, k: 1 } },
  ],
  labels: ['원래 평균', '뽑은 평균'],
  note: '다시 뽑은 목록 한 개를 보는 연습입니다. 평균이 얼마나 흔들리는지 보려면 같은 규칙으로 목록을 여러 번 뽑아야 합니다.',
  calculate({ a, b, c, i, j, k }) {
    const times = [a, b, c];
    const picked = [times[i - 1], times[j - 1], times[k - 1]];
    const first = (a + b + c) / 3;
    const second = picked.reduce((sum, v) => sum + v, 0) / 3;
    const left = fmt(first) + 'ms';
    const right = fmt(second) + 'ms';
    return {
      title: first === second ? '두 평균이 같습니다' : second > first ? '다시 뽑은 평균이 더 큽니다' : '다시 뽑은 평균이 더 작습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '원래', value: left, amount: first },
        { label: '재추출', value: right, amount: second, highlight: true },
      ],
      detail: '선택한 시간은 ' + picked.map(v => fmt(v) + 'ms').join(', ') + '입니다. 세 시간을 더해 3으로 나누면 평균은 ' + right + '입니다.',
    };
  },
};

export const pipeFill: Plan = {
  id: 'pipe-fill',
  title: '작은 묶음과 빈 시간 칸 계산기',
  fields: [
    { name: 'stages', label: '단계 수', min: 1, max: 256, step: 1, initial: 4 },
    { name: 'batches', label: '작은 묶음 수', min: 1, max: 10000, step: 1, initial: 8 },
  ],
  hint: '각 단계에 GPU 한 장을 배정합니다. 한 단계가 한 묶음을 처리할 때마다 한 칸이 지나갑니다.',
  choices: [
    { label: '묶음 두 배', set: { stages: 4, batches: 16 } },
    { label: '두 단계', set: { stages: 2, batches: 8 } },
    { label: '한 묶음', set: { stages: 4, batches: 1 } },
  ],
  labels: ['전체 경과 시간', '한 장의 빈 시간'],
  note: '순전파 단계마다 같은 시간이 걸린다고 가정합니다. 통신과 역전파 등 실제 훈련에 더 필요한 시간은 제외합니다.',
  calculate({ stages, batches }) {
    const first = stages + batches - 1;
    const second = first - batches;
    const left = fmt(first) + '칸';
    const right = fmt(second) + '칸';
    return {
      title: '한 장에서 비는 시간의 비율은 ' + fmt(100 * second / first) + '%입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '전체', value: left, amount: first },
        { label: '빈 시간', value: right, amount: second, highlight: true },
      ],
      detail: 'GPU ' + fmt(stages) + '장의 시간 칸을 모두 더하면 ' + fmt(first * stages) + '칸입니다. 이 중 ' + fmt(second * stages) + '칸이 비고 ' + fmt(batches * stages) + '칸을 씁니다.',
    };
  },
};

export const windowCopies: Plan = {
  id: 'window-copies',
  title: '한 결과가 들어가는 구간 수 계산기',
  fields: [
    { name: 'size', label: '길이(분)', min: 1, max: 1440, step: 1, initial: 10 },
    { name: 'step', label: '시작 간격(분)', min: 1, max: 1440, step: 1, initial: 3 },
    { name: 'time', label: '발생 시각(분)', min: 0, max: 1000000, step: 1, initial: 12 },
  ],
  hint: '첫 구간은 0분에 시작합니다. 새 구간은 앞 구간이 끝나거나 그 전에 시작합니다. 구간의 끝에 발생한 기록은 그 구간에서 뺍니다.',
  choices: [
    { label: '한 분 뒤', set: { size: 10, step: 3, time: 13 } },
    { label: '처음 시각', set: { size: 10, step: 3, time: 0 } },
    { label: '겹치지 않게', set: { size: 10, step: 10, time: 12 } },
  ],
  labels: ['가장 이른 시작', '포함 구간 수'],
  note: '막대의 두 시각은 이 기록이 들어가는 구간들의 시작 시각입니다. 같은 기록이 여러 합계에 들어가므로 이 합계를 모두 더하면 중복될 수 있습니다.',
  calculate({ size, step, time }) {
    const invalid = step > size;
    const lo = Math.max(0, Math.floor((time - size) / step) + 1);
    const hi = Math.floor(time / step);
    const first = lo * step;
    const second = hi - lo + 1;
    const last = hi * step;
    const left = invalid ? '입력 확인' : fmt(first) + '분';
    const right = invalid ? '입력 확인' : fmt(second) + '개';
    return {
      title: invalid ? '시작 간격을 확인하세요' : '기록이 들어가는 구간은 ' + right + '입니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '첫 시작', value: left, amount: invalid ? 0 : first },
        { label: '마지막 시작', value: invalid ? right : fmt(last) + '분', amount: invalid ? 0 : last, highlight: true },
      ],
      detail: invalid ? '시작 간격은 구간 길이 이하로 넣으세요.' : '해당 구간 중 첫 구간은 ' + left + '에 시작해 ' + fmt(first + size) + '분 직전까지입니다. 가장 늦은 시작은 ' + fmt(last) + '분입니다.',
    };
  },
};

export const powerArea: Plan = {
  id: 'power-area',
  title: '두 전력 표본 사이의 에너지 계산기',
  fields: [
    { name: 'start', label: '처음 전력(W)', min: 0, max: 10000, step: 1, initial: 200 },
    { name: 'end', label: '끝 전력(W)', min: 0, max: 10000, step: 1, initial: 300 },
    { name: 'seconds', label: '시간 간격(초)', min: 1, max: 3600, step: 1, initial: 4 },
  ],
  hint: '두 번 읽은 순간 전력 사이를 처음 값으로 채우거나 직선으로 잇습니다. W는 와트, J는 줄입니다.',
  choices: [
    { label: '순서 뒤집기', set: { start: 300, end: 200, seconds: 4 } },
    { label: '같은 전력', set: { start: 200, end: 200, seconds: 4 } },
    { label: '두 배 간격', set: { start: 200, end: 300, seconds: 8 } },
  ],
  labels: ['처음 값을 유지', '직선으로 연결'],
  note: '두 점 사이의 실제 변화를 모를 때 가정에 따른 차이를 살펴보는 계산입니다. 두 결과가 실제 에너지의 상한과 하한이라는 보장은 없습니다.',
  calculate({ start, end, seconds }) {
    const first = start * seconds;
    const second = (start + end) * seconds / 2;
    const left = fmt(first) + ' J';
    const right = fmt(second) + ' J';
    return {
      title: first === second ? '두 추정값이 같습니다' : '두 추정값의 차이는 ' + fmt(Math.abs(first - second)) + ' J입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '처음 값', value: left, amount: first },
        { label: '직선', value: right, amount: second, highlight: true },
      ],
      detail: '처음 값을 유지하면 평균 전력은 ' + fmt(start) + ' W이고 직선으로 이으면 ' + fmt((start + end) / 2) + ' W입니다. 각각 ' + fmt(seconds) + '초를 곱해 에너지를 구합니다.',
    };
  },
};
