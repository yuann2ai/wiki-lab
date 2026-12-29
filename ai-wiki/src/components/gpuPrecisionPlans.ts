import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const precise = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 3 }).format;
const jobs = (n: number) => fmt(n) + '개';
const mini = (n: number) => fmt(n) + '배치';
const ms = (n: number) => fmt(n) + ' ms';

function nearestEven(value: number, step: number) {
  const left = Math.floor(value / step);
  const twice = (value % step) * 2;
  const up = twice > step || (twice === step && left % 2 === 1);
  return (left + Number(up)) * step;
}

export const floatGap: Plan = {
  id: 'float-gap',
  title: '저장한 정숫값 계산기',
  fields: [
    { name: 'base', label: '기준 정수', min: 1024, max: 32768, step: 1024, initial: 4096 },
    { name: 'delta', label: '더할 정수', min: 0, max: 1023, step: 1, initial: 3 },
  ],
  hint: '기준값은 1,024의 배수입니다. 정확한 정수 합계를 두 형식에 한 번씩 저장합니다. 양쪽 거리가 같으면 마지막 비트가 0인 후보를 고릅니다.',
  choices: [
    { label: '2 더하기', set: { delta: 2 } },
    { label: '6 더하기', set: { delta: 6 } },
    { label: '작은 기준값', set: { base: 1024 } },
  ],
  labels: ['FP16에 저장', 'BF16에 저장'],
  note: '저장 전 합계를 구할 때는 오차가 없다고 가정합니다. 곱셈이나 중간 결과를 여러 번 저장할 때는 반올림 시점도 확인합니다.',
  calculate({ base, delta }) {
    const exact = base + delta;
    const exponent = Math.floor(Math.log2(exact));
    const step = 2 ** (exponent - 10);
    const half = nearestEven(exact, step);
    const bf = nearestEven(exact, step * 8);
    return {
      title: '저장 전 합계는 ' + fmt(exact) + '입니다',
      missed: false,
      values: [fmt(half), fmt(bf)],
      bars: [
        { label: 'FP16 절대 오차', value: fmt(Math.abs(half - exact)), amount: Math.abs(half - exact) },
        { label: 'BF16 절대 오차', value: fmt(Math.abs(bf - exact)), amount: Math.abs(bf - exact), highlight: true },
      ],
      detail: '이 구간에서 이웃한 두 수의 간격은 FP16에서 ' + fmt(step) + ', BF16에서 ' +
        fmt(step * 8) + '입니다. 막대는 정확한 합계와 저장값의 차이를 크기로만 표시합니다.',
    };
  },
};

export const warmupCount: Plan = {
  id: 'warmup-count',
  title: '학습률 준비 구간 계산기',
  fields: [
    { name: 'batches', label: '회차당 미니배치 수', min: 1, max: 100000, step: 1, initial: 1000 },
    { name: 'accum', label: '한 번에 모을 배치 수', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'updates', label: '준비 구간 갱신 수', min: 1, max: 100000, step: 1, initial: 250 },
  ],
  hint: '회차가 끝날 때 목표 개수만큼 모으지 못한 기울기도 한 번의 갱신에 씁니다. 미니배치를 셀 때와 실제 갱신을 셀 때를 비교합니다.',
  choices: [
    { label: '1,001배치', set: { batches: 1001 } },
    { label: '매번 갱신', set: { accum: 1 } },
    { label: '첫 갱신까지만', set: { updates: 1 } },
  ],
  labels: ['갱신마다 세면', '배치마다 세면'],
  note: '처리한 미니배치 수입니다. 모든 갱신이 성공하며 초기화 때의 호출은 제외합니다. 회차 끝에 남은 기울기를 다음 회차로 넘기면 계산도 달라집니다.',
  calculate({ batches, accum, updates }) {
    const perEpoch = Math.ceil(batches / accum);
    const complete = Math.floor(updates / perEpoch);
    const finalCount = (updates % perEpoch) * accum;
    const steps = complete * batches + finalCount;
    const difference = steps - updates;
    return {
      title: difference ? '배치마다 세면 ' + fmt(difference) + '배치 먼저 끝납니다' : '같은 시점에 준비가 끝납니다',
      missed: false,
      values: [mini(steps), mini(updates)],
      bars: [
        { label: '갱신 횟수 기준', value: mini(steps), amount: steps, highlight: true },
        { label: '배치 수 기준', value: mini(updates), amount: updates },
      ],
      detail: '회차마다 ' + fmt(perEpoch) + '회 갱신합니다. 갱신 횟수로 세면 ' +
        (complete ? fmt(complete) + '개 회차를 마치' + (finalCount ? '고 ' : '는 시점에') : '첫 회차에서 ') +
        (finalCount ? mini(finalCount) + (complete ? '를 더 처리했을 때' : '를 처리했을 때') : '') + ' 준비가 끝납니다.',
    };
  },
};

export const fractionalGpu: Plan = {
  id: 'fractional-gpu',
  title: 'GPU 작업 배치 계산기',
  fields: [
    { name: 'cards', label: 'GPU 수 (장)', min: 1, max: 4096, step: 1, initial: 4 },
    { name: 'percent', label: '작업당 신청량 (%)', min: 1, max: 100, step: 1, initial: 50 },
    { name: 'memory', label: '장당 여유 (GiB)', min: 0, max: 256, step: 1, initial: 24 },
    { name: 'peak', label: '작업당 최대 (GiB)', min: 1, max: 256, step: 1, initial: 14 },
  ],
  hint: '같은 종류의 작업을 비어 있는 GPU에 배치합니다. 작업 하나는 한 장에서 실행하고 작업별 메모리 사용량은 동시에 최대치에 이른다고 가정합니다.',
  choices: [
    { label: '12 GiB씩', set: { peak: 12 } },
    { label: '60%씩 신청', set: { percent: 60, peak: 12 } },
    { label: '한 장씩', set: { percent: 100 } },
  ],
  labels: ['신청량만 고려', '메모리도 고려'],
  note: '한 장의 메모리에 들어갈 작업 수까지 반영한 추정치입니다. 다른 자원은 충분하다고 봅니다. Ray의 신청량만으로 메모리 사용량이 제한되지는 않습니다.',
  calculate({ cards, percent, memory, peak }) {
    const slots = Math.floor(100 / percent);
    const fit = Math.floor(memory / peak);
    const logical = slots * cards;
    const safe = Math.min(slots, fit) * cards;
    return {
      title: !safe ? '작업 하나도 메모리에 들어가지 않습니다' :
        logical > safe ? '메모리를 고려하면 ' + jobs(logical - safe) + ' 줄어듭니다' : '두 기준의 작업 수가 같습니다',
      missed: safe < logical,
      values: [jobs(logical), jobs(safe)],
      bars: [
        { label: '신청량 기준', value: jobs(logical), amount: logical },
        { label: '두 조건 적용', value: jobs(safe), amount: safe, highlight: true },
      ],
      detail: '한 장에 신청량으로는 ' + jobs(slots) + ', 메모리만 보면 ' + jobs(fit) +
        '까지 들어갑니다. 더 작은 값을 골라 ' + fmt(cards) + '장을 곱합니다.',
    };
  },
};

export const rangeMerge: Plan = {
  id: 'range-merge',
  title: '두 읽기 구간 시간 계산기',
  fields: [
    { name: 'size', label: '구간 하나 (MiB)', min: 1, max: 1024, step: 1, initial: 4 },
    { name: 'gap', label: '사이 간격 (MiB)', min: 0, max: 2048, step: 1, initial: 1 },
    { name: 'latency', label: '요청 지연 (밀리초)', min: 0, max: 5000, step: 1, initial: 40 },
    { name: 'rate', label: '속도 (MiB/초)', min: 1, max: 10000, step: 1, initial: 100 },
  ],
  hint: '같은 파일 안에서 길이가 같은 두 구간을 순서대로 가져옵니다. 한 번에 읽을 때만 사이에 낀 데이터까지 받습니다.',
  choices: [
    { label: '4 MiB 간격', set: { gap: 4 } },
    { label: '8 MiB 간격', set: { gap: 8 } },
    { label: '맞붙은 구간', set: { gap: 0 } },
  ],
  labels: ['두 번 읽기', '한 번에 읽기'],
  note: '요청 지연과 전송 시간을 더한 모형입니다. 병렬 전송, 재시도, 캐시와 요금은 제외합니다. 두 시간의 차이는 반올림하기 전에 비교합니다.',
  calculate({ size, gap, latency, rate }) {
    const twice = 2 * (latency * rate + size * 1000);
    const once = latency * rate + (size * 2 + gap) * 1000;
    const border = latency * rate / 1000;
    return {
      title: twice === once ? '두 방식의 시간이 같습니다' :
        twice > once ? '합쳐 읽을 때 더 빠릅니다' : '따로 읽을 때 더 빠릅니다',
      missed: false,
      values: [ms(twice / rate), ms(once / rate)],
      bars: [
        { label: '각각 요청', value: ms(twice / rate), amount: twice / rate },
        { label: '한 번 요청', value: ms(once / rate), amount: once / rate, highlight: true },
      ],
      detail: '따로 읽으면 ' + fmt(size * 2) + ' MiB, 합치면 ' + fmt(size * 2 + gap) +
        ' MiB를 받습니다. 간격이 ' + precise(border) + ' MiB일 때 전송에 추가로 드는 시간과 아끼는 지연이 같습니다.',
    };
  },
};
