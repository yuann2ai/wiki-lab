import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const count = (n: number) => fmt(n) + '개';
const avg = (n: number) => fmt(n) + '장';

export const parallelRollout: Plan = {
  id: 'parallel-rollout',
  title: '병렬 환경의 경험 수 계산기',
  fields: [
    { name: 'envs', label: '병렬 환경 수', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'steps', label: '환경당 전이 수', min: 1, max: 8192, step: 1, initial: 256 },
    { name: 'batch', label: '묶음당 기록 수', min: 1, max: 8192, step: 1, initial: 64 },
    { name: 'epochs', label: '학습 바퀴 수', min: 1, max: 64, step: 1, initial: 4 },
  ],
  hint: '환경에서 모은 기록을 매 바퀴 한 번씩 사용합니다. 마지막 묶음이 작아도 버리지 않습니다.',
  choices: [
    { label: '환경 16개', set: { envs: 16 } },
    { label: '한 바퀴만', set: { epochs: 1 } },
    { label: '작은 마지막 묶음', set: { envs: 8, steps: 256, batch: 100 } },
  ],
  labels: ['새 경험', '학습 묶음 수'],
  note: '초기화만 한 호출은 제외합니다. 실제 가중치 갱신 횟수는 기울기를 모으는 방법과 중단 조건에 따라 달라집니다.',
  calculate({ envs, steps, batch, epochs }) {
    const fresh = envs * steps;
    const used = fresh * epochs;
    const groups = Math.ceil(fresh / batch);
    const tail = fresh % batch || batch;
    return {
      title: '학습에 누적 ' + fmt(used) + '건을 사용합니다',
      missed: false,
      values: [fmt(fresh) + '건', count(groups * epochs)],
      bars: [
        { label: '모은 기록', value: fmt(fresh) + '건', amount: fresh },
        { label: '반복 사용한 합계', value: fmt(used) + '건', amount: used, highlight: true },
      ],
      detail: '한 바퀴당 ' + fmt(groups) + '묶음이 나오고 마지막 묶음에는 ' + fmt(tail) +
        '건이 들어갑니다. 전체를 ' + fmt(epochs) + '번 반복합니다.',
    };
  },
};

export const adapterRank: Plan = {
  id: 'adapter-rank',
  title: '층별 LoRA 예산 계산기',
  fields: [
    { name: 'n1', label: '앞쪽 층 수', min: 1, max: 256, step: 1, initial: 32 },
    { name: 'r1', label: '앞쪽 랭크', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'n2', label: '뒤쪽 층 수', min: 1, max: 256, step: 1, initial: 8 },
    { name: 'r2', label: '뒤쪽 랭크', min: 1, max: 1024, step: 1, initial: 4 },
  ],
  hint: '입력 너비는 모두 4,096입니다. 출력 너비가 4,096인 앞쪽 층과 11,008인 뒤쪽 층에 각각 LoRA 행렬 두 개씩 붙입니다.',
  choices: [
    { label: '양쪽 랭크 8', set: { r1: 8, r2: 8 } },
    { label: '앞쪽 랭크 4', set: { r1: 4 } },
    { label: '한 층씩 비교', set: { n1: 1, n2: 1, r1: 1, r2: 1 } },
  ],
  labels: ['학습할 값의 수', '가중치 저장량'],
  note: '기반 가중치를 고정하고 어댑터의 두 행렬만 값당 2바이트로 저장합니다. 기울기, 최적화 상태, 편향, 저장 형식의 부가 정보는 제외합니다.',
  calculate({ n1, r1, n2, r2 }) {
    const first = n1 * r1 * (4096 + 4096);
    const second = n2 * r2 * (4096 + 11008);
    const sum = first + second;
    return {
      title: 'LoRA로 학습하는 값은 ' + count(sum) + '입니다',
      missed: false,
      values: [count(sum), fmt(sum * 2) + ' B'],
      bars: [
        { label: '앞쪽 층 전체', value: count(first), amount: first },
        { label: '뒤쪽 층 전체', value: count(second), amount: second, highlight: true },
      ],
      detail: '한쪽의 모든 층에서 랭크를 1씩 올릴 때 늘어나는 값은 앞쪽에서 ' + count(n1 * 8192) +
        ', 뒤쪽에서 ' + count(n2 * 15104) + '입니다.',
    };
  },
};

export const countUnits: Plan = {
  id: 'count-units',
  title: '추론 요청과 실행당 입력 수 계산기',
  fields: [
    { name: 'requests', label: '성공 요청 수', min: 1, max: 1000000, step: 1, initial: 4 },
    { name: 'images', label: '입력 사진 수', min: 1, max: 10000000, step: 1, initial: 10 },
    { name: 'runs', label: '모델 실행 수', min: 1, max: 1000000, step: 1, initial: 2 },
  ],
  hint: '같은 모델 버전에서 같은 기간에 완료한 값입니다. 요청마다 사진이 한 장 이상이며 한 요청을 나누어 실행하지 않습니다. 계산기에서는 실행당 사진 수에 상한을 두지 않습니다.',
  choices: [
    { label: '총 4회 실행', set: { runs: 4 } },
    { label: '전부 한 번에', set: { runs: 1 } },
    { label: '한 요청에 한 장', set: { images: 'requests' } },
  ],
  labels: ['요청당 평균', '실행당 평균'],
  note: '캐시 적중과 실패, 재시도, 집계 도중의 초기화가 없는 경우입니다. 평균은 소수 둘째 자리까지 표시합니다. 입력 수의 평균으로 처리 시간을 알 수는 없습니다.',
  calculate({ requests, images, runs }) {
    const ok = images >= requests && requests >= runs;
    const client = ok ? images / requests : 0;
    const model = ok ? images / runs : 0;
    return {
      title: images < requests ? '사진 수가 요청 수보다 적습니다' :
        requests < runs ? '실행 수가 요청 수보다 많습니다' : '실행당 평균 ' + avg(model) + '을 처리했습니다',
      missed: !ok,
      values: ok ? [avg(client), avg(model)] : ['계산 불가', '계산 불가'],
      bars: [
        { label: '요청 한 건', value: ok ? avg(client) : '계산 불가', amount: client },
        { label: '실행 한 번', value: ok ? avg(model) : '계산 불가', amount: model, highlight: true },
      ],
      detail: ok ? '요청 ' + fmt(requests) + '건을 모델 실행 ' + fmt(runs) + '회로 처리했습니다. 한 번에 평균 ' +
        fmt(requests / runs) + '건을 묶었습니다.' : '실행 수, 성공 요청 수, 사진 수 순으로 같거나 커야 합니다. 같은 기간의 기록인지 확인하세요.',
    };
  },
};

export const bypassMix: Plan = {
  id: 'bypass-mix',
  title: '찬 공기가 섞이는 비율 계산기',
  fields: [
    { name: 'cold', label: '찬 공기 온도 (°C)', min: 1, max: 60, step: 1, initial: 20 },
    { name: 'hot', label: '서버 배기 온도 (°C)', min: 1, max: 80, step: 1, initial: 35 },
    { name: 'mixed', label: '섞인 뒤 온도 (°C)', min: 1, max: 80, step: 1, initial: 32 },
  ],
  hint: '서로 온도가 다른 공기 두 흐름만 고려합니다. 섞인 뒤의 온도가 어느 한쪽과 같다면 다른 쪽의 비율은 0%입니다.',
  choices: [
    { label: '섞인 뒤 29도', set: { mixed: 29 } },
    { label: '찬 공기 없음', set: { mixed: 'hot' } },
    { label: '범위 바깥', set: { cold: 20, hot: 35, mixed: 37 } },
  ],
  labels: ['바로 돌아온 찬 공기', '서버를 지난 공기'],
  note: '두 흐름의 비열이 같고 열과 수분의 출입이 없는 예시입니다. 질량 유량을 기준으로 계산합니다. 장비 설정에 쓸 권장값이나 실제 계측 결과를 뜻하지 않습니다.',
  calculate({ cold, hot, mixed }) {
    const span = hot - cold;
    const valid = span > 0 && mixed >= cold && mixed <= hot;
    const direct = valid ? (hot - mixed) * 100 / span : 0;
    const through = valid ? (mixed - cold) * 100 / span : 0;
    const one = valid ? fmt(direct) + '%' : '판정 불가';
    const two = valid ? fmt(through) + '%' : '판정 불가';
    return {
      title: span === 0 ? '두 온도가 같아 구분할 수 없습니다' :
        span < 0 ? '찬 공기와 배기 온도를 확인하세요' :
        !valid ? '두 흐름만으로 설명할 수 없습니다' : '찬 공기의 몫은 ' + one + '입니다',
      missed: !valid,
      values: [one, two],
      bars: [
        { label: '찬 공기', value: one, amount: direct },
        { label: '서버 배기', value: two, amount: through, highlight: true },
      ],
      detail: valid ? '서버 배기와 섞인 공기의 차이는 ' + fmt(hot - mixed) + '도입니다. 이 차이를 두 원천의 온도 차이 ' +
        fmt(span) + '도로 나눕니다.' :
        span === 0 ? '두 공기의 온도가 같으면 섞인 뒤의 온도만으로 각각의 몫을 구할 수 없습니다.' :
        span < 0 ? '이 계산에서는 찬 공기가 서버 배기보다 차가워야 합니다. 두 입력값을 바꿔 적지 않았는지 확인하세요.' :
        '같은 시각과 범위의 온도인지, 섞이는 동안 다른 공기나 열이 들어왔는지 확인하세요.',
    };
  },
};
