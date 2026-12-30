import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const projectionBytes: Plan = {
  id: 'projection-bytes',
  title: '주성분 저장량 계산기',
  fields: [
    { name: 'photos', label: '보관할 사진 수', min: 1, max: 100000, step: 1, initial: 100 },
    { name: 'size', label: '원본 특징 수', min: 1, max: 4096, step: 1, initial: 64 },
    { name: 'axes', label: '남길 주성분 수', min: 1, max: 4096, step: 1, initial: 16 },
  ],
  hint: '이미 학습한 변환을 사용합니다. 모든 값을 4바이트로 저장하고 좌표 외에 평균과 변환 행렬 한 벌을 더합니다.',
  choices: [
    { label: '사진 22장', set: { photos: 22, size: 64, axes: 16 } },
    { label: '사진 23장', set: { photos: 23, size: 64, axes: 16 } },
    { label: '두 축만 유지', set: { photos: 100, size: 64, axes: 2 } },
  ],
  labels: ['원본 크기', '변환 후 크기'],
  note: '막대는 같은 사진 묶음을 두 방식으로 저장한 크기입니다. 변환 후에는 좌표와 평균, 변환 행렬만 셉니다. 원본 특징과 축별 분산은 제외합니다.',
  calculate({ photos, size, axes }) {
    const valid = axes <= size;
    const setup = size * (1 + axes);
    const bytes = (n: number) => fmt(n) + ' B';
    const first = photos * size * 4;
    const second = valid ? (photos * axes + setup) * 4 : 0;
    const left = bytes(first);
    const right = valid ? bytes(second) : '입력 확인';
    return {
      title: !valid ? '주성분 수를 원본 특징 수 이하로 줄여 주세요'
        : first === second ? '두 방식의 크기가 같습니다'
        : bytes(Math.abs(first - second)) + (first > second ? ' 줄어듭니다' : ' 늘어납니다'),
      missed: !valid || second > first,
      values: [left, right],
      bars: [
        { label: '원본', value: left, amount: first },
        { label: '변환 후', value: right, amount: second, highlight: true },
      ],
      detail: valid ? '좌표 ' + bytes(photos * axes * 4) + '에 평균과 변환 행렬 ' + bytes(setup * 4) + '를 더합니다.'
        : '원본 특징 수는 ' + fmt(size) + '개입니다. 이미 학습된 축의 수를 확인하세요.',
    };
  },
};

export const reduceOrigin: Plan = {
  id: 'reduce-origin',
  title: '그룹 평균의 분모 계산기',
  fields: [
    { name: 'base', label: '목적지의 원래 값', min: 0, max: 1000, step: 1, initial: 0 },
    { name: 'a', label: '첫 입력', min: 0, max: 1000, step: 1, initial: 6 },
    { name: 'b', label: '둘째 입력', min: 0, max: 1000, step: 1, initial: 12 },
  ],
  hint: '두 입력이 같은 칸에 도착합니다. 실수 배열에서 원래 값까지 함께 평균을 내는 경우와 새 입력만 평균을 내는 경우를 비교합니다.',
  choices: [
    { label: '원래 값 9', set: { base: 9, a: 6, b: 12 } },
    { label: '원래 값 18', set: { base: 18, a: 6, b: 12 } },
    { label: '같은 값 두 번', set: { base: 0, a: 6, b: 6 } },
  ],
  labels: ['원래 값 포함', '새 입력만'],
  note: '계산한 평균은 소수점 아래 두 자리까지 표시합니다. 두 경우 모두 새 값을 받지 않은 칸은 바뀌지 않습니다.',
  calculate({ base, a, b }) {
    const first = (base + a + b) / 3;
    const second = (a + b) / 2;
    const left = fmt(first);
    const right = fmt(second);
    return {
      title: base * 2 === a + b ? '두 평균이 같습니다' : base * 2 < a + b ? '원래 값을 넣으면 평균이 낮아집니다' : '원래 값을 넣으면 평균이 높아집니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '세 값', value: left, amount: first },
        { label: '두 값', value: right, amount: second, highlight: true },
      ],
      detail: '세 값의 평균은 ' + fmt(base + a + b) + ' ÷ 3입니다. 새 입력만 쓰면 ' + fmt(a + b) + ' ÷ 2가 됩니다.',
    };
  },
};

export const chunkTouch: Plan = {
  id: 'chunk-touch',
  title: '읽기 구간과 청크 수 계산기',
  fields: [
    { name: 'start', label: '첫 행 번호', min: 0, max: 4095, step: 1, initial: 9 },
    { name: 'count', label: '읽을 행 수', min: 1, max: 4096, step: 1, initial: 8 },
  ],
  hint: '0번부터 4,095번까지 각 행의 크기는 4 KiB입니다. 8행씩 한 청크에 담았고 청크 전체의 압축을 처음 푼다고 가정합니다.',
  choices: [
    { label: '경계에서 시작', set: { start: 8, count: 8 } },
    { label: '한 행만 요청', set: { start: 9, count: 1 } },
    { label: '경계 양쪽 한 행씩', set: { start: 7, count: 2 } },
  ],
  labels: ['요청한 크기', '압축을 풀 크기'],
  note: '막대는 요청한 행과 해당 청크 전체의 논리 크기입니다. 압축 파일에서 실제로 읽을 바이트 수는 달라질 수 있습니다.',
  calculate({ start, count }) {
    const end = start + count - 1;
    const valid = end < 4096;
    const beginChunk = Math.floor(start / 8);
    const endChunk = Math.floor(end / 8);
    const chunks = endChunk - beginChunk + 1;
    const extra = chunks * 8 - count;
    const range = count === 1 ? fmt(start) + '번 행을 읽습니다.' : fmt(start) + '번부터 ' + fmt(end) + '번까지 읽습니다.';
    const padding = extra ? '요청한 행 외에 ' + fmt(extra) + '행도 함께 풉니다.' : '요청한 행만 풉니다.';
    const kib = (x: number) => fmt(x) + ' KiB';
    const first = count * 4;
    const second = valid ? chunks * 32 : 0;
    const left = kib(first);
    const right = valid ? kib(second) : '입력 확인';
    return {
      title: valid ? '청크 ' + fmt(chunks) + '개의 압축을 풉니다' : '마지막 행이 배열 범위를 넘습니다',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '요청', value: left, amount: first },
        { label: '청크 전체', value: right, amount: second, highlight: true },
      ],
      detail: valid ? range + ' ' + padding
        : '현재 위치에서 읽을 수 있는 행 수는 최대 ' + fmt(4096 - start) + '개입니다.',
    };
  },
};

export const updatePartition: Plan = {
  id: 'update-partition',
  title: '교체 대상 복제본 계산기',
  fields: [
    { name: 'replicas', label: '복제본 수', min: 1, max: 1000, step: 1, initial: 5 },
    { name: 'cut', label: '교체 경계 번호', min: 0, max: 1000, step: 1, initial: 3 },
  ],
  hint: '번호는 0부터 시작하고 모든 파드가 이전 버전입니다. StatefulSet에서 경계 번호 이상인 파드에 새 양식을 적용합니다.',
  choices: [
    { label: '한 개만 교체', set: { replicas: 5, cut: 4 } },
    { label: '모두 교체', set: { replicas: 5, cut: 0 } },
    { label: '이전 버전 유지', set: { replicas: 5, cut: 5 } },
  ],
  labels: ['교체 대상', '이전판 유지'],
  note: '교체할 파드 수와 이전판을 유지할 파드 수를 비교합니다. 동시에 중단되는 수와 필요한 GPU 수는 따로 확인합니다.',
  calculate({ replicas, cut }) {
    const pods = (n: number) => fmt(n) + '개';
    const first = Math.max(0, replicas - cut);
    const second = replicas - first;
    const left = pods(first);
    const right = pods(second);
    return {
      title: !first ? '교체할 파드가 없습니다' : first === 1 ? fmt(cut) + '번만 교체합니다'
        : fmt(replicas - 1) + '번부터 ' + fmt(cut) + '번까지 교체합니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '교체', value: left, amount: first },
        { label: '유지', value: right, amount: second, highlight: true },
      ],
      detail: '마지막 번호는 ' + fmt(replicas - 1) + '번입니다. ' + (!first ? '경계가 마지막 번호보다 큽니다.'
        : '기본 순서에서는 큰 번호부터 교체하고 다음 파드로 넘어가기 전에 준비를 기다립니다.'),
    };
  },
};
