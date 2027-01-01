import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const boostRate: Plan = {
  id: 'boost-rate',
  title: '보정 비율과 새 예측 시간 계산기',
  fields: [
    { name: 'now', label: '현재 예측 초', min: 1, max: 100000, step: 1, initial: 100 },
    { name: 'firstRun', label: '첫 작업 초', min: 1, max: 100000, step: 1, initial: 60 },
    { name: 'nextRun', label: '둘째 작업 초', min: 1, max: 100000, step: 1, initial: 80 },
    { name: 'rate', label: '보정 비율 퍼센트', min: 0, max: 100, step: 1, initial: 25 },
  ],
  hint: '한 잎에 들어온 작업 두 개의 현재 예측이 같습니다. 두 작업에 같은 비중을 주고 제곱 오차를 줄입니다.',
  choices: [
    { label: '절반 반영', set: { now: 100, firstRun: 60, nextRun: 80, rate: 50 } },
    { label: '예측 늘리기', set: { now: 40, firstRun: 60, nextRun: 80, rate: 25 } },
    { label: '두 작업 상쇄', set: { now: 70, firstRun: 60, nextRun: 80, rate: 25 } },
  ],
  labels: ['전부 보정한 예측', '비율을 적용한 예측'],
  note: '회귀 나무 한 그루를 더할 때의 계산입니다. 같은 잎 안에서 기존 예측값이 서로 다르다면 작업마다 잔차를 먼저 구해야 합니다.',
  calculate({ now, firstRun, nextRun, rate }) {
    const sum = firstRun + nextRun;
    const first = sum / 2;
    const second = (now * (200 - 2 * rate) + sum * rate) / 200;
    const gap = first - now;
    const left = fmt(first) + '초';
    const right = fmt(second) + '초';
    return {
      title: gap === 0 || rate === 0 ? '현재 예측을 유지합니다' : second < now ? '예상 시간이 짧아집니다' : '예상 시간이 길어집니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '전부', value: left, amount: first },
        { label: '선택 비율', value: right, amount: second, highlight: true },
      ],
      detail: '두 작업의 평균은 ' + left + '입니다. 현재 예측과의 차이 ' + fmt(gap).replace('-', '−') + '초에 ' + fmt(rate) + '%를 적용해 현재 예측에 더합니다.',
    };
  },
};

export const rotateTable: Plan = {
  id: 'rotate-table',
  title: '회전값 표의 크기 계산기',
  fields: [
    { name: 'steps', label: '위치 수', min: 8, max: 1048576, step: 1, initial: 4096 },
    { name: 'pairs', label: '위치당 회전 쌍 수', min: 1, max: 1024, step: 1, initial: 64 },
    { name: 'bytes', label: '값 하나의 바이트 수', min: 2, max: 4, step: 2, initial: 2 },
  ],
  hint: '각 위치에서 쌍마다 사인과 코사인 값을 하나씩 만듭니다. 모든 헤드와 층에서 같은 표를 함께 씁니다.',
  choices: [
    { label: '위치 절반', set: { steps: 2048, pairs: 64, bytes: 2 } },
    { label: '값마다 4바이트', set: { steps: 4096, pairs: 64, bytes: 4 } },
    { label: '쌍 16개', set: { steps: 4096, pairs: 16, bytes: 2 } },
  ],
  labels: ['쌍마다 한 번 저장', '두 자리에 각각 저장'],
  note: '두 번째 표는 같은 값을 두 번 실제로 기록합니다. 같은 저장소를 가리키는 뷰와 다른 경우입니다. 1 KiB는 1,024바이트입니다.',
  calculate({ steps, pairs, bytes }) {
    const entries = steps * pairs * 2;
    const first = entries * bytes / 1024;
    const second = first * 2;
    const left = fmt(first) + ' KiB';
    const right = fmt(second) + ' KiB';
    return {
      title: '작은 표에 값 ' + fmt(entries) + '개를 넣습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '한 번', value: left, amount: first },
        { label: '두 번', value: right, amount: second, highlight: true },
      ],
      detail: '위치마다 사인과 코사인을 합쳐 ' + fmt(2 * pairs) + '개입니다. 두 자리마다 같은 값을 복제하면 필요한 바이트 수가 두 배가 됩니다.',
    };
  },
};

export const packedFloat: Plan = {
  id: 'packed-float',
  title: '실수 점수 묶음의 크기 계산기',
  fields: [
    { name: 'points', label: '점수 개수', min: 1, max: 4096, step: 1, initial: 32 },
    { name: 'field', label: '필드 번호', min: 1, max: 2047, step: 1, initial: 1 },
  ],
  hint: '점수 한 개는 4바이트 실수입니다. 같은 번호의 필드에 점수를 하나씩 적는 방식과 한 번에 묶는 방식을 비교합니다.',
  choices: [
    { label: '점수 31개', set: { points: 31, field: 1 } },
    { label: '필드 16번', set: { points: 32, field: 16 } },
    { label: '점수 한 개', set: { points: 1, field: 1 } },
  ],
  labels: ['하나씩 보낼 때', '묶어서 보낼 때'],
  note: '표식은 필드 번호와 전송 형식을 함께 담습니다. 점수 외의 정보나 메시지 바깥의 전송 비용은 세지 않습니다.',
  calculate({ points, field }) {
    const body = 4 * points;
    const tag = field < 16 ? 1 : 2;
    const size = body < 128 ? 1 : body < 16384 ? 2 : 3;
    const first = body + points * tag;
    const second = body + tag + size;
    const left = fmt(first) + ' B';
    const right = fmt(second) + ' B';
    return {
      title: first === second ? '두 방식의 크기가 같습니다' : '묶으면 ' + fmt(Math.abs(first - second)) + '바이트 ' + (first > second ? '줄어듭니다' : '늘어납니다'),
      missed: false,
      values: [left, right],
      bars: [
        { label: '낱개', value: left, amount: first },
        { label: '묶음', value: right, amount: second, highlight: true },
      ],
      detail: '묶는 경우 표식 ' + tag + '바이트에 길이 ' + size + '바이트와 점수 ' + fmt(body) + '바이트를 더합니다.',
    };
  },
};

export const childOverlap: Plan = {
  id: 'child-overlap',
  title: '하위 구간의 겹침과 남는 시간 계산기',
  fields: [
    { name: 'start', label: '둘째 시작 ms', min: 0, max: 99, step: 1, initial: 40 },
    { name: 'duration', label: '둘째 길이 ms', min: 1, max: 100, step: 1, initial: 50 },
  ],
  hint: '상위 구간은 0 ms에 시작해 100 ms에 끝납니다. 첫 하위 구간은 10 ms부터 60 ms까지입니다. 두 번째 구간도 같은 시계로 잽니다.',
  choices: [
    { label: '완전히 포갬', set: { start: 10, duration: 50 } },
    { label: '끝에서 만남', set: { start: 60, duration: 40 } },
    { label: '앞에서 시작', set: { start: 0, duration: 30 } },
  ],
  labels: ['두 구간이 덮은 시간', '남은 시간'],
  note: '겹치는 부분을 한 번만 셉니다. 남는 시간에 무슨 일을 했는지는 이 두 기록만으로 알 수 없습니다.',
  calculate({ start, duration }) {
    const stop = start + duration;
    const invalid = stop > 100;
    const overlap = Math.max(0, Math.min(60, stop) - Math.max(10, start));
    const first = 50 + duration - overlap;
    const second = 100 - first;
    const left = invalid ? '입력 확인' : fmt(first) + ' ms';
    const right = invalid ? '입력 확인' : fmt(second) + ' ms';
    return {
      title: invalid ? '상위 구간의 끝을 넘었습니다' : overlap ? '두 구간은 ' + fmt(overlap) + ' ms 동안 겹칩니다' : '겹치는 시간이 없습니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '포함', value: left, amount: invalid ? 0 : first },
        { label: '나머지', value: right, amount: invalid ? 0 : second, highlight: true },
      ],
      detail: invalid ? '두 번째 구간의 시작과 길이의 합이 100 ms 이하여야 합니다.' : '두 길이를 더한 ' + fmt(50 + duration) + ' ms에서 겹친 ' + fmt(overlap) + ' ms를 뺍니다. 남은 시간은 상위 구간 100 ms에서 ' + left + '를 뺀 값입니다.',
    };
  },
};
