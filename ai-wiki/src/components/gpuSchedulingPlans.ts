import type { Plan } from './gpuPlans';

const format = new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 8 }).format;
const ms = (value: number) => format(value) + ' ms';

export const quota: Plan = {
  id: 'cpu-budget',
  title: 'CPU 시간 예산 계산기',
  fields: [
    { name: 'period', label: '주기 (ms)', min: 1, max: 1000, step: 1, initial: 100 },
    { name: 'budget', label: '주기당 CPU 시간 (ms)', min: 1, max: 64000, step: 1, initial: 200 },
    { name: 'cpus', label: '허용된 논리 CPU 수', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'threads', label: '계속 바쁜 스레드 수', min: 1, max: 4096, step: 1, initial: 8 },
  ],
  hint: '주기당 CPU 시간은 모든 스레드가 함께 쓰는 양입니다. 스레드 수만 바꿔서 한 주기 안에서 언제 멈추는지 비교해 보세요.',
  choices: [
    { label: '스레드 2개', set: { threads: 2 } },
    { label: '스레드 4개', set: { threads: 4 } },
    { label: '스레드 8개', set: { threads: 8 } },
  ],
  labels: ['한 주기의 평균 사용량', '예산 소진 후 대기'],
  note: '모든 스레드가 주기 시작부터 계속 일할 수 있다고 가정합니다. 다른 작업과의 경쟁, 추가 사용 허용량, 커널의 시간 배분 방식에 따라 실제 제한 시간은 달라집니다.',
  calculate({ period, budget, cpus, threads }) {
    const lanes = Math.min(cpus, threads);
    const demand = lanes * period;
    const used = Math.min(demand, budget);
    const limited = demand > budget;
    const wait = (demand - used) / lanes;
    const active = used / lanes;
    return {
      title: limited ? '다음 주기 전에 CPU 시간을 다 씁니다' : '한 주기 내내 실행할 수 있습니다',
      missed: limited,
      values: [format(used / period) + ' CPU', ms(wait)],
      bars: [
        { label: '한 주기', value: ms(period), amount: period },
        { label: '동시 실행 구간', value: ms(active), amount: active },
        { label: '예산 소진 후 대기 구간', value: ms(wait), amount: wait, highlight: limited },
      ],
      detail: '스레드 ' + format(lanes) + '개의 실행 시간을 합하면 ' + ms(used) + '입니다. ' +
        (limited ? '주기 시작 후 ' + ms(active) + '에 실행이 멈춥니다.' :
          used === budget ? '주기가 끝날 때 예산을 정확히 다 씁니다.' : '주기가 끝날 때 ' + ms(budget - used) + '만큼 남습니다.'),
    };
  },
};

export const overlap: Plan = {
  id: 'copy-overlap',
  title: '데이터 복사와 연산 시간 계산기',
  fields: [
    { name: 'copy', label: '배치당 복사 (ms)', min: 0.01, max: 10000, step: 0.01, initial: 4 },
    { name: 'compute', label: '배치당 연산 (ms)', min: 0.01, max: 10000, step: 0.01, initial: 6 },
    { name: 'batches', label: '배치 수', min: 1, max: 100000, step: 1, initial: 10 },
  ],
  hint: '앞 배치를 연산하는 동안 다음 배치를 GPU로 복사합니다. 첫 배치가 끝나는 시점과 전체 작업이 끝나는 시점을 따로 보세요.',
  choices: [
    { label: '한 배치만', set: { batches: 1 } },
    { label: '복사가 긴 예', set: { copy: 8, compute: 4, batches: 10 } },
    { label: '두 단계가 같은 예', set: { copy: 5, compute: 5, batches: 10 } },
  ],
  labels: ['겹쳐 실행한 전체 시간', '줄어든 시간'],
  note: '고정된 호스트 메모리와 버퍼 두 세트를 쓰고, 서로 다른 배치의 복사와 연산이 간섭 없이 겹친다고 가정합니다. 결과를 호스트로 가져오는 시간과 호출 비용은 제외합니다.',
  calculate({ copy, compute, batches }) {
    // Count hundredths of a millisecond so equal inputs and small differences stay exact.
    const a = Math.round(copy * 100);
    const b = Math.round(compute * 100);
    const first = a + b;
    const interval = Math.max(a, b);
    const serial = batches * first;
    const elapsed = first + (batches - 1) * interval;
    return {
      title: batches === 1 ? '한 배치에서는 두 단계를 겹칠 수 없습니다' :
        a === b ? '두 단계의 시간이 같습니다' : (a > b ? '복사' : '연산') + ' 시간이 배치 완료 간격을 정합니다',
      missed: false,
      values: [ms(elapsed / 100), ms((serial - elapsed) / 100)],
      bars: [
        { label: '차례로 실행', value: ms(serial / 100), amount: serial / 100 },
        { label: '겹쳐 실행', value: ms(elapsed / 100), amount: elapsed / 100, highlight: true },
      ],
      detail: '두 방식 모두 첫 배치는 ' + ms(first / 100) + '에 끝납니다.' +
        (batches === 1 ? '' : ' 겹쳐 실행하면 이후 ' + format(batches - 1) + '개 배치가 ' + ms(interval / 100) + ' 간격으로 끝납니다.'),
    };
  },
};

export const batching: Plan = {
  id: 'batch-wait',
  title: '동적 배칭 대기 시간 계산기',
  fields: [
    { name: 'size', label: '최대 배치 크기', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'gap', label: '요청 도착 간격 (ms)', min: 0.01, max: 1000, step: 0.01, initial: 2 },
    { name: 'delay', label: '최대 대기 시간 (ms)', min: 0, max: 10000, step: 0.01, initial: 11 },
  ],
  hint: '시각 0부터 같은 모양의 요청이 한 건씩 일정한 간격으로 옵니다. 첫 배치가 출발할 때 몇 건이 모였는지 살펴보세요.',
  choices: [
    { label: '바로 실행', set: { delay: 0 } },
    { label: '최대 5 ms', set: { delay: 5 } },
    { label: '최대 15 ms', set: { delay: 15 } },
  ],
  labels: ['첫 배치 요청 수', '첫 배치 평균 대기'],
  note: '빈 인스턴스가 있고 선호 배치 크기를 지정하지 않은 예입니다. 도착과 기한이 겹치면 도착을 먼저 셉니다. 인스턴스를 기다리는 시간과 추론 실행 시간은 제외합니다.',
  calculate({ size, gap, delay }) {
    const spacing = Math.round(gap * 100);
    const limit = Math.round(delay * 100);
    const fill = (size - 1) * spacing;
    const dispatch = Math.min(limit, fill);
    const count = 1 + Math.floor(dispatch / spacing);
    const last = (count - 1) * spacing;
    const mean = (2 * dispatch - last) / 200;
    return {
      title: fill < limit ? '대기 기한 전에 최대 크기에 도달합니다' :
        fill === limit ? '대기 기한에 최대 크기가 됩니다' : '최대 크기가 되기 전에 대기가 끝납니다',
      missed: false,
      values: [format(count) + '건', ms(mean)],
      bars: [
        { label: '첫 요청 대기', value: ms(dispatch / 100), amount: dispatch / 100 },
        { label: '평균 대기', value: ms(mean), amount: mean, highlight: true },
        { label: '마지막 요청 대기', value: ms((dispatch - last) / 100), amount: (dispatch - last) / 100 },
      ],
      detail: '첫 배치는 ' + ms(dispatch / 100) + '에 출발합니다. ' +
        (count === 1 ? '첫 요청만 포함됩니다.' : '이 배치의 마지막 요청은 ' + ms(last / 100) + '에 도착합니다.'),
    };
  },
};
