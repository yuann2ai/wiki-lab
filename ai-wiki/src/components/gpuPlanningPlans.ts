import type { Plan } from './gpuPlans';

const format = new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 6 }).format;
const fixed = (value: number) => new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(value);
// Round to two decimals, but never up to a limit the value has not reached.
const percent = (value: number, limit = 1) => {
  const rounded = Math.round(value * 10000) / 10000;
  return fixed((rounded >= limit && value < limit ? Math.floor(value * 10000) / 10000 : rounded) * 100) + '%';
};

export const quantize: Plan = {
  id: 'quantization-error',
  title: '양자화 오차 계산기',
  fields: [
    { name: 'low', label: '범위 최솟값', min: -1000, max: 0, step: 0.01, initial: -1 },
    { name: 'high', label: '범위 최댓값', min: 0.01, max: 1000, step: 0.01, initial: 3 },
    { name: 'bits', label: '정수 비트 수', min: 2, max: 16, step: 1, initial: 8 },
    { name: 'value', label: '바꿀 실수', min: -10000, max: 10000, step: 0.01, initial: 1.25 },
  ],
  hint: '비트 수만 줄여 눈금 간격과 오차를 비교해 보세요. 범위를 벗어난 값도 넣어 볼 수 있습니다.',
  choices: [
    { label: '4비트', set: { bits: 4 } },
    { label: '범위 밖의 값 5', set: { bits: 8, value: 5 } },
    { label: '범위를 30까지 넓히기', set: { high: 30, bits: 8, value: 1.25 } },
  ],
  labels: ['정수로 저장한 값', '원래 값과의 차이'],
  note: '부호 없는 정수와 영점 하나를 쓰는 비대칭 양자화입니다. 가장 가까운 정수로 반올림합니다. 실제 모델의 품질은 값 하나의 오차가 아니라 평가 데이터로 확인해야 합니다.',
  calculate({ low, high, bits, value }) {
    const top = 2 ** bits - 1;
    const scale = (high - low) / top;
    const zero = Math.round(-low / scale);
    const raw = Math.round(value / scale) + zero;
    const stored = Math.min(top, Math.max(0, raw));
    const restored = (stored - zero) * scale;
    const error = Math.abs(restored - value);
    const clipped = raw !== stored;
    return {
      title: clipped ? '표현 범위를 벗어나 끝값으로 잘립니다' : '가장 가까운 눈금으로 바뀝니다',
      missed: clipped,
      values: [format(stored), format(error)],
      bars: [
        { label: '눈금 간격', value: format(scale), amount: scale },
        { label: '값의 오차', value: format(error), amount: error, highlight: true },
      ],
      detail: '영점은 ' + format(zero) + '이고, 다시 실수로 바꾸면 ' + format(restored) + '입니다.',
    };
  },
};

export const queue: Plan = {
  id: 'queue-wait',
  title: 'GPU 작업 대기 시간 계산기',
  fields: [
    { name: 'slots', label: 'GPU 슬롯 수', min: 1, max: 500, step: 1, initial: 4 },
    { name: 'arrivals', label: '시간당 들어오는 작업', min: 0.1, max: 10000, step: 0.1, initial: 6 },
    { name: 'minutes', label: '평균 실행 시간 (분)', min: 1, max: 10000, step: 1, initial: 30 },
  ],
  hint: '작업 수를 조금씩 늘려 사용률과 평균 대기가 함께 어떻게 변하는지 비교해 보세요.',
  choices: [
    { label: '시간당 7.2건', set: { arrivals: 7.2 } },
    { label: '시간당 7.6건', set: { arrivals: 7.6 } },
    { label: '슬롯과 작업 모두 2배', set: { slots: 8, arrivals: 12, minutes: 30 } },
  ],
  labels: ['평균 사용률', '평균 대기 시간'],
  note: '작업이 무작위로 도착하고 실행 시간이 지수 분포를 따르며, 먼저 온 순서로 빈 슬롯에 들어간다고 가정합니다. 작업마다 슬롯 하나를 씁니다. 평균 대기에는 바로 시작한 작업의 0분도 들어갑니다.',
  calculate({ slots, arrivals, minutes }) {
    // Tenths of a job times whole minutes, so an exactly full system is detected without rounding error.
    const load = Math.round(arrivals * 10) * minutes;
    const room = slots * 600;
    const offered = load / 600;
    const usage = load / room;
    if (load >= room) {
      return {
        title: load === room ? '여유가 없어 대기열이 계속 길어집니다' : '들어오는 작업이 처리 능력보다 많습니다',
        missed: true,
        values: [fixed(usage * 100) + '%', '정할 수 없음'],
        bars: [
          { label: '평균적으로 필요한 슬롯', value: fixed(offered) + '개', amount: offered, highlight: true },
          { label: '보유한 슬롯', value: format(slots) + '개', amount: slots },
        ],
        detail: '평균 대기 시간이 한 값에 머물려면 슬롯이 ' + format(Math.floor(offered) + 1) + '개 이상 필요합니다.',
      };
    }
    // Erlang B recursion, then conversion to the Erlang C waiting probability.
    let blocked = 1;
    for (let n = 1; n <= slots; n++) blocked = offered * blocked / (n + offered * blocked);
    const waits = blocked / (1 - usage * (1 - blocked));
    const mean = waits * minutes / (slots - offered);
    return {
      title: '평균 대기 시간이 한 값에 가까워집니다',
      missed: false,
      values: [percent(usage), fixed(mean) + '분'],
      bars: [
        { label: '평균 실행', value: format(minutes) + '분', amount: minutes },
        { label: '평균 대기', value: fixed(mean) + '분', amount: mean, highlight: true },
      ],
      detail: '도착한 작업이 기다릴 확률은 ' + percent(waits) + '입니다. 평균 ' + fixed(offered) + '개 슬롯이 실행 중입니다.',
    };
  },
};

export const spares: Plan = {
  id: 'spare-parts',
  title: '예비품 수량 계산기',
  fields: [
    { name: 'units', label: '운영 중인 GPU 수', min: 1, max: 100000, step: 1, initial: 1000 },
    { name: 'rate', label: '연간 고장률 (%)', min: 0.1, max: 50, step: 0.1, initial: 4 },
    { name: 'days', label: '보충 기간 (일)', min: 1, max: 365, step: 1, initial: 30 },
    { name: 'goal', label: '감당할 확률 목표 (%)', min: 50, max: 99.9, step: 0.1, initial: 95 },
  ],
  hint: '보충 기간은 고장 난 날부터 새 예비품이 창고에 들어올 때까지입니다. 기간만 늘려 필요한 수량을 비교해 보세요.',
  choices: [
    { label: '보충 90일', set: { days: 90 } },
    { label: '목표 99%', set: { goal: 99 } },
    { label: 'GPU 100장', set: { units: 100 } },
  ],
  labels: ['필요한 예비품', '예비품으로 감당할 확률'],
  note: '같은 부품이 서로 무관하게 일정한 비율로 고장 나고, 고장 날 때마다 하나씩 바로 주문한다고 가정합니다. 같은 제조 묶음의 결함이나 리콜처럼 한꺼번에 생기는 고장은 따로 대비해야 합니다.',
  calculate({ units, rate, days, goal }) {
    const mean = units * Math.round(rate * 10) * days / 365000;
    const target = Math.round(goal * 10) / 1000;
    // Logarithms keep the Poisson terms finite when the expected count is large.
    let count = 0;
    let term = -mean;
    let covered = Math.exp(term);
    let before = 0;
    while (covered < target) {
      count++;
      term += Math.log(mean / count);
      before = covered;
      covered += Math.exp(term);
    }
    return {
      title: count === 0 ? '예비품 없이도 목표를 채웁니다' : '예비품 ' + format(count) + '장이면 목표를 채웁니다',
      missed: false,
      values: [format(count) + '장', percent(covered)],
      bars: [
        { label: '보충 기간 평균 고장', value: fixed(mean) + '장', amount: mean },
        { label: '필요한 예비품', value: format(count) + '장', amount: count, highlight: true },
      ],
      detail: count === 0 ? '고장이 한 건도 없을 확률이 ' + percent(covered) + '입니다.' :
        (count === 1 ? '예비품이 없으면' : format(count - 1) + '장만 두면') + ' 감당할 확률이 ' + percent(before, target) + '라서 목표에 못 미칩니다.',
    };
  },
};
