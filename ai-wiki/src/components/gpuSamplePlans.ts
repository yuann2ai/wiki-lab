import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const classMass: Plan = {
  id: 'class-mass',
  title: '종류별 추출 확률 계산기',
  fields: [
    { name: 'good', label: '정상 사진 수', min: 1, max: 100000, step: 1, initial: 90 },
    { name: 'defect', label: '불량 사진 수', min: 1, max: 100000, step: 1, initial: 10 },
    { name: 'weight', label: '불량 한 장의 가중치', min: 1, max: 1000, step: 0.5, initial: 9 },
  ],
  hint: '정상 사진 한 장의 가중치는 1입니다. 같은 종류의 사진에는 같은 가중치를 줍니다.',
  choices: [
    { label: '세 배', set: { good: 90, defect: 10, weight: 3 } },
    { label: '가중치 동일', set: { good: 90, defect: 10, weight: 1 } },
    { label: '불량 한 장', set: { good: 999, defect: 1, weight: 9 } },
  ],
  labels: ['원본 중 불량 비율', '불량 추출 확률'],
  note: '첫 한 장을 뽑을 확률입니다. 매번 사진을 돌려놓으면 이후에도 매번 같은 확률을 씁니다. 묶음에 실제로 들어갈 장수는 달라집니다.',
  calculate({ good, defect, weight }) {
    const mass = defect * weight;
    const first = 100 * defect / (good + defect);
    const second = 100 * mass / (good + mass);
    const left = fraction(defect, good + defect);
    const right = fraction(mass, good + mass);
    return {
      title: mass === good ? '두 종류의 추출 확률이 같습니다' : mass > good ? '불량 사진을 뽑을 가능성이 더 큽니다' : '정상 사진을 뽑을 가능성이 더 큽니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '원본', value: left, amount: first },
        { label: '추출', value: right, amount: second, highlight: true },
      ],
      detail: '정상 쪽 가중치 합은 ' + fmt(good) + ', 불량 쪽은 ' + fmt(mass) + '입니다. 불량 쪽 합을 분자로 놓습니다. 분모는 두 종류의 합인 ' + fmt(good + mass) + '입니다.',
    };
  },
};

export const offsetWarp: Plan = {
  id: 'offset-warp',
  title: '시작 주소와 읽기 구간 수 계산기',
  fields: [
    { name: 'lanes', label: '연속 스레드 수', min: 1, max: 32, step: 1, initial: 32 },
    { name: 'skip', label: '밀린 원소 수', min: 0, max: 7, step: 1, initial: 1 },
  ],
  hint: '각 스레드는 4바이트 원소 하나를 읽고 다음 스레드는 바로 옆 원소를 읽습니다. 32바이트 경계가 원소 0번입니다.',
  choices: [
    { label: '끝 하나 제외', set: { lanes: 31, skip: 1 } },
    { label: '두 원소', set: { lanes: 2, skip: 7 } },
    { label: '한 구간', set: { lanes: 8, skip: 0 } },
  ],
  labels: ['경계부터 읽기', '지정 위치부터 읽기'],
  note: '하나의 워프가 읽기 명령 한 번으로 요청하는 서로 다른 32바이트 구간을 셉니다. 실제 장치 메모리가 보낸 양은 캐시 사용에 따라 달라집니다.',
  calculate({ lanes, skip }) {
    const first = Math.ceil(lanes / 8);
    const last = skip + lanes - 1;
    const second = 1 + Math.floor(last / 8);
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: second > first ? '끝에서 한 구간을 더 건드립니다' : '두 경우에 필요한 구간 수가 같습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '경계', value: left, amount: first },
        { label: '지정 위치', value: right, amount: second, highlight: true },
      ],
      detail: '지정 위치에서 시작하면 ' + fmt(skip) + '번부터 ' + fmt(last) + '번까지 읽습니다. 한 구간에는 여덟 원소가 들어갑니다.',
    };
  },
};

export const queueBound: Plan = {
  id: 'queue-bound',
  title: '대기열과 처리 중인 요청 수 계산기',
  fields: [
    { name: 'capacity', label: '대기열 한도', min: 1, max: 10000, step: 1, initial: 8 },
    { name: 'waiting', label: '대기 건수', min: 0, max: 10000, step: 1, initial: 6 },
    { name: 'active', label: '처리 중인 건수', min: 0, max: 10000, step: 1, initial: 3 },
  ],
  hint: '작업자가 꺼낸 요청은 대기열 밖에 있습니다. 이 예에서 요청은 대기열에 들어가거나 처리 중인 두 상태 중 하나입니다.',
  choices: [
    { label: '가득 참', set: { capacity: 8, waiting: 8, active: 3 } },
    { label: '대기 없음', set: { capacity: 8, waiting: 0, active: 3 } },
    { label: '모두 끝남', set: { capacity: 8, waiting: 0, active: 0 } },
  ],
  labels: ['대기열 빈자리', '아직 끝나지 않은 요청'],
  note: '대기열에 넣으려고 기다리는 제출자는 세지 않습니다. 작업을 끝낸 뒤에는 바로 완료를 기록한다고 가정합니다.',
  calculate({ capacity, waiting, active }) {
    const invalid = waiting > capacity;
    const first = capacity - waiting;
    const second = waiting + active;
    const left = invalid ? '입력 확인' : fmt(first) + '개';
    const right = invalid ? '입력 확인' : fmt(second) + '건';
    return {
      title: invalid ? '대기열 한도를 확인하세요' : first === 0 ? '바로 넣을 자리가 없습니다' : '빈자리가 ' + left + ' 있습니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '빈자리', value: left, amount: invalid ? 0 : first },
        { label: '미완료', value: right, amount: invalid ? 0 : second, highlight: true },
      ],
      detail: invalid ? '대기 건수가 대기열 한도를 넘었습니다.' : '대기 ' + fmt(waiting) + '건에 처리 중인 ' + fmt(active) + '건을 더하면 미완료 요청은 ' + right + '입니다.',
    };
  },
};

export const quotaFit: Plan = {
  id: 'quota-fit',
  title: '남은 할당량과 추가 파드 수 계산기',
  fields: [
    { name: 'gpu', label: '남은 GPU 수', min: 0, max: 10000, step: 1, initial: 7 },
    { name: 'cpu', label: '남은 CPU m', min: 0, max: 1000000, step: 1, initial: 9000 },
    { name: 'one', label: '파드당 GPU 수', min: 1, max: 256, step: 1, initial: 2 },
    { name: 'each', label: '파드당 CPU m', min: 1, max: 100000, step: 1, initial: 4000 },
  ],
  hint: '네임스페이스에 남은 두 요청량을 입력합니다. CPU 한 코어에 해당하는 요청량은 1,000m입니다.',
  choices: [
    { label: '두 한도 일치', set: { gpu: 7, cpu: 12000, one: 2, each: 4000 } },
    { label: 'GPU 부족', set: { gpu: 1, cpu: 9000, one: 2, each: 4000 } },
    { label: 'CPU 충분', set: { gpu: 7, cpu: 30000, one: 2, each: 4000 } },
  ],
  labels: ['GPU 한도 기준', 'CPU 한도 기준'],
  note: '다른 자원과 승인 조건은 모두 충족하고 사용량은 변하지 않는다고 가정합니다. 승인된 파드가 실제로 들어갈 노드는 따로 확인합니다.',
  calculate({ gpu, cpu, one, each }) {
    const first = Math.floor(gpu / one);
    const second = Math.floor(cpu / each);
    const available = Math.min(first, second);
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: available === 0 ? '지금은 파드를 한 개도 더 만들 수 없습니다' : '두 한도 안에서 ' + fmt(available) + '개까지 더 만들 수 있습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: 'GPU', value: left, amount: first },
        { label: 'CPU', value: right, amount: second, highlight: true },
      ],
      detail: available === 0 ? 'GPU와 CPU 중 하나라도 파드 한 개의 요청량에 못 미치면 추가 생성이 거절됩니다.' : '파드 ' + fmt(available) + '개를 더하면 할당량에서 GPU ' + fmt(gpu - available * one) + '개와 CPU ' + fmt(cpu - available * each) + 'm만큼 더 요청할 수 있습니다.',
    };
  },
};
