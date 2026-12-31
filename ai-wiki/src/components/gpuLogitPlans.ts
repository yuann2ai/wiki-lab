import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const linearScore: Plan = {
  id: 'linear-score',
  title: '두 특징의 점수와 확률 계산기',
  fields: [
    { name: 'x', label: '첫 특징', min: -3, max: 3, step: 0.5, initial: 2 },
    { name: 'y', label: '둘째 특징', min: -3, max: 3, step: 0.5, initial: 1 },
  ],
  hint: '첫 특징에는 2를 곱하고 둘째 특징은 뺍니다. 상수항으로 2를 더 뺀 뒤 시그모이드 함수를 적용합니다.',
  choices: [
    { label: '점수 음수', set: { x: 1, y: 1 } },
    { label: '같은 확률', set: { x: 1, y: 0 } },
    { label: '둘째 특징 음수', set: { x: 2, y: -1 } },
  ],
  labels: ['선형 점수', '양성 확률'],
  note: '막대는 두 종류의 예측 확률입니다. 확률은 소수 둘째 자리까지 반올림하므로 아주 작은 값이 0%로 보일 수 있습니다. 실제 사진에서 측정한 정확도와 구별해 읽으세요.',
  calculate({ x, y }) {
    const first = 2 * x - y - 2;
    const second = 100 / (1 + Math.exp(-first));
    const left = fmt(first);
    const right = fmt(second) + '%';
    return {
      title: first === 0 ? '두 확률이 같습니다' : first > 0 ? '양성 확률이 더 큽니다' : '음성 확률이 더 큽니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '음성', value: fmt(100 - second) + '%', amount: 100 - second },
        { label: '양성', value: right, amount: second, highlight: true },
      ],
      detail: '점수는 2 × (' + fmt(x) + ') − (' + fmt(y) + ') − 2입니다. 양성 확률을 구할 때에는 1을 1 + exp(−점수)로 나눕니다.',
    };
  },
};

export const requestedBytes: Plan = {
  id: 'requested-bytes',
  title: '요청량과 배정량의 차이 계산기',
  fields: [
    { name: 'count', label: '요청 건수', min: 1, max: 100000, step: 1, initial: 8 },
    { name: 'bytes', label: '요청당 바이트', min: 1, max: 1048576, step: 1, initial: 770 },
    { name: 'block', label: '블록당 바이트', min: 1, max: 1048576, step: 1, initial: 1024 },
  ],
  hint: '네이티브 할당기의 기록에서 크기가 같은 요청들을 골라 한 건당 블록 하나를 받은 경우를 계산합니다.',
  choices: [
    { label: '요청과 배정 일치', set: { count: 8, bytes: 1024, block: 1024 } },
    { label: '요청 두 배', set: { count: 16, bytes: 770, block: 1024 } },
    { label: '한 건 차이', set: { count: 1, bytes: 513, block: 1024 } },
  ],
  labels: ['요청 합계', '배정 합계'],
  note: '반올림 규칙은 예측하지 않습니다. 블록마다 요청을 하나씩 담는 조건입니다. 두 합계의 차이만으로 구역을 반납할 수 있는지 알 수는 없습니다.',
  calculate({ count, bytes, block }) {
    const invalid = bytes > block;
    const first = bytes * count;
    const second = block * count;
    const left = invalid ? '입력 확인' : fmt(first) + ' B';
    const right = invalid ? '입력 확인' : fmt(second) + ' B';
    return {
      title: invalid ? '블록 크기를 확인하세요' : '두 합계의 차이는 ' + fmt(second - first) + ' B입니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '요청', value: left, amount: invalid ? 0 : first },
        { label: '배정', value: right, amount: invalid ? 0 : second, highlight: true },
      ],
      detail: invalid ? '이 기록에서는 블록 한 개가 한 건의 요청을 모두 담아야 합니다.' : '블록 하나에 남는 ' + fmt(block - bytes) + ' B에 요청 수 ' + fmt(count) + '건을 곱한 값입니다.',
    };
  },
};

export const dtypeWidth: Plan = {
  id: 'dtype-width',
  title: '숫자 배열과 파일 크기 계산기',
  fields: [
    { name: 'rows', label: '행 수', min: 0, max: 1000000, step: 1, initial: 1000 },
    { name: 'cols', label: '열 수', min: 1, max: 8192, step: 1, initial: 128 },
    { name: 'width', label: '원소당 바이트', min: 1, max: 16, step: 1, initial: 4 },
  ],
  hint: '파일 시작부터 첫 숫자 직전까지 머리말과 패딩을 합쳐 128바이트인 예입니다. 모든 원소는 같은 크기입니다.',
  choices: [
    { label: '한 칸에 2바이트', set: { rows: 1000, cols: 128, width: 2 } },
    { label: '숫자 한 개', set: { rows: 1, cols: 1, width: 8 } },
    { label: '작은 표', set: { rows: 8, cols: 4, width: 4 } },
  ],
  labels: ['원소 합계', '파일 전체'],
  note: '한 파일에 고정 길이 배열 하나만 저장합니다. 입력한 바이트 수는 크기 계산용입니다. 실제 파일에서는 머리말과 자료형을 확인하세요.',
  calculate({ rows, cols, width }) {
    const cells = rows * cols;
    const first = cells * width;
    const second = first + 128;
    const left = fmt(first) + ' B';
    const right = fmt(second) + ' B';
    return {
      title: '원소는 모두 ' + fmt(cells) + '개입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '원소', value: left, amount: first },
        { label: '파일', value: right, amount: second, highlight: true },
      ],
      detail: '한 칸에 ' + fmt(width) + ' B가 들어갑니다. 원소 수나 자료형을 바꿔도 이 예에서는 앞부분 128 B가 고정됩니다.',
    };
  },
};

export const arrayThrottle: Plan = {
  id: 'array-throttle',
  title: '배열 작업과 동시 GPU 수 계산기',
  fields: [
    { name: 'tasks', label: '배열 작업 수', min: 1, max: 100000, step: 1, initial: 25 },
    { name: 'limit', label: '동시 실행 상한', min: 1, max: 10000, step: 1, initial: 6 },
    { name: 'gpus', label: '작업당 GPU 수', min: 1, max: 32, step: 1, initial: 2 },
  ],
  hint: '모든 작업이 똑같이 오래 걸리고 묶음 하나가 끝나면 바로 다음 묶음을 실행합니다. GPU와 다른 자원은 충분하다고 가정합니다.',
  choices: [
    { label: '다섯 개씩', set: { tasks: 25, limit: 5, gpus: 2 } },
    { label: '상한보다 적음', set: { tasks: 4, limit: 6, gpus: 2 } },
    { label: '한 개씩', set: { tasks: 25, limit: 1, gpus: 2 } },
  ],
  labels: ['최대 동시 GPU', '최소 실행 차례'],
  note: '막대는 처음과 마지막 차례에 실행하는 작업 수입니다. 실제 Slurm에서는 실행 상한과 별도로 자원 배정과 대기 순서를 확인해야 합니다.',
  calculate({ tasks, limit, gpus }) {
    const active = Math.min(tasks, limit);
    const first = active * gpus;
    const second = Math.ceil(tasks / active);
    const last = tasks - (second - 1) * active;
    const left = fmt(first) + '장';
    const right = fmt(second) + '회';
    return {
      title: '마지막 차례에는 작업 ' + fmt(last) + '개가 실행됩니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '첫 차례', value: fmt(active) + '개', amount: active },
        { label: '마지막', value: fmt(last) + '개', amount: last, highlight: true },
      ],
      detail: '한 번에 최대 ' + fmt(active) + '개씩 실행합니다. ' + (second === 1 ? '처음과 마지막은 같은 한 차례입니다.' : '마지막 차례에 쓰는 GPU는 ' + fmt(last * gpus) + '장입니다.'),
    };
  },
};
