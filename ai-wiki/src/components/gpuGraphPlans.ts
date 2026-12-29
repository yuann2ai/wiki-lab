import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const count = (n: number) => fmt(n) + '개';
const bytes = (n: number) => fmt(n) + ' B';
const rate = (n: number) => fmt(n) + '건/초';

export const neighborFanout: Plan = {
  id: 'neighbor-fanout',
  title: '두 단계 이웃 수 계산기',
  fields: [
    { name: 'seeds', label: '시작점 수', min: 1, max: 4096, step: 1, initial: 64 },
    { name: 'first', label: '첫 단계 이웃 수', min: 0, max: 64, step: 1, initial: 10 },
    { name: 'second', label: '둘째 단계 이웃 수', min: 0, max: 64, step: 1, initial: 5 },
    { name: 'features', label: '점당 특징 수', min: 1, max: 4096, step: 1, initial: 128 },
  ],
  hint: '시작점에서 두 번 이웃을 따라갑니다. 각 단계에 적은 수만큼 이웃을 뽑을 수 있고 서로 겹치지 않는 경우를 셉니다.',
  choices: [
    { label: '둘째 이웃 10개', set: { second: 10 } },
    { label: '한 단계만', set: { second: 0 } },
    { label: '시작점 128개', set: { seeds: 128 } },
  ],
  labels: ['시작점 포함', '전체 특징 크기'],
  note: '점마다 특징을 한 벌씩 저장하고 값마다 4바이트를 씁니다. 실제 점 수는 이웃의 부족이나 중복으로 줄 수 있습니다. 연결과 중간값은 제외합니다.',
  calculate({ seeds, first, second, features }) {
    const near = seeds * first;
    const far = near * second;
    const nodes = seeds + near + far;
    const size = nodes * features * 4;
    return {
      title: '읽을 점은 최대 ' + count(nodes) + '입니다',
      missed: false,
      values: [count(nodes), bytes(size)],
      bars: [
        { label: '한 단계까지 누적', value: count(seeds + near), amount: seeds + near },
        { label: '두 단계까지 누적', value: count(nodes), amount: nodes, highlight: true },
      ],
      detail: '시작점 ' + count(seeds) + '에 첫 단계 ' + count(near) + ', 둘째 단계 ' + count(far) +
        '를 더했습니다. 점 하나의 특징은 ' + bytes(features * 4) + '입니다.',
    };
  },
};

export const jacobianSize: Plan = {
  id: 'jacobian-size',
  title: '변화율 표의 크기 계산기',
  fields: [
    { name: 'inputs', label: '입력 수', min: 1, max: 131072, step: 1, initial: 4096 },
    { name: 'outputs', label: '출력 수', min: 1, max: 65536, step: 1, initial: 1024 },
  ],
  hint: '입력과 출력의 모든 쌍에 대해 편미분을 저장하는 경우와 출력에 가중치를 한 번 주어 입력별 변화율을 구하는 경우를 비교합니다.',
  choices: [
    { label: '출력 한 개', set: { outputs: 1 } },
    { label: '출력 2,048개', set: { outputs: 2048 } },
    { label: '작은 표', set: { inputs: 3, outputs: 2 } },
  ],
  labels: ['야코비 행렬', '벡터 한 개'],
  note: '결과를 FP32로 저장한다고 가정합니다. 한 벡터로는 일반적으로 행렬의 모든 행을 복원할 수 없습니다. 미분 도중 쓰는 메모리는 별도입니다.',
  calculate({ inputs, outputs }) {
    const entries = outputs * inputs;
    const matrix = entries * 4;
    const vector = inputs * 4;
    return {
      title: outputs === 1 ? '두 결과의 크기가 같습니다' : '행렬의 크기는 벡터의 ' + fmt(outputs) + '배입니다',
      missed: false,
      values: [bytes(matrix), bytes(vector)],
      bars: [
        { label: '모든 편미분', value: bytes(matrix), amount: matrix },
        { label: '가중합의 기울기', value: bytes(vector), amount: vector, highlight: true },
      ],
      detail: '행렬은 ' + fmt(outputs) + '행 ' + fmt(inputs) + '열로 ' + fmt(entries) +
        '칸입니다. 출력에 가중치를 주고 더한 값의 기울기에는 ' + fmt(inputs) + '칸이 필요합니다.',
    };
  },
};

export const drainLag: Plan = {
  id: 'drain-lag',
  title: '밀린 추론 요청 처리 시간 계산기',
  fields: [
    { name: 'queue', label: '밀린 요청 (건)', min: 0, max: 10000000, step: 1, initial: 18000 },
    { name: 'incoming', label: '새 요청 (건/초)', min: 0, max: 100000, step: 1, initial: 240 },
    { name: 'capacity', label: '완료 능력 (건/초)', min: 0, max: 100000, step: 1, initial: 300 },
  ],
  hint: '한 대기열에서 유입 속도와 처리 능력이 일정하다고 가정합니다. 끝내야 할 실제 요청 수를 입력하세요.',
  choices: [
    { label: '새 요청 없음', set: { incoming: 0 } },
    { label: '유입과 처리 동일', set: { incoming: 'capacity' } },
    { label: '유입 330건', set: { incoming: 330 } },
  ],
  labels: ['초당 대기량 변화', '밀린 일 해소'],
  note: '연속해서 처리한다고 보고 걸리는 시간을 초 단위로 올립니다. 오프셋 차이는 실제 요청 수와 다를 수 있습니다. 개별 요청의 응답 시간은 따로 잽니다.',
  calculate({ queue, incoming, capacity }) {
    const net = capacity - incoming;
    const seconds = queue === 0 ? 0 : net > 0 ? Math.ceil(queue / net) : null;
    return {
      title: !queue && net < 0 ? '지금은 비었지만 초당 ' + fmt(-net) + '건씩 더 밀립니다' :
        net < 0 ? '초당 ' + fmt(-net) + '건씩 더 밀립니다' :
        !queue ? '밀린 요청이 없습니다' : net === 0 ? '밀린 요청 수가 그대로입니다' :
        fmt(seconds ?? 0) + '초 안에 밀린 일을 끝냅니다',
      missed: net < 0 || seconds === null,
      values: [net < 0 ? fmt(-net) + '건 증가' : net > 0 && queue > 0 ? fmt(net) + '건 감소' : '변화 없음', !queue ? '대기 없음' : seconds === null ? '해소 불가' : fmt(seconds) + '초'],
      bars: [
        { label: '새 요청', value: rate(incoming), amount: incoming },
        { label: '완료 능력', value: rate(capacity), amount: capacity, highlight: true },
      ],
      detail: !queue ? '지금 대기열은 비어 있습니다. ' + (net < 0 ? '바로 다음 순간부터 새 요청이 쌓입니다.' :
        '이 속도라면 새로 들어오는 요청을 모두 처리할 수 있습니다.') :
        net > 0 ? '밀린 요청은 ' + fmt(queue) + '건이고 새 요청을 처리한 뒤 남는 능력은 초당 ' + fmt(net) + '건입니다.' :
        '밀린 일을 줄이려면 완료 능력이 초당 ' + fmt(incoming) + '건을 넘어야 합니다.',
    };
  },
};

export const replicaRatio: Plan = {
  id: 'replica-ratio',
  title: '부하 비율과 복제본 수 계산기',
  fields: [
    { name: 'pods', label: '현재 파드 수', min: 1, max: 1000, step: 1, initial: 6 },
    { name: 'observed', label: '현재 평균 (건)', min: 1, max: 10000, step: 1, initial: 24 },
    { name: 'goal', label: '목표 평균 (건)', min: 1, max: 10000, step: 1, initial: 20 },
  ],
  hint: '모든 파드가 준비됐고 파드별 동시 처리 건수를 빠짐없이 관측했다고 가정합니다. 평균값을 목표와 비교합니다.',
  choices: [
    { label: '평균 21건', set: { observed: 21 } },
    { label: '10% 경계', set: { observed: 22, goal: 20 } },
    { label: '평균 12건', set: { observed: 12 } },
  ],
  labels: ['비율로 구한 수', '허용 오차 적용 후'],
  note: '허용 오차는 양방향 10%입니다. 정수로 곱한 뒤 나누어 올립니다. 실제 제어기는 계산 순서와 소수 오차로 정수 경계에서 한 개 차이가 날 수 있습니다. 상하한과 조정 정책, GPU 여력은 별개입니다.',
  calculate({ pods, observed, goal }) {
    const raw = Math.ceil(pods * observed / goal);
    const close = Math.abs(observed - goal) * 10 <= goal;
    const proposed = close ? pods : raw;
    const diff = proposed - pods;
    return {
      title: diff === 0 ? '파드 ' + count(pods) + '를 유지합니다' :
        '파드 ' + count(proposed) + '를 제안합니다',
      missed: false,
      values: [count(raw), count(proposed)],
      bars: [
        { label: '현재 파드', value: count(pods), amount: pods },
        { label: '계산한 파드', value: count(proposed), amount: proposed, highlight: true },
      ],
      detail: fmt(pods) + ' × ' + fmt(observed) + ' ÷ ' + fmt(goal) + '의 결과를 올리면 ' + count(raw) + '입니다. ' + (close ? '목표에서 벗어난 폭이 10% 이내여서 현재 수를 유지합니다.' :
          '목표에서 벗어난 폭이 10%를 넘으므로 올림한 수를 씁니다.'),
    };
  },
};
