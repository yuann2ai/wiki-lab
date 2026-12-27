import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 6 }).format;
const seconds = (n: number) => fmt(n) + '초';
const times = (n: number) => fmt(n) + '회';
const requests = (n: number) => fmt(n) + '건';

export const expertCapacity: Plan = {
  id: 'expert-capacity',
  title: '전문가별 용량 계산기',
  fields: [
    { name: 'a', label: '전문가 A 배정 횟수', min: 0, max: 10000000, step: 1, initial: 700 },
    { name: 'b', label: '전문가 B 배정 횟수', min: 0, max: 10000000, step: 1, initial: 500 },
    { name: 'c', label: '전문가 C 배정 횟수', min: 0, max: 10000000, step: 1, initial: 450 },
    { name: 'd', label: '전문가 D 배정 횟수', min: 0, max: 10000000, step: 1, initial: 350 },
    { name: 'percent', label: '용량 계수 (%)', min: 1, max: 400, step: 1, initial: 120 },
  ],
  hint: '한 층에서 네 전문가에게 일을 나눠 준 횟수를 넣으세요. 토큰 하나를 두 전문가에게 보내면 각 전문가에게 한 번씩 셉니다.',
  choices: [
    { label: '계수 100%', set: { percent: 100 } },
    { label: '계수 140%', set: { percent: 140 } },
    { label: '각 500회로 균등 배정', set: { a: 500, b: 500, c: 500, d: 500 } },
  ],
  labels: ['전문가별 용량', '초과한 배정 합계'],
  note: '막대는 배정 횟수이고 세로선은 용량입니다. 초과분은 다른 전문가에게 넘기지 않고 제외합니다. 각 전문가의 빈칸까지 고정 크기로 채우는 경우를 가정합니다.',
  calculate({ a, b, c, d, percent }) {
    const loads = [a, b, c, d];
    const total = a + b + c + d;
    const capacity = Math.ceil(total * percent / (loads.length * 100));
    const excess = loads.reduce((sum, n) => sum + Math.max(0, n - capacity), 0);
    const used = total - excess;
    const slots = capacity * loads.length;
    return {
      title: !total ? '배정된 일이 없습니다' :
        excess ? '용량을 넘긴 배정은 ' + times(excess) + '입니다' : '네 전문가가 배정을 모두 처리합니다',
      missed: excess > 0,
      values: [fmt(capacity) + '칸', times(excess)],
      bars: loads.map((n, i) => ({
        label: '전문가 ' + 'ABCD'[i],
        value: times(n) + (n > capacity ? ' · ' + times(n - capacity) + ' 초과' : ''),
        amount: n, target: capacity, highlight: n > capacity,
      })),
      detail: !total ? '한 전문가에게만 일을 배정해 보고, 같은 횟수를 네 곳에 나눴을 때와 비교해 보세요.' :
        '평균 ' + times(total / loads.length) + '에 ' + fmt(percent) + '%를 곱해 올림했습니다. ' +
        '총 ' + times(total) + ' 중 ' + times(used) + '를 처리하고, 준비한 ' + fmt(slots) + '칸 중 ' + fmt(slots - used) + '칸이 빕니다.',
    };
  },
};

export const asyncSave: Plan = {
  id: 'save-wait',
  title: '비동기 저장 대기 시간 계산기',
  fields: [
    { name: 'size', label: '저장본 전체 크기 (GB)', min: 0.1, max: 1000000, step: 0.1, initial: 720 },
    { name: 'speed', label: '전체 쓰기 속도 (GB/s)', min: 0.1, max: 10000, step: 0.1, initial: 6 },
    { name: 'copy', label: '메모리 복사 시간 (초)', min: 0, max: 3600, step: 0.1, initial: 4 },
    { name: 'train', label: '저장 사이 순학습 시간 (초)', min: 0.1, max: 86400, step: 0.1, initial: 100 },
  ],
  hint: '학습을 잠시 멈춰 저장할 상태를 복사합니다. 그 뒤 학습과 쓰기를 함께 진행하되, 앞선 쓰기가 끝나야 다음 복사를 시작합니다.',
  choices: [
    { label: '쓰기 3 GB/s', set: { speed: 3 } },
    { label: '쓰기 7.2 GB/s', set: { speed: 7.2 } },
    { label: '쓰기 8 GB/s', set: { speed: 8 } },
  ],
  labels: ['이전 쓰기 대기', '복사 포함 학습 중단'],
  note: '막대는 한 번의 복사 시작부터 다음 복사 시작까지 걸리는 시간입니다. 학습과 쓰기가 서로 느려지지 않는다고 가정합니다. 마지막 쓰기를 마칠 시간은 별도로 잡으세요.',
  calculate({ size, speed, copy, train }) {
    // Use integral tenths to keep exact ties independent of floating-point rounding.
    const [volume, rate, stage, work] = [size, speed, copy, train].map(x => Math.round(x * 10));
    const difference = 10 * volume - work * rate;
    const write = volume / rate;
    const wait = Math.max(0, difference) / (10 * rate);
    const sync = (stage + work) / 10 + write;
    const asyncPeriod = stage / 10 + Math.max(write, work / 10);
    return {
      title: difference > 0 ? '앞선 쓰기를 ' + seconds(wait) + ' 더 기다립니다' :
        difference === 0 ? '학습과 쓰기가 동시에 끝납니다' : '다음 복사 전에 쓰기가 끝납니다',
      missed: difference > 0,
      values: [seconds(wait), seconds(stage / 10 + wait)],
      bars: [
        { label: '동기 저장', value: seconds(sync), amount: sync },
        { label: '비동기 저장', value: seconds(asyncPeriod), amount: asyncPeriod, highlight: true },
      ],
      detail: '쓰기 시간 ' + seconds(write) + ' 중 ' + seconds(Math.min(write, work / 10)) +
        '가 학습과 겹칩니다. ' + (copy ? '복사하는 ' + seconds(copy) + ' 동안에는 학습이 멈춥니다.' :
          '복사로 인한 중단은 없다고 가정했습니다.'),
    };
  },
};

function memory(bytes: number) {
  if (bytes < 1024) return fmt(bytes) + ' B';
  if (bytes < 2 ** 20) return fmt(bytes / 1024) + ' KiB';
  if (bytes < 10000 * 2 ** 20) return fmt(bytes / 2 ** 20) + ' MiB';
  return fmt(bytes / 2 ** 30) + ' GiB';
}

export const scoreMemory: Plan = {
  id: 'score-memory',
  title: '생성 점수 메모리 계산기',
  fields: [
    { name: 'batch', label: '동시에 처리할 입력 수', min: 1, max: 256, step: 1, initial: 8 },
    { name: 'beams', label: '입력당 빔 수', min: 1, max: 64, step: 1, initial: 4 },
    { name: 'vocab', label: '어휘 크기', min: 1, max: 1000000, step: 1, initial: 128000 },
    { name: 'steps', label: '실제 생성 단계 수', min: 1, max: 131072, step: 1, initial: 128 },
  ],
  hint: '각 단계에서 모든 빔의 어휘 전체 점수를 FP32로 보관합니다. 점수 하나는 4바이트입니다. 최종 답변 개수와 탐색 중 유지한 빔 수를 구분하세요.',
  choices: [
    { label: '빔 1개', set: { beams: 1 } },
    { label: '빔 8개', set: { beams: 8 } },
    { label: '생성 32단계', set: { steps: 32 } },
  ],
  labels: ['한 단계 점수', '전체 단계 점수'],
  note: '모든 단계에서 텐서 모양이 같다고 가정한 점수 데이터의 크기입니다. 모델 가중치, KV 캐시, 연산용 임시 공간, 메모리 할당 여유분은 제외했습니다.',
  calculate({ batch, beams, vocab, steps }) {
    const rows = batch * beams;
    const unit = rows * vocab * 4;
    const total = unit * steps;
    return {
      title: steps === 1 ? '한 단계의 점수만 남습니다' : '모든 점수를 남기면 한 단계의 ' + fmt(steps) + '배입니다',
      missed: false,
      values: [memory(unit), memory(total)],
      bars: [
        { label: '마지막 단계만 보관', value: memory(unit), amount: unit },
        { label: '모든 단계 보관', value: memory(total), amount: total, highlight: true },
      ],
      detail: '한 단계에 ' + fmt(rows) + '행을 만듭니다. 한 행에 담긴 점수 ' + fmt(vocab) + '개의 크기는 ' +
        memory(vocab * 4) + '입니다.' + (steps > 1 ? ' 마지막 단계만 남기면 ' +
          memory(unit * (steps - 1)) + '를 아낍니다.' : ''),
    };
  },
};

export const pollInterval: Plan = {
  id: 'poll-load',
  title: '서버 상태 조회 부하 계산기',
  fields: [
    { name: 'servers', label: '관리하는 서버 수', min: 1, max: 1000000, step: 1, initial: 240 },
    { name: 'calls', label: '서버당 조회 건수', min: 1, max: 10000, step: 1, initial: 6 },
    { name: 'period', label: '조회 주기 (초)', min: 1, max: 86400, step: 1, initial: 60 },
    { name: 'rate', label: '전체 처리량 (건/초)', min: 1, max: 1000000, step: 1, initial: 30 },
  ],
  hint: '서버 한 대의 상태를 한 번 확인하는 데 필요한 요청 수를 넣으세요. 전체 처리량은 관제 시스템이 초당 꾸준히 마칠 수 있는 건수입니다.',
  choices: [
    { label: '30초마다', set: { period: 30 } },
    { label: '48초마다', set: { period: 48 } },
    { label: '2분마다', set: { period: 120 } },
  ],
  labels: ['필요한 처리량', '한 바퀴 최소 시간'],
  note: '요청을 고르게 나누고 일정한 속도로 처리한다고 가정합니다. 재시도나 순간적인 쏠림은 제외했습니다. 같은 센서를 자주 읽어도 센서 자체의 갱신 속도는 바뀌지 않습니다.',
  calculate({ servers, calls, period, rate }) {
    const demand = servers * calls;
    const available = period * rate;
    const slack = available - demand;
    return {
      title: slack < 0 ? '한 바퀴가 주기보다 ' + seconds(-slack / rate) + ' 더 걸립니다' :
        slack === 0 ? '한 주기를 모두 써야 합니다' : '한 바퀴를 마치고 ' + seconds(slack / rate) + ' 남습니다',
      missed: slack < 0,
      values: [fmt(demand / period) + '건/초', seconds(demand / rate)],
      bars: [
        { label: '한 바퀴 조회량', value: requests(demand), amount: demand, highlight: true },
        { label: '한 주기 처리 한도', value: requests(available), amount: available },
      ],
      detail: slack < 0 ? '모든 요청을 대기열에 남기면 주기마다 미처리 요청이 ' + requests(-slack) + '씩 늘어납니다.' :
        slack === 0 ? '여유가 없어 한 건만 재시도해도 다음 주기로 넘어갑니다.' :
          '한 주기에 ' + requests(slack) + '을 더 처리할 수 있습니다. 각 서버에서 읽을 항목이 늘면 서버당 조회 건수도 다시 계산하세요.',
    };
  },
};
