import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const bytes = (n: number) => fmt(n) + ' B';
const area = (n: number) => fmt(n) + '칸';
const speed = (n: number) => n > 0 && n < 0.005 ? '0.01 MiB/s 미만' : fmt(n) + ' MiB/s';
const percent = (num: number, den: number) => {
  if (num > 0 && num * 20000 < den) return '0.01% 미만';
  if (num < den && (den - num) * 20000 <= den) return '99.99% 초과';
  return fmt(num * 100 / den) + '%';
};

export const boxOverlap: Plan = {
  id: 'box-overlap',
  title: '상자 겹침 비율 계산기',
  fields: [
    { name: 'width', label: '상자 너비', min: 1, max: 8192, step: 1, initial: 12 },
    { name: 'height', label: '상자 높이', min: 1, max: 8192, step: 1, initial: 10 },
    { name: 'right', label: '오른쪽 이동', min: 0, max: 8192, step: 1, initial: 6 },
    { name: 'down', label: '아래로 이동', min: 0, max: 8192, step: 1, initial: 0 },
  ],
  hint: '크기가 같은 상자 둘을 모눈 위에 놓고 둘째만 옮깁니다. 너비와 높이, 이동 거리는 모눈 한 변을 단위로 입력하세요.',
  choices: [
    { label: '절반 점수', set: { width: 12, height: 10, right: 4, down: 0 } },
    { label: '완전히 겹침', set: { width: 12, height: 10, right: 0, down: 0 } },
    { label: '모서리만 닿음', set: { width: 12, height: 10, right: 12, down: 10 } },
  ],
  labels: ['겹친 넓이', '겹침 점수'],
  note: '전체로 덮은 넓이는 겹친 부분을 한 번만 셉니다. 겹침 점수는 두 상자가 덮은 넓이에서 겹친 넓이가 차지하는 비율입니다.',
  calculate({ width, height, right, down }) {
    const w = Math.max(0, width - right);
    const h = Math.max(0, height - down);
    const overlap = w * h;
    const union = 2 * width * height - overlap;
    const ratio = percent(overlap, union);
    return {
      title: overlap === 0 ? '겹친 넓이가 없습니다' :
        overlap === union ? '두 상자가 정확히 포개집니다' : '겹침 점수는 ' + ratio + '입니다',
      missed: false,
      values: [area(overlap), ratio],
      bars: [
        { label: '합집합', value: area(union), amount: union },
        { label: '교집합', value: area(overlap), amount: overlap, highlight: true },
      ],
      detail: overlap === 0 ? '두 상자가 떨어져 있거나 테두리만 맞닿아 있습니다. 두 상자가 덮은 넓이는 ' + area(union) + '입니다.' :
        '겹치는 부분은 가로 ' + fmt(w) + ', 세로 ' + fmt(h) + '입니다. 겹친 넓이 ' + area(overlap) +
        '을 두 상자가 덮은 ' + area(union) + '으로 나눕니다.',
    };
  },
};

export const expandHidden: Plan = {
  id: 'expand-hidden',
  title: '중간층 배열 크기 계산기',
  fields: [
    { name: 'batch', label: '문장 수', min: 1, max: 256, step: 1, initial: 8 },
    { name: 'length', label: '문장당 자리 수', min: 1, max: 32768, step: 1, initial: 2048 },
    { name: 'inputWidth', label: '입력 너비', min: 1, max: 65536, step: 1, initial: 4096 },
    { name: 'middle', label: '중간 너비', min: 1, max: 65536, step: 1, initial: 16384 },
  ],
  hint: '모든 문장의 길이를 같게 맞추고 한 값에 2바이트씩 씁니다. 입력과 중간 배열을 동시에 보관할 때의 크기입니다.',
  choices: [
    { label: '문장당 1,024자리', set: { length: 1024 } },
    { label: '중간 너비 8,192', set: { middle: 8192 } },
    { label: '문장 한 개', set: { batch: 1 } },
  ],
  labels: ['입력 배열', '중간 배열'],
  note: '가중치, 기울기, 연산용 임시 공간은 따로 계산합니다. 1 MiB는 1,048,576바이트입니다.',
  calculate({ batch, length, inputWidth, middle }) {
    const positions = batch * length;
    const before = positions * inputWidth * 2;
    const hidden = positions * middle * 2;
    const sum = before + hidden;
    const space = sum < 1048576 ? bytes(sum) : (sum * 100 % 1048576 === 0 ? '' : '약 ') + fmt(sum / 1048576) + ' MiB';
    return {
      title: '두 배열을 합치면 ' + space + '입니다',
      missed: false,
      values: [bytes(before), bytes(hidden)],
      bars: [
        { label: '입력 배열', value: bytes(before), amount: before },
        { label: '중간 배열', value: bytes(hidden), amount: hidden, highlight: true },
      ],
      detail: '총 ' + fmt(positions) + '자리 각각에 입력은 ' + fmt(inputWidth) +
        '개, 중간층은 ' + fmt(middle) + '개의 값을 둡니다. 두 배열은 합쳐서 ' + bytes(sum) + '입니다.',
    };
  },
};

export const sessionSlots: Plan = {
  id: 'session-slots',
  title: 'NFS 동시 요청의 처리량 계산기',
  fields: [
    { name: 'payload', label: '응답당 데이터 (KiB)', min: 1, max: 1024, step: 1, initial: 256 },
    { name: 'ms', label: '평균 점유 시간 (ms)', min: 1, max: 500, step: 1, initial: 4 },
    { name: 'slots', label: '읽기에 쓸 슬롯 수', min: 1, max: 512, step: 1, initial: 8 },
    { name: 'capacity', label: '전송 한도 (MiB/s)', min: 1, max: 100000, step: 1, initial: 700 },
  ],
  hint: '각 슬롯에서 한 요청이 끝나면 즉시 다음 읽기를 시작합니다. 요청마다 같은 크기의 데이터를 받아 빈틈 없이 처리하는 경우를 가정합니다.',
  choices: [
    { label: '슬롯 16개', set: { slots: 16 } },
    { label: '점유 시간 8 ms', set: { ms: 8 } },
    { label: '한도와 같을 때', set: { payload: 256, ms: 4, slots: 8, capacity: 500 } },
  ],
  labels: ['요청 수로 본 속도', '한도까지 고려한 상한'],
  note: '데이터 전송량만 셉니다. 전송 한도에 먼저 닿으면 가정한 동시 요청 수와 점유 시간을 함께 유지하기 어렵습니다. 실제 속도는 더 낮을 수 있습니다.',
  calculate({ payload, ms, slots, capacity }) {
    const calls = slots * 1000 / ms;
    const ideal = slots * 1000 * payload / (ms * 1024);
    const limit = Math.min(ideal, capacity);
    return {
      title: ideal === capacity ? '두 조건의 상한이 같습니다' :
        ideal > capacity ? '전송 한도에 먼저 닿습니다' : '요청 처리 조건이 먼저 제한합니다',
      missed: ideal > capacity,
      values: [speed(ideal), speed(limit)],
      bars: [
        { label: '슬롯 기준', value: speed(ideal), amount: ideal },
        { label: '전송 한도', value: speed(capacity), amount: capacity, highlight: true },
      ],
      detail: '슬롯이 모두 차고 점유 시간이 같다면 초당 ' + fmt(calls) + '건입니다. ' +
        '요청 한 건에서 ' + fmt(payload) + ' KiB를 받는다고 놓고 전송 한도와 비교했습니다.',
    };
  },
};

export const sloFraction: Plan = {
  id: 'slo-fraction',
  title: '목표 시간 안의 완료율 계산기',
  fields: [
    { name: 'total', label: '완료한 요청 수', min: 0, max: 10000000, step: 1, initial: 10000 },
    { name: 'onTime', label: '300 ms 이내 완료', min: 0, max: 10000000, step: 1, initial: 9920 },
    { name: 'target', label: '목표 비율 (%)', min: 1, max: 100, step: 1, initial: 99 },
  ],
  hint: '같은 기간에 끝난 요청만 셉니다. 정확히 300밀리초 걸린 요청은 목표 시간 안에 듭니다. 목표 비율은 정수로 입력하세요.',
  choices: [
    { label: '목표에 맞춤', set: { total: 10000, onTime: 9900, target: 99 } },
    { label: '한 건 부족', set: { total: 10000, onTime: 9899, target: 99 } },
    { label: '관측 없음', set: { total: 0, onTime: 0, target: 99 } },
  ],
  labels: ['시간 안의 비율', '시간을 넘긴 요청'],
  note: '판정에는 실제 건수를 씁니다. 목표에 한 건 모자라도 반올림한 비율이 목표와 같아 보일 수 있습니다. 전체 건수가 바뀌면 필요한 최소 건수도 달라집니다.',
  calculate({ total, onTime, target }) {
    const invalid = onTime > total;
    const ready = total > 0 && !invalid;
    const needed = Math.ceil(total * target / 100);
    const spare = onTime - needed;
    const count = (n: number) => fmt(n) + '건';
    return {
      title: invalid ? '시간 안의 건수가 전체보다 많습니다' :
        !total ? '완료 기록이 없어 판정을 보류합니다' :
        spare < 0 ? '목표에 ' + count(-spare) + ' 부족합니다' :
        !spare ? '필요한 건수와 정확히 같습니다' : '필요한 건수보다 ' + count(spare) + ' 많습니다',
      missed: !ready || spare < 0,
      values: ready ? [percent(onTime, total), count(total - onTime)] : ['계산 불가', '계산 불가'],
      bars: [
        { label: '필요한 최소 건수', value: count(needed), amount: needed },
        { label: '시간 안에 완료', value: count(onTime), amount: onTime, highlight: true },
      ],
      detail: invalid ? '기간과 대상 서버를 같은 범위로 맞춰 보세요.' : !total ? '건수가 0인 기간에는 비율을 정할 수 없습니다.' :
        '완료 ' + count(total) + ' 중 ' + count(needed) + ' 이상이 시간 안에 끝나야 합니다. ' +
        '시간을 넘어도 되는 요청은 최대 ' + count(total - needed) + '입니다.',
    };
  },
};
