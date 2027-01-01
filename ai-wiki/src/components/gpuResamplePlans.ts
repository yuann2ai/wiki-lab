import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const rateLength: Plan = {
  id: 'rate-length',
  title: '표본율과 변환한 길이 계산기',
  fields: [
    { name: 'samples', label: '입력 표본 수', min: 1, max: 10000000, step: 1, initial: 1001 },
    { name: 'rate', label: '입력 Hz', min: 1000, max: 192000, step: 1, initial: 44100 },
    { name: 'target', label: '출력 Hz', min: 1000, max: 192000, step: 1, initial: 16000 },
  ],
  hint: '원점을 포함하고 끝을 제외합니다. 입력률과 출력률은 모두 초당 표본 수입니다.',
  choices: [
    { label: '한 초', set: { samples: 44100, rate: 44100, target: 16000 } },
    { label: '두 배', set: { samples: 1001, rate: 16000, target: 32000 } },
    { label: '여섯 칸마다', set: { samples: 1001, rate: 48000, target: 8000 } },
  ],
  labels: ['입력 표본 수', '출력 표본 수'],
  note: 'SciPy의 resample_poly와 같이 입력 길이와 출력 대 입력의 표본율 비로 길이를 구합니다. 조각을 따로 처리한다면 경계를 맞추는 과정이 추가됩니다.',
  calculate({ samples, rate, target }) {
    const first = samples;
    const n = samples * target;
    const second = Math.ceil(n / rate);
    let a = target;
    let b = rate;
    while (b !== 0) {
      const rest = a % b;
      a = b;
      b = rest;
    }
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: n % rate === 0 ? '나누어떨어져 올림이 필요 없습니다' : '끝에 한 칸을 더 셉니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '입력', value: left, amount: first },
        { label: '출력', value: right, amount: second, highlight: true },
      ],
      detail: '출력과 입력의 표본율 비는 ' + fmt(target / a) + ' 대 ' + fmt(rate / a) + '입니다. 입력 ' + left + '에 이 비율을 적용한 뒤 올리면 ' + right + '입니다.',
    };
  },
};

export const lossScale: Plan = {
  id: 'loss-scale',
  title: '손실 배율과 기울기 복원 계산기',
  fields: [
    { name: 'large', label: '확대된 기울기', min: 1, max: 65536, step: 1, initial: 64 },
    { name: 'scale', label: '기록한 손실 배율', min: 1, max: 65536, step: 1, initial: 256 },
  ],
  hint: '손실에 양의 배율을 곱해 얻은 기울기의 한 성분을 넣습니다. 한 번에 쓴 배율로 복원합니다.',
  choices: [
    { label: '절반으로 기록', set: { large: 64, scale: 128 } },
    { label: '배율 일치', set: { large: 256, scale: 256 } },
    { label: '작은 신호', set: { large: 1, scale: 65536 } },
  ],
  labels: ['확대된 기울기', '복원한 기울기'],
  note: '표시 범위는 정수 배율을 쓴 연습에 맞췄습니다. 학습 중 배율이 항상 1 이상이라는 의미는 아닙니다. 수치 오차와 무한대는 여기서 계산하지 않습니다.',
  calculate({ large, scale }) {
    const first = large;
    const second = large / scale;
    const left = fmt(first);
    const rounded = fmt(second);
    const right = rounded === '0' ? '0.01 미만' : rounded === '1' && large !== scale ? second.toLocaleString('ko-KR', { maximumFractionDigits: 5 }) : rounded;
    return {
      title: large === scale ? '배율로 나누면 1입니다' : large < scale ? '복원한 값이 1보다 작습니다' : '복원한 값이 1보다 큽니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '확대', value: left, amount: first },
        { label: '복원', value: right, amount: second, highlight: true },
      ],
      detail: '기록한 배율은 ' + fmt(scale) + '배입니다. 복원값은 ' + right + '입니다. 소수 둘째 자리까지 반올림했을 때 1과 구별하기 어려운 값은 소수 다섯째 자리까지 표시합니다.',
    };
  },
};

export const matchCoords: Plan = {
  id: 'match-coords',
  title: '두 시각 축의 교집합 계산기',
  fields: [
    { name: 'startA', label: '첫 시작 분', min: 0, max: 9999, step: 1, initial: 0 },
    { name: 'sizeA', label: '첫 기록 수', min: 1, max: 10000, step: 1, initial: 8 },
    { name: 'startB', label: '둘째 시작 분', min: 0, max: 9999, step: 1, initial: 3 },
    { name: 'sizeB', label: '둘째 기록 수', min: 1, max: 10000, step: 1, initial: 7 },
  ],
  hint: '각 시각은 시작 분부터 1분 간격으로 하나씩 있습니다. 양쪽 시계의 기준점은 같습니다.',
  choices: [
    { label: '바로 이어짐', set: { startA: 0, sizeA: 8, startB: 8, sizeB: 7 } },
    { label: '안에 포함', set: { startA: 0, sizeA: 8, startB: 3, sizeB: 2 } },
    { label: '시작 같음', set: { startA: 0, sizeA: 8, startB: 0, sizeB: 7 } },
  ],
  labels: ['양쪽에 있는 시각', '모든 시각'],
  note: '시각을 인덱스 좌표로 쓰는 두 배열에 한정합니다. 한쪽에 빠진 값을 무엇으로 채울지는 그 기록을 해석할 때 따로 정합니다.',
  calculate({ startA, sizeA, startB, sizeB }) {
    const low = Math.max(startA, startB);
    const high = Math.min(startA + sizeA, startB + sizeB);
    const first = Math.max(0, high - low);
    const second = sizeA + sizeB - first;
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: first ? '공통 기록은 ' + fmt(low) + '분부터 시작합니다' : '공통으로 남는 시각이 없습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '교집합', value: left, amount: first },
        { label: '합집합', value: right, amount: second, highlight: true },
      ],
      detail: '첫 기록의 마지막은 ' + fmt(startA + sizeA - 1) + '분이고 둘째는 ' + fmt(startB + sizeB - 1) + '분입니다. 한쪽에만 있는 시각은 모두 ' + fmt(second - first) + '개입니다.',
    };
  },
};

export const lowerPods: Plan = {
  id: 'lower-pods',
  title: '선점으로 확보할 GPU 상한 계산기',
  fields: [
    { name: 'spare', label: '현재 여유 GPU', min: 0, max: 1024, step: 1, initial: 1 },
    { name: 'lower', label: '낮은 순위의 요청 합', min: 0, max: 1024, step: 1, initial: 2 },
    { name: 'need', label: '새 요청 GPU', min: 1, max: 1024, step: 1, initial: 4 },
  ],
  hint: '한 노드에서 같은 종류의 GPU를 요청합니다. 새 파드의 선점 정책은 더 낮은 순위의 파드를 선점할 수 있게 설정되어 있습니다.',
  choices: [
    { label: '수량 딱 맞음', set: { spare: 1, lower: 3, need: 4 } },
    { label: '한 장 여유', set: { spare: 1, lower: 4, need: 4 } },
    { label: '이미 충분', set: { spare: 4, lower: 2, need: 4 } },
  ],
  labels: ['확보 가능한 상한', '그래도 부족한 수'],
  note: '수량만 따져 가능한 상한입니다. 더 낮은 순위의 파드를 실제로 몇 개 내보낼지, 다른 제약까지 만족해 배치될지는 이 계산에서 정해지지 않습니다.',
  calculate({ spare, lower, need }) {
    const first = spare + lower;
    const second = Math.max(need - first, 0);
    const left = fmt(first) + '장';
    const right = fmt(second) + '장';
    return {
      title: second ? '모두 비워도 부족합니다' : spare >= need ? '현재 여유만으로 충분합니다' : '상한은 새 요청을 충족합니다',
      missed: second > 0,
      values: [left, right],
      bars: [
        { label: '상한', value: left, amount: first },
        { label: '부족', value: right, amount: second, highlight: true },
      ],
      detail: '새 파드는 GPU ' + fmt(need) + '장을 요청합니다. 현재 빈자리에 더해 필요한 수량은 ' + fmt(Math.max(0, need - spare)) + '장입니다.',
    };
  },
};
