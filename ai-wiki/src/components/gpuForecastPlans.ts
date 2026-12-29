import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const count = (n: number) => fmt(n) + '개';
const cells = (n: number) => fmt(n) + '칸';
const times = (n: number) => fmt(n) + '회';

export const windowCount: Plan = {
  id: 'window-count',
  title: '시계열 학습 창 계산기',
  fields: [
    { name: 'records', label: '기록 수', min: 1, max: 1000000, step: 1, initial: 288 },
    { name: 'past', label: '입력 길이 (칸)', min: 1, max: 8192, step: 1, initial: 12 },
    { name: 'future', label: '예측 길이 (칸)', min: 1, max: 8192, step: 1, initial: 6 },
    { name: 'step', label: '시작 간격 (칸)', min: 1, max: 8192, step: 1, initial: 3 },
  ],
  hint: '일정한 간격의 기록을 처음부터 읽고 입력 직후에 정답을 둡니다. 입력과 정답을 모두 담은 창만 셉니다.',
  choices: [
    { label: '기록 287칸', set: { records: 287 } },
    { label: '창 18칸씩 이동', set: { step: 18 } },
    { label: '첫 창에 한 칸 부족', set: { records: 17, past: 12, future: 6 } },
  ],
  labels: ['완성한 창', '끝에 남은 기록'],
  note: '한 기록이 여러 창에 쓰일 수 있습니다. 끝에 남은 칸은 마지막 창 뒤의 기록만 셉니다. 창이 하나도 없으면 모든 기록이 남습니다.',
  calculate({ records, past, future, step }) {
    const span = past + future;
    const room = records - span;
    const windows = room < 0 ? 0 : Math.floor(room / step) + 1;
    const tail = windows ? room % step : records;
    const inputs = past * windows;
    const targets = future * windows;
    return {
      title: !windows ? '첫 창에 ' + cells(-room) + ' 부족합니다' :
        count(windows) + '의 학습 사례를 만들 수 있습니다',
      missed: !windows,
      values: [count(windows), cells(tail)],
      bars: [
        { label: '입력 칸 합계', value: cells(inputs), amount: inputs },
        { label: '정답 칸 합계', value: cells(targets), amount: targets, highlight: true },
      ],
      detail: windows ? '창 하나에 ' + cells(span) + '을 씁니다. 첫 기록을 0번으로 세면 마지막 창은 ' +
        fmt((windows - 1) * step) + '번부터 ' + fmt(records - tail - 1) + '번까지입니다.' :
        '한 사례를 완성하려면 기록이 적어도 ' + cells(span) + ' 필요합니다.',
    };
  },
};

export const productOrder: Plan = {
  id: 'product-order',
  title: '세 행렬의 곱셈 순서 계산기',
  fields: [
    { name: 'rows', label: 'A의 행 수', min: 1, max: 32768, step: 1, initial: 512 },
    { name: 'ab', label: 'A의 열 수와 B의 행 수', min: 1, max: 8192, step: 1, initial: 32 },
    { name: 'bc', label: 'B의 열 수와 C의 행 수', min: 1, max: 8192, step: 1, initial: 1024 },
    { name: 'cols', label: 'C의 열 수', min: 1, max: 32768, step: 1, initial: 8 },
  ],
  hint: 'A, B, C 순서는 그대로 두고 먼저 곱할 두 행렬만 바꿉니다. 두 번의 행렬 곱에 걸쳐 출력의 각 칸을 채우는 곱셈 횟수를 합합니다.',
  choices: [
    { label: 'AB 먼저가 유리', set: { rows: 8, ab: 1024, bc: 32, cols: 512 } },
    { label: '크기가 모두 같을 때', set: { rows: 64, ab: 64, bc: 64, cols: 64 } },
    { label: '메모리와 횟수가 갈릴 때', set: { rows: 8, ab: 10, bc: 6, cols: 5 } },
  ],
  labels: ['AB 먼저 곱하기', 'BC 먼저 곱하기'],
  note: '일반적인 밀집 행렬 곱을 가정합니다. 첫 곱의 결과만 값당 4바이트로 셉니다. 실제 실행 시간과 최대 메모리 사용량은 따로 재야 합니다.',
  calculate({ rows, ab, bc, cols }) {
    const left = rows * bc * (ab + cols);
    const right = ab * cols * (rows + bc);
    const abSize = rows * bc * 4;
    const bcSize = ab * cols * 4;
    const small = abSize === bcSize ? '두 중간 결과의 크기가 같습니다.' :
      (abSize < bcSize ? 'AB' : 'BC') + '의 중간 결과가 더 작습니다.';
    return {
      title: left === right ? '두 순서의 곱셈 횟수가 같습니다' :
        (left < right ? 'AB' : 'BC') + '부터 곱하면 ' + times(Math.abs(left - right)) + ' 줄어듭니다',
      missed: false,
      values: [times(left), times(right)],
      bars: [
        { label: 'AB 중간 결과', value: fmt(abSize) + ' B', amount: abSize },
        { label: 'BC 중간 결과', value: fmt(bcSize) + ' B', amount: bcSize, highlight: true },
      ],
      detail: small + ' 최종 출력은 두 경우 모두 ' + fmt(rows) + '행 ' + fmt(cols) + '열입니다.',
    };
  },
};

export const domainSkew: Plan = {
  id: 'domain-skew',
  title: '세 구역의 파드 배치 계산기',
  fields: [
    { name: 'a', label: '가 구역 파드 수', min: 0, max: 10000, step: 1, initial: 4 },
    { name: 'b', label: '나 구역 파드 수', min: 0, max: 10000, step: 1, initial: 3 },
    { name: 'c', label: '다 구역 파드 수', min: 0, max: 10000, step: 1, initial: 2 },
    { name: 'allowed', label: '허용할 차이', min: 1, max: 10000, step: 1, initial: 2 },
  ],
  hint: '세 구역이 모두 배치 대상이고 새 파드도 집계 대상입니다. 각 구역에 파드 하나를 놓는 경우를 따로 살핍니다.',
  choices: [
    { label: '차이를 1로', set: { allowed: 1 } },
    { label: '같은 수에서 시작', set: { a: 2, b: 2, c: 2, allowed: 1 } },
    { label: '다 구역이 비면', set: { c: 0 } },
  ],
  labels: ['배치 전 최소', '허용 구역 수'],
  note: 'DoNotSchedule 규칙 하나만 적용합니다. 구역별 차이는 그 구역에 하나를 더한 수와 배치 직전의 최솟값을 비교한 값입니다. 다른 배치 조건은 모두 통과한다고 가정합니다.',
  calculate({ a, b, c, allowed }) {
    const low = Math.min(a, b, c);
    const names = ['가', '나', '다'];
    const gaps = [a, b, c].map(x => x + 1 - low);
    const choices = names.filter((_, i) => gaps[i] <= allowed);
    const maxBefore = low + allowed - 1;
    return {
      title: choices.length === 3 ? '세 구역 모두 가능합니다' : '가능한 구역은 ' + choices.join(', ') + '입니다',
      missed: false,
      values: [count(low), count(choices.length)],
      bars: [
        { label: '허용 차이', value: count(allowed), amount: allowed },
        { label: '세 후보 중 최대 차이', value: count(Math.max(...gaps)), amount: Math.max(...gaps), highlight: true },
      ],
      detail: '차이는 가 ' + count(gaps[0]) + ', 나 ' + count(gaps[1]) + ', 다 ' + count(gaps[2]) +
        '입니다. 현재 파드가 ' + count(maxBefore) + ' 이하인 구역에 하나를 더 놓을 수 있습니다.',
    };
  },
};

export const fdBudget: Plan = {
  id: 'fd-budget',
  title: '파일 번호 여유 계산기',
  fields: [
    { name: 'limit', label: '파일 번호 한도', min: 1, max: 1048576, step: 1, initial: 1024 },
    { name: 'used', label: '이미 쓰는 번호 수', min: 0, max: 1048576, step: 1, initial: 64 },
    { name: 'reserve', label: '따로 남길 번호 수', min: 0, max: 1048576, step: 1, initial: 48 },
    { name: 'perJob', label: '요청당 번호 수', min: 1, max: 4096, step: 1, initial: 12 },
  ],
  hint: '같은 프로세스에서 요청마다 별도의 파일 번호를 동시에 붙잡는다고 가정합니다. 현재 한도 안에서 쓰는 번호만 넣습니다.',
  choices: [
    { label: '요청당 13개', set: { perJob: 13 } },
    { label: '예비를 두지 않음', set: { reserve: 0 } },
    { label: '사용 중 980개', set: { used: 980 } },
  ],
  labels: ['동시 요청 상한', '예비 외 잔여'],
  note: '0부터 한도보다 하나 작은 번호까지 셉니다. 이미 쓰는 번호와 운영 예비를 빼며 메모리나 시스템 전체의 제한은 따로 확인합니다.',
  calculate({ limit, used, reserve, perJob }) {
    const budget = limit - used - reserve;
    const jobs = Math.floor(Math.max(0, budget) / perJob);
    const busy = used + reserve + jobs * perJob;
    return {
      title: used > limit ? '한도 안에서 사용 중인 번호 수를 확인하세요' :
        budget < 0 ? '예비 번호가 ' + count(-budget) + ' 부족합니다' :
        jobs === 0 ? '새 요청 한 건을 맡을 번호가 부족합니다' :
        '최대 ' + fmt(jobs) + '건을 함께 맡을 수 있습니다',
      missed: jobs === 0,
      values: [used > limit ? '계산 불가' : fmt(jobs) + '건', budget < 0 ? '계산 불가' : count(limit - busy)],
      bars: [
        { label: '번호 한도', value: count(limit), amount: limit },
        { label: '예비 포함 필요량', value: count(busy), amount: busy, highlight: true },
      ],
      detail: used > limit ? '현재 범위 안에서 사용 중인 번호가 한도보다 많을 수 없습니다.' :
        budget < 0 ? '기존 사용량을 빼면 ' + count(limit - used) + '가 남아 계획한 예비를 채울 수 없습니다.' :
        jobs === 0 ? '남은 번호는 ' + count(budget) + '이고 요청 한 건에는 ' + count(perJob) + '가 필요합니다.' :
        '요청에 배정할 수 있는 번호는 ' + count(budget) + '이고 그중 ' + count(jobs * perJob) + '를 씁니다.',
    };
  },
};
