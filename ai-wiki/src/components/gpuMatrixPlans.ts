import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const cells = (n: number) => fmt(n) + '칸';
const bytes = (n: number) => fmt(n) + ' B';
const seconds = (n: number) => fmt(n) + '초';
const percent = (n: number) => n > 0 && n < 0.005 ? '0.01% 미만' : fmt(n) + '%';

export const convGrid: Plan = {
  id: 'conv-grid',
  title: '합성곱 출력 격자 계산기',
  fields: [
    { name: 'side', label: '입력 한 변 (칸)', min: 1, max: 8192, step: 1, initial: 224 },
    { name: 'filter', label: '필터 한 변 (칸)', min: 1, max: 31, step: 1, initial: 3 },
    { name: 'stride', label: '이동 폭 (칸)', min: 1, max: 64, step: 1, initial: 2 },
    { name: 'pad', label: '한쪽 여백 (칸)', min: 0, max: 64, step: 1, initial: 1 },
    { name: 'dilation', label: '원소 간격 (칸)', min: 1, max: 32, step: 1, initial: 1 },
  ],
  hint: '가로와 세로에 같은 조건을 적용합니다. 입력의 네 변 바깥을 0으로 채우고 필터 전체가 들어가는 자리만 셉니다.',
  choices: [
    { label: '입력 225칸', set: { side: 225 } },
    { label: '한 칸씩 이동', set: { stride: 1 } },
    { label: '작은 입력', set: { side: 2, filter: 3, pad: 0 } },
  ],
  labels: ['출력 한 변', '한 채널의 위치 수'],
  note: '출력 채널 한 개의 위치를 셉니다. 배치 크기와 채널 수, 연산 중간에 쓰는 공간은 별도로 계산합니다.',
  calculate({ side, filter, stride, pad, dilation }) {
    const length = side + 2 * pad;
    const span = (filter - 1) * dilation + 1;
    const fits = length >= span;
    const out = fits ? Math.floor((length - span) / stride) + 1 : 0;
    return {
      title: fits ? '출력 격자는 ' + fmt(out) + ' × ' + fmt(out) + '입니다' : '필터를 놓기에 ' + cells(span - length) + ' 부족합니다',
      missed: !fits,
      values: fits ? [cells(out), fmt(out * out) + '곳'] : ['계산 불가', '계산 불가'],
      bars: [
        { label: '여백을 더한 길이', value: cells(length), amount: length },
        { label: '필터가 덮는 폭', value: cells(span), amount: span, highlight: true },
      ],
      detail: fits ? '첫 자리를 포함해 한 방향에서 ' + fmt(out) + '곳에 놓을 수 있습니다. 마지막 필터 끝에서 바깥 경계까지 ' +
        cells((length - span) % stride) + ' 남습니다.' :
        '원소 간격을 포함한 필터 폭이 여백까지 더한 길이를 넘습니다. 입력 크기나 필터 조건을 바꿔 보세요.',
    };
  },
};

export const csrBytes: Plan = {
  id: 'csr-bytes',
  title: '행 압축 저장량 계산기',
  fields: [
    { name: 'rows', label: '행 수', min: 1, max: 16384, step: 1, initial: 1024 },
    { name: 'cols', label: '열 수', min: 1, max: 16384, step: 1, initial: 512 },
    { name: 'entries', label: '저장 항목 수', min: 0, max: 268435456, step: 1, initial: 32768 },
  ],
  hint: '값과 열 번호, 행 경계를 각각 4바이트로 둡니다. 한 좌표는 한 번만 기록하며 비어 있는 행도 경계에 포함합니다.',
  choices: [
    { label: '4 B 절약', set: { rows: 1024, cols: 512, entries: 261631 } },
    { label: '4 B 초과', set: { rows: 1024, cols: 512, entries: 261632 } },
    { label: '같은 크기', set: { rows: 3, cols: 4, entries: 4 } },
  ],
  labels: ['전체 배열', '행 압축 배열'],
  note: '배열에 든 바이트 수입니다. 변환 작업 공간과 메모리 정렬 비용은 제외했습니다. 저장 공간이 줄어도 연산이 빨라진다는 보장은 없습니다.',
  calculate({ rows, cols, entries }) {
    const size = rows * cols;
    const full = size * 4;
    const borders = (rows + 1) * 4;
    const valid = entries <= size;
    const packed = entries * 8 + borders;
    const gap = full - packed;
    const short = valid ? bytes(packed) : '계산 불가';
    return {
      title: !valid ? '저장 항목이 전체 칸 수보다 많습니다' : gap === 0 ? '두 배열의 크기가 같습니다' :
        gap > 0 ? '행 압축으로 ' + bytes(gap) + ' 절약합니다' : '행 압축에 ' + bytes(-gap) + ' 더 듭니다',
      missed: !valid || gap < 0,
      values: [bytes(full), short],
      bars: [
        { label: '전체 배열', value: bytes(full), amount: full },
        { label: '행 압축 배열', value: short, amount: valid ? packed : 0, highlight: true },
      ],
      detail: valid ? '값과 열 번호가 각각 ' + bytes(entries * 4) + '이고 행 경계 ' +
        fmt(rows + 1) + '개에 ' + bytes(borders) + '가 필요합니다.' :
        '서로 다른 위치에 저장할 수 있는 항목은 최대 ' + fmt(size) + '개입니다.',
    };
  },
};

export const wallSteps: Plan = {
  id: 'wall-steps',
  title: '제한 시간 안의 학습 단계 계산기',
  fields: [
    { name: 'minutes', label: '실행 한도 (분)', min: 1, max: 10080, step: 1, initial: 42 },
    { name: 'setup', label: '준비 (초)', min: 0, max: 86400, step: 1, initial: 180 },
    { name: 'save', label: '마지막 저장 (초)', min: 0, max: 86400, step: 1, initial: 120 },
    { name: 'buffer', label: '추가 여유 (초)', min: 0, max: 86400, step: 1, initial: 60 },
    { name: 'step', label: '한 단계 (초)', min: 1, max: 86400, step: 1, initial: 45 },
  ],
  hint: '실제로 배정된 한도에서 준비와 마지막 저장, 추가 여유를 먼저 뺍니다. 한 단계에 걸리는 시간은 일정하다고 가정합니다.',
  choices: [
    { label: '단계당 46초', set: { step: 46 } },
    { label: '한도 6분', set: { minutes: 6 } },
    { label: '한도 5분', set: { minutes: 5 } },
  ],
  labels: ['완료 가능한 단계', '단계 배정 뒤 잔여'],
  note: '대기열에서 보낸 시간은 제외합니다. 중간 저장이나 실행 속도 변화가 있다면 시간을 따로 배정해야 합니다.',
  calculate({ minutes, setup, save, buffer, step }) {
    const total = minutes * 60;
    const reserved = setup + save + buffer;
    const budget = total - reserved;
    const steps = Math.floor(Math.max(0, budget) / step);
    const used = step * steps;
    const rest = budget - used;
    return {
      title: budget < 0 ? '고정 시간만으로 ' + seconds(-budget) + ' 초과합니다' :
        steps ? '온전한 ' + fmt(steps) + '단계를 마칠 수 있습니다' : '한 단계도 마칠 수 없습니다',
      missed: !steps,
      values: [fmt(steps) + '단계', rest < 0 ? '계산 불가' : seconds(rest)],
      bars: [
        { label: '실행 한도', value: seconds(total), amount: total },
        { label: '고정 시간과 학습', value: seconds(reserved + used), amount: reserved + used, highlight: true },
      ],
      detail: budget < 0 ? '실행 한도는 ' + seconds(total) + '이고 학습을 시작하기 전에 확보해야 할 시간은 ' + seconds(reserved) + '입니다.' :
        '학습에 쓸 수 있는 ' + seconds(budget) + ' 중 ' + seconds(used) + '를 배정했습니다. 한 단계를 더 넣으려면 ' +
        seconds(step - rest) + ' 더 필요합니다.',
    };
  },
};

export const cpuTicks: Plan = {
  id: 'cpu-ticks',
  title: '프로세스 CPU 사용률 계산기',
  fields: [
    { name: 'user', label: '사용자 시간 증가 (틱)', min: 0, max: 10000000, step: 1, initial: 750 },
    { name: 'kernel', label: '커널 시간 증가 (틱)', min: 0, max: 10000000, step: 1, initial: 250 },
    { name: 'hz', label: '초당 틱 수', min: 1, max: 10000, step: 1, initial: 100 },
    { name: 'elapsed', label: '경과 시간 (초)', min: 1, max: 86400, step: 1, initial: 4 },
    { name: 'cpus', label: '논리 CPU 수', min: 1, max: 4096, step: 1, initial: 8 },
  ],
  hint: '동일 프로세스의 모든 스레드를 합산한 두 시점의 차이를 씁니다. 같은 구간에 온라인 상태인 논리 CPU 수가 일정하다고 가정합니다.',
  choices: [
    { label: 'CPU 4개', set: { cpus: 4 } },
    { label: '두 배 긴 구간', set: { elapsed: 8 } },
    { label: '실행 시간 없음', set: { user: 0, kernel: 0 } },
  ],
  labels: ['CPU 한 개 기준', '전체 기준'],
  note: '사용률은 소수 둘째 자리까지 반올림하며 양수가 0으로 보일 때는 0.01% 미만으로 표시합니다. 자식 프로세스는 제외하고 게스트 시간은 다시 더하지 않습니다. 컨테이너에 허용된 몫은 따로 확인하세요.',
  calculate({ user, kernel, hz, elapsed, cpus }) {
    const ticks = user + kernel;
    const one = hz * elapsed;
    const all = one * cpus;
    const unitRate = ticks * 100 / one;
    const totalRate = ticks * 100 / all;
    const inconsistent = ticks > all;
    return {
      title: inconsistent ? '전체 CPU 시간을 넘었습니다' :
        ticks > one ? '한 개 기준으로 100%를 넘습니다' : '한 개 기준으로 ' + percent(unitRate) + '입니다',
      missed: inconsistent,
      values: [percent(unitRate), percent(totalRate)],
      bars: [
        { label: '한 개 기준', value: percent(unitRate), amount: unitRate },
        { label: '전체 기준', value: percent(totalRate), amount: totalRate, highlight: true },
      ],
      detail: '관측한 ' + seconds(elapsed) + ' 동안 프로세스의 CPU 시간은 ' + fmt(ticks) + '틱이고 전체 용량은 ' +
        fmt(all) + '틱입니다. ' + (inconsistent ? '측정 구간, 틱 단위, CPU 수와 중복 집계를 확인하세요.' :
        '전체 기준의 분모는 한 개 기준의 ' + fmt(cpus) + '배입니다.'),
    };
  },
};
