import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const distanceBlock: Plan = {
  id: 'distance-block',
  title: '군집 거리 표 계산기',
  fields: [
    { name: 'points', label: '표본 수', min: 1, max: 10000000, step: 1, initial: 65536 },
    { name: 'centers', label: '중심 수', min: 1, max: 65536, step: 1, initial: 256 },
    { name: 'rows', label: '한 번에 처리할 행 수', min: 1, max: 10000000, step: 1, initial: 4096 },
  ],
  hint: '이미 정해진 중심마다 표본과의 거리를 한 칸에 4바이트로 저장합니다. 표본을 여러 번에 나누면 같은 표를 비워 가며 쓸 수 있습니다.',
  choices: [
    { label: '표를 한 번에', set: { points: 65536, rows: 65536 } },
    { label: '한 번에 2,048행', set: { points: 65536, rows: 2048 } },
    { label: '마지막 한 행 추가', set: { points: 65537, rows: 4096 } },
  ],
  labels: ['전체 표', '가장 큰 묶음'],
  note: '막대는 한 번에 담을 거리의 개수입니다. 각 행에서 가장 가까운 중심을 고른 뒤 표를 비웁니다. 입력, 선택 결과와 다른 작업 공간은 제외했습니다.',
  calculate({ points, centers, rows }) {
    const size = Math.min(rows, points);
    const batches = Math.ceil(points / size);
    const all = points * centers;
    const block = size * centers;
    const tail = points - size * (batches - 1);
    const bytes = (count: number) => count % 262144 === 0 ? fmt(count / 262144) + ' MiB'
      : count % 256 === 0 ? fmt(count / 256) + ' KiB' : fmt(4 * count) + '바이트';
    const cells = (count: number) => fmt(count) + '칸';
    return {
      title: '거리 표를 ' + fmt(batches) + '번 채웁니다',
      missed: false,
      values: [bytes(all), bytes(block)],
      bars: [
        { label: '전체', value: cells(all), amount: all },
        { label: '한 번에 최대', value: cells(block), amount: block, highlight: true },
      ],
      detail: '한 번에 최대 ' + fmt(size) + '행을 담고 마지막에는 ' + fmt(tail) +
        '행을 담습니다. 모든 표본과 중심을 한 번씩 비교하므로 계산할 거리는 총 ' + fmt(all) + '개입니다.',
    };
  },
};

export const oneSided: Plan = {
  id: 'one-sided',
  title: '실수 변환의 출력 크기 계산기',
  fields: [
    { name: 'length', label: '신호당 표본 수', min: 2, max: 131072, step: 1, initial: 1024 },
    { name: 'signals', label: '신호 수', min: 1, max: 4096, step: 1, initial: 128 },
  ],
  hint: '신호마다 마지막 축만 실수 푸리에 변환합니다. 입력은 실수 한 칸에 4바이트, 출력은 복소수 한 칸에 8바이트입니다.',
  choices: [
    { label: '홀수 길이', set: { length: 1025 } },
    { label: '작은 짝수 예제', set: { length: 8, signals: 1 } },
    { label: '작은 홀수 예제', set: { length: 9, signals: 1 } },
  ],
  labels: ['입력 전체', '출력 전체'],
  note: '막대는 전체 바이트 수를 비교합니다. 별도로 필요한 내부 작업 공간과 입력을 늘리거나 줄이는 경우는 제외합니다.',
  calculate({ length, signals }) {
    const bins = Math.floor(length / 2) + 1;
    const input = length * signals * 4;
    const output = bins * signals * 8;
    const unit = (n: number) => fmt(n) + '바이트';
    const edge = length % 2 === 0 ? '마지막 칸은 표본율의 절반에 해당합니다.' : '마지막 칸은 표본율의 절반에 못 미칩니다.';
    return {
      title: '신호 하나당 ' + fmt(bins) + '칸을 출력합니다',
      missed: false,
      values: [unit(input), unit(output)],
      bars: [
        { label: '실수 입력', value: unit(input), amount: input },
        { label: '복소수 출력', value: unit(output), amount: output, highlight: true },
      ],
      detail: edge + ' 출력은 직류 성분을 포함해 총 ' + fmt(bins * signals) +
        '칸입니다. 입력보다 ' + unit(output - input) + ' 더 큽니다.',
    };
  },
};

export const reuseRate: Plan = {
  id: 'reuse-rate',
  title: '캐시 뒤의 추론 요청 계산기',
  fields: [
    { name: 'rate', label: '초당 요청 수', min: 100, max: 1000000, step: 100, initial: 1000 },
    { name: 'eligible', label: '전체 중 조회 비율(%)', min: 0, max: 100, step: 1, initial: 80 },
    { name: 'hits', label: '조회 중 적중률(%)', min: 0, max: 100, step: 1, initial: 75 },
    { name: 'limit', label: '초당 추론 가능 건수', min: 0, max: 1000000, step: 1, initial: 350 },
  ],
  hint: '조회하지 않은 요청과 조회했지만 응답을 못 찾은 요청을 GPU로 보냅니다. 각 요청은 한 번만 처리하고 모든 요청의 계산량이 같다고 가정합니다.',
  choices: [
    { label: '전부 조회', set: { eligible: 100 } },
    { label: '조회 절반만', set: { eligible: 50 } },
    { label: '조회하면 모두 적중', set: { hits: 100 } },
  ],
  labels: ['초당 재사용', '초당 추론'],
  note: '막대는 초당 평균 건수입니다. 소수도 가능합니다. 순간적인 쏠림, 재시도, 동시 요청 합치기와 GPU 묶음 수는 제외했습니다.',
  calculate({ rate, eligible, hits, limit }) {
    const lookup = (rate / 100) * eligible;
    const saved = lookup * hits / 100;
    const pending = rate - saved;
    const gap = pending - limit;
    const count = (x: number) => fmt(x) + '건';
    return {
      title: gap > 0 ? '대기가 초당 ' + count(gap) + '씩 늘어납니다'
        : gap === 0 ? '처리 여유가 없습니다' : '초당 ' + count(-gap) + '의 여유가 있습니다',
      missed: gap > 0,
      values: [count(saved), count(pending)],
      bars: [
        { label: 'GPU 요청', value: count(pending), amount: pending, highlight: true },
        { label: '처리 한도', value: count(limit), amount: limit },
      ],
      detail: '초당 ' + count(lookup) + '을 조회합니다. 조회를 생략한 ' + count(rate - lookup) +
        '과 캐시에 없던 ' + count(lookup - saved) + '을 더해 추론 요청량을 구했습니다.',
    };
  },
};

export const deadlineLeft: Plan = {
  id: 'deadline-left',
  title: '재시도와 남은 시간 계산기',
  fields: [
    { name: 'budget', label: '전체 제한(밀리초)', min: 1, max: 600000, step: 1, initial: 1000 },
    { name: 'first', label: '첫 시도(밀리초)', min: 0, max: 600000, step: 1, initial: 420 },
    { name: 'pause', label: '재시도 전 대기(밀리초)', min: 0, max: 600000, step: 1, initial: 180 },
    { name: 'cap', label: '두 번째 한도(밀리초)', min: 1, max: 600000, step: 1, initial: 700 },
  ],
  hint: '대기까지 끝난 시점에서 남은 시간을 구합니다. 두 번째 시도에는 남은 시간과 별도로 정한 한도 가운데 작은 값을 줍니다.',
  choices: [
    { label: '대기 줄이기', set: { pause: 40 } },
    { label: '두 번째 한도 축소', set: { cap: 250 } },
    { label: '기한에 도달', set: { first: 820, pause: 180, budget: 1000 } },
  ],
  labels: ['남은 시간', '줄 수 있는 한도'],
  note: '막대의 첫 값은 두 번째에 원래 한도를 모두 썼을 때입니다. 이미 지난 시간은 되돌리지 않습니다. 실행 중인 작업을 강제로 끊는 비용은 제외했습니다.',
  calculate({ budget, first, pause, cap }) {
    const used = first + pause;
    const left = Math.max(0, budget - used);
    const allowed = Math.min(cap, left);
    const projected = used + cap;
    const ms = (x: number) => fmt(x) + '밀리초';
    return {
      title: !left ? '두 번째 시도를 시작하지 않습니다'
        : allowed === cap ? '두 번째 한도를 그대로 쓸 수 있습니다' : '두 번째 한도를 ' + ms(allowed) + '로 줄입니다',
      missed: !left,
      values: [ms(left), ms(allowed)],
      bars: [
        { label: '원래 한도 적용', value: ms(projected), amount: projected },
        { label: '전체 제한', value: ms(budget), amount: budget, highlight: true },
      ],
      detail: '이미 ' + ms(used) + '가 지났습니다. ' + (!left
        ? '남은 시간이 없어 두 번째 한도를 배정하지 않습니다.'
        : projected > budget
        ? '두 번째 한도를 전부 쓴다고 가정하면 전체 제한보다 ' + ms(projected - budget) + ' 늦습니다.'
        : '두 번째 한도를 전부 써도 전체 제한 안에 들어옵니다.'),
    };
  },
};
