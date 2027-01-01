import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const residualRank: Plan = {
  id: 'residual-rank',
  title: '예측 구간의 보정 순번 계산기',
  fields: [
    { name: 'samples', label: '보정 표본 수', min: 1, max: 10000, step: 1, initial: 19 },
    { name: 'coverage', label: '목표 포함률(%)', min: 1, max: 99, step: 1, initial: 90 },
  ],
  hint: '절대 오차를 작은 순으로 늘어놓습니다. 가장 작은 오차는 첫 번째입니다.',
  choices: [
    { label: '스무 건', set: { samples: 20, coverage: 90 } },
    { label: '여덟 건', set: { samples: 8, coverage: 90 } },
    { label: '더 높은 목표', set: { samples: 19, coverage: 95 } },
  ],
  labels: ['단순 순번', '보정 순번'],
  note: '보정 순번이 기록 수보다 크면 그 순번의 오차를 고를 수 없습니다. 이 계산은 새 작업에서 실제로 관찰할 포함률을 예측하지 않습니다.',
  calculate({ samples, coverage }) {
    const first = Math.ceil(samples * coverage / 100);
    const second = Math.ceil((samples + 1) * coverage / 100);
    const beyond = second > samples;
    const left = fmt(first) + '번째';
    const right = fmt(second) + '번째';
    return {
      title: beyond ? '보정 순번에 해당하는 오차가 없습니다' : first === second ? '두 순번이 같습니다' : '보정 순번이 한 자리 뒤입니다',
      missed: beyond,
      values: [left, right],
      bars: [
        { label: '단순', value: left, amount: first },
        { label: '보정', value: right, amount: second, highlight: true },
      ],
      detail: '목표는 ' + fmt(coverage) + '%입니다. 오차 ' + fmt(samples) + '개를 정렬해 ' + (beyond ? '놓아도 ' + right + ' 값은 없습니다.' : right + ' 값을 보정에 씁니다.'),
    };
  },
};

export const replayLayers: Plan = {
  id: 'replay-layers',
  title: '다시 실행하는 층 수 계산기',
  fields: [
    { name: 'layers', label: '전체 층 수', min: 1, max: 10000, step: 1, initial: 12 },
    { name: 'parts', label: '구간 수', min: 1, max: 10000, step: 1, initial: 3 },
  ],
  hint: '재진입 방식의 순차 모델 예입니다. 마지막을 제외한 각 구간을 역전파에서 한 번 더 실행합니다.',
  choices: [
    { label: '나머지 있음', set: { layers: 10, parts: 3 } },
    { label: '구간 한 개', set: { layers: 12, parts: 1 } },
    { label: '한 층씩', set: { layers: 12, parts: 12 } },
  ],
  labels: ['첫 실행', '재실행'],
  note: '층마다 계산 시간과 저장할 중간값 크기는 다를 수 있습니다. 층 수만으로 실제 절약한 메모리나 늘어난 시간을 정할 수 없습니다.',
  calculate({ layers, parts }) {
    const invalid = parts > layers;
    const width = Math.floor(layers / parts);
    const first = layers;
    const second = width * (parts - 1);
    const left = invalid ? '입력 확인' : fmt(first) + '개';
    const right = invalid ? '입력 확인' : fmt(second) + '개';
    return {
      title: invalid ? '구간 수를 확인하세요' : '마지막 구간은 ' + fmt(first - second) + '개 층입니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '전체', value: left, amount: invalid ? 0 : first },
        { label: '다시 실행', value: right, amount: invalid ? 0 : second, highlight: true },
      ],
      detail: invalid ? '전체 층 수 이하로 구간 수를 정하세요.' : parts === 1 ? '한 구간이 곧 마지막 구간이라 다시 지나는 층이 없습니다.' : '앞의 ' + fmt(parts - 1) + '개 구간에는 각각 ' + fmt(width) + '개 층이 있습니다. 처음부터 역전파까지 순방향으로 모두 ' + fmt(first + second) + '개 층을 지납니다.',
    };
  },
};

export const indexBytes: Plan = {
  id: 'index-bytes',
  title: '샤드 한 개의 색인 크기 계산기',
  fields: [
    { name: 'rows', label: '행 방향 자리', min: 1, max: 4096, step: 1, initial: 4 },
    { name: 'cols', label: '열 방향 자리', min: 1, max: 4096, step: 1, initial: 8 },
  ],
  hint: '한 샤드 안의 청크 자리 수를 두 방향으로 입력합니다. 각 청크의 실제 길이와 관계없이 한 자리에 16바이트를 씁니다.',
  choices: [
    { label: '두 칸씩', set: { rows: 2, cols: 2 } },
    { label: '한 자리', set: { rows: 1, cols: 1 } },
    { label: '행 방향 두 배', set: { rows: 8, cols: 8 } },
  ],
  labels: ['위치와 길이', '검사값 포함'],
  note: '위치와 길이를 각각 8바이트로 저장하고 색인 전체에 crc32c 검사값 하나를 붙이는 경우입니다. 별도 압축과 청크의 내용은 제외합니다.',
  calculate({ rows, cols }) {
    const slots = rows * cols;
    const first = 16 * slots;
    const second = first + 4;
    const left = fmt(first) + ' B';
    const right = fmt(second) + ' B';
    return {
      title: '청크 자리는 ' + fmt(slots) + '개입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '색인', value: left, amount: first },
        { label: '검사값 포함', value: right, amount: second, highlight: true },
      ],
      detail: '위치와 길이가 각각 ' + fmt(8 * slots) + ' B입니다. 두 값을 합한 ' + left + '에 검사값 4 B를 한 번 더합니다.',
    };
  },
};

export const unitInterval: Plan = {
  id: 'unit-interval',
  title: '올림한 누적값과 구간 쓰기량 계산기',
  fields: [
    { name: 'before', label: '앞 누적값', min: 1, max: 1000000, step: 1, initial: 20 },
    { name: 'after', label: '뒤 누적값', min: 1, max: 1000000, step: 1, initial: 23 },
  ],
  hint: 'NVMe 장치에서 내부 복사 없이 호스트의 일반 쓰기 명령만 집계합니다. 앞뒤 누적값은 512바이트 단위 1,000개마다 올려 기록한 양수입니다.',
  choices: [
    { label: '같은 누적값', set: { before: 20, after: 20 } },
    { label: '한 칸 증가', set: { before: 20, after: 21 } },
    { label: '열 칸 증가', set: { before: 20, after: 30 } },
  ],
  labels: ['최소 쓰기량', '최대 쓰기량'],
  note: '집계 범위가 같고 초기화나 포화가 없는 경우입니다. 512바이트보다 큰 단위로만 쓸 수 있는 장치에서는 가능한 값이 더 제한됩니다.',
  calculate({ before, after }) {
    const invalid = before > after;
    const gap = (after - before) * 1000;
    const first = Math.max(0, gap - 999) * 512;
    const second = (gap + 999) * 512;
    const left = invalid ? '입력 확인' : fmt(first) + ' B';
    const right = invalid ? '입력 확인' : fmt(second) + ' B';
    return {
      title: invalid ? '누적값의 순서를 확인하세요' : gap === 0 ? '값이 같아도 쓴 양이 있을 수 있습니다' : '두 기록의 차이는 ' + fmt(after - before) + '입니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '최소', value: left, amount: invalid ? 0 : first },
        { label: '최대', value: right, amount: invalid ? 0 : second, highlight: true },
      ],
      detail: invalid ? '기록이 작아진 원인을 확인한 뒤 같은 누적 구간에서 읽은 값을 입력하세요.' : '단순 차이는 ' + fmt(gap * 512) + ' B입니다. 양 끝의 올림을 따지면 ' + left + '부터 ' + right + '까지 가능합니다.',
    };
  },
};
