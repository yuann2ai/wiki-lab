import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const calibrationGap: Plan = {
  id: 'calibration-gap',
  title: '구간별 보정 오차 계산기',
  fields: [
    { name: 'low', label: '낮은 구간 비중(%)', min: 1, max: 99, step: 1, initial: 80 },
    { name: 'p', label: '낮은 구간 확신도(%)', min: 1, max: 79, step: 1, initial: 70 },
    { name: 'a', label: '낮은 구간 정답률(%)', min: 0, max: 100, step: 1, initial: 75 },
    { name: 'q', label: '높은 구간 확신도(%)', min: 80, max: 100, step: 1, initial: 95 },
    { name: 'b', label: '높은 구간 정답률(%)', min: 0, max: 100, step: 1, initial: 75 },
  ],
  hint: '가장 높은 예측 확률을 확신도로 봅니다. 80% 미만과 80% 이상으로 나눈 뒤 구간마다 평균 확신도와 정답률을 입력하세요.',
  choices: [
    { label: '같은 비중', set: { low: 50 } },
    { label: '두 구간 모두 일치', set: { p: 70, a: 70, q: 95, b: 95 } },
    { label: '모두 과신', set: { p: 70, a: 60, q: 95, b: 75 } },
  ],
  labels: ['구간별 보정 오차', '한 구간으로 합친 오차'],
  note: '막대는 구간별 절대 오차에 각 구간의 비중을 곱한 값입니다. 두 막대의 합이 구간별 보정 오차입니다. %p는 퍼센트포인트입니다.',
  calculate({ low, p, a, q, b }) {
    const high = 100 - low;
    const first = Math.abs(p - a) * low;
    const second = Math.abs(q - b) * high;
    const totalP = p * low + q * high;
    const totalA = a * low + b * high;
    const pooled = Math.abs(totalP - totalA);
    const points = (v: number) => fmt(v / 100) + '%p';
    return {
      title: first + second > pooled ? '합치면 오차가 ' + points(first + second - pooled) + ' 줄어 보입니다'
        : first + second ? '합쳐도 절대 오차가 같습니다' : '두 구간 모두 정답률과 맞습니다',
      missed: false,
      values: [points(first + second), points(pooled)],
      bars: [
        { label: '낮은 구간 몫', value: points(first), amount: first },
        { label: '높은 구간 몫', value: points(second), amount: second, highlight: true },
      ],
      detail: '두 구간을 합친 평균 확신도는 ' + fmt(totalP / 100) + '%, 정답률은 ' + fmt(totalA / 100) +
        '%입니다. 높은 구간에는 전체 표본의 ' + fmt(high) + '%가 들어 있습니다.',
    };
  },
};

export const teacherStorage: Plan = {
  id: 'teacher-storage',
  title: '교사 점수 보관량 계산기',
  fields: [
    { name: 'images', label: '원본 사진 수', min: 1, max: 10000000, step: 1, initial: 65536 },
    { name: 'classes', label: '분류할 종류 수', min: 2, max: 65536, step: 1, initial: 1024 },
    { name: 'copies', label: '사진당 점수 묶음 수', min: 1, max: 64, step: 1, initial: 1 },
  ],
  hint: '사진마다 정답 번호 하나를 4바이트로 저장합니다. 정답이 유지되는 변환을 적용할 때마다 각 종류의 교사 점수를 2바이트씩 한 묶음으로 보관합니다.',
  choices: [
    { label: '두 가지 변환', set: { copies: 2 } },
    { label: '종류 1,000개', set: { classes: 1000 } },
    { label: '사진 한 장', set: { images: 1 } },
  ],
  labels: ['정답 번호만', '교사 점수만'],
  note: '두 막대는 저장할 데이터의 크기입니다. 파일 형식에 따른 추가 공간, 사진과 변환을 찾는 표, 교사 모델 자체의 크기는 제외했습니다.',
  calculate({ images, classes, copies }) {
    const labels = images * 4;
    const scores = images * classes * copies * 2;
    const unit = (bytes: number) => {
      for (const [n, name] of [[1073741824, 'GiB'], [1048576, 'MiB'], [1024, 'KiB']] as const) {
        if (bytes % n === 0) return fmt(bytes / n) + ' ' + name;
      }
      return fmt(bytes) + '바이트';
    };
    const scale = scores >= 1073741824 ? 1073741824 : 1048576;
    const estimate = scores >= scale && scores % scale !== 0
      ? ' 교사 점수의 저장량은 약 ' + fmt(scores / scale) + (scale === 1073741824 ? ' GiB' : ' MiB') + '입니다.'
      : '';
    return {
      title: scores === labels ? '저장량이 같습니다' : '교사 점수는 정답 번호 저장량의 ' + fmt(scores / labels) + '배입니다',
      missed: false,
      values: [unit(labels), unit(scores)],
      bars: [
        { label: '정답 번호', value: unit(labels), amount: labels },
        { label: '교사 점수', value: unit(scores), amount: scores, highlight: true },
      ],
      detail: '점수는 총 ' + fmt(images * copies) + '묶음입니다. 한 묶음은 ' + unit(2 * classes) +
        ', 정답 번호와 점수를 모두 보관하면 총 ' + fmt(labels + scores) + '바이트입니다.' + estimate,
    };
  },
};

export const surgeWindow: Plan = {
  id: 'surge-window',
  title: '순차 배포의 가용 범위 계산기',
  fields: [
    { name: 'want', label: '희망 파드 수', min: 1, max: 10000, step: 1, initial: 7 },
    { name: 'extra', label: '추가 허용 비율(%)', min: 1, max: 100, step: 1, initial: 25 },
    { name: 'off', label: '중단 허용 비율(%)', min: 0, max: 100, step: 1, initial: 25 },
  ],
  hint: '순차 배포에서 희망 파드 수에 대한 두 비율을 바꿉니다. 추가 수를 1개 이상 허용하고 파드마다 GPU 한 장을 요청합니다.',
  choices: [
    { label: '희망 수 8개', set: { want: 8 } },
    { label: '가용 수 유지', set: { off: 0 } },
    { label: '두 비율 절반씩', set: { extra: 50, off: 50 } },
  ],
  labels: ['계획상 상한', '가용 하한 목표'],
  note: '막대는 추가를 반영한 복제본 수와 유지하려는 가용 수입니다. 종료 중인 파드가 점유한 GPU와 배포 중 별도로 생긴 장애는 포함하지 않습니다.',
  calculate({ want, extra, off }) {
    const surge = Math.ceil(want * extra / 100);
    const unavailable = Math.floor(want * off / 100);
    const top = want + surge;
    const floor = want - unavailable;
    const pods = (x: number) => fmt(x) + '개';
    return {
      title: '추가 ' + pods(surge) + ', 중단 ' + pods(unavailable) + '까지 허용합니다',
      missed: floor === 0,
      values: [pods(top), pods(floor)],
      bars: [
        { label: '상한', value: pods(top), amount: top },
        { label: '가용 목표', value: pods(floor), amount: floor, highlight: true },
      ],
      detail: '추가 수는 ' + fmt(want * extra / 100) + '에서 올림하고 중단 수는 ' + fmt(want * off / 100) +
        '에서 내립니다. ' + (!floor ? '현재 설정은 가용 파드가 하나도 없는 상태까지 허용합니다.'
          : '상한까지 한꺼번에 배정하려면 이 파드들에만 GPU ' + fmt(top) + '장이 필요합니다.'),
    };
  },
};

export const survivalStep: Plan = {
  id: 'survival-step',
  title: '첫 고장까지의 생존 비율 계산기',
  fields: [
    { name: 'early', label: '100일째 첫 고장(장)', min: 0, max: 1000, step: 1, initial: 2 },
    { name: 'stop', label: '150일째 관찰 종료(장)', min: 0, max: 1000, step: 1, initial: 2 },
    { name: 'late', label: '200일째 첫 고장(장)', min: 1, max: 1000, step: 1, initial: 2 },
    { name: 'alive', label: '200일 넘게 고장 없음(장)', min: 0, max: 1000, step: 1, initial: 6 },
  ],
  hint: '가동을 시작한 보드를 네 갈래로 나눕니다. 150일에 관찰을 마친 보드는 그날까지 고장이 없었습니다. 200일에 첫 고장이 한 건 이상인 예시입니다.',
  choices: [
    { label: '중간 종료 없음', set: { early: 2, stop: 0, late: 2, alive: 8 } },
    { label: '관찰 종료 4장', set: { early: 2, stop: 4, late: 2, alive: 4 } },
    { label: '두 번째에 모두 고장', set: { alive: 0 } },
  ],
  labels: ['100일 직후', '200일 직후'],
  note: '막대는 처음부터 각 시점까지 고장 없이 지낼 추정 비율입니다. 관찰 종료와 고장 가능성은 독립이라고 가정합니다. 제품의 보증 수명은 알 수 없습니다.',
  calculate({ early, stop, late, alive }) {
    const first = early + stop + late + alive;
    const second = late + alive;
    const after = first - early;
    const a = fraction(after, first);
    const b = fraction(after * alive, first * second);
    return {
      title: '총 ' + fmt(first) + '장으로 시작해 200일 직전에 ' + fmt(second) + '장을 관찰합니다',
      missed: false,
      values: [a, b],
      bars: [
        { label: '100일', value: a, amount: after / first },
        { label: '200일', value: b, amount: (after * alive) / (first * second), highlight: true },
      ],
      detail: '100일에 남은 ' + fmt(after) + '장을 처음 ' + fmt(first) + '장으로 나눈 값에, ' +
        '200일에 남은 ' + fmt(alive) + '장을 그 직전 ' + fmt(second) + '장으로 나눈 값을 곱합니다. 중간에 관찰을 마친 ' + fmt(stop) + '장은 두 번째 분모에서 뺐습니다.',
    };
  },
};
