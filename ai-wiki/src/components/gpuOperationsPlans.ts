import type { Plan } from './gpuPlans';

const format = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format;
const kw = (watts: number) => format(watts / 1000) + ' kW';
const ms = (tenthsOfMicrosecond: number) => format(tenthsOfMicrosecond / 10000) + ' ms';
const count = (n: number) => format(n) + '개';

export const heatSplit: Plan = {
  id: 'heat-split',
  title: '수랭 랙의 공랭 부하 계산기',
  fields: [
    { name: 'power', label: '랙당 IT 전력 (kW)', min: 0.1, max: 2000, step: 0.1, initial: 120 },
    { name: 'racks', label: '같은 부하의 랙 수', min: 1, max: 10000, step: 1, initial: 8 },
    { name: 'capture', label: '랙 전체 열의 수랭 회수율 (%)', min: 0, max: 100, step: 1, initial: 85 },
    { name: 'capacity', label: '가용 공랭 현열 용량 (kW)', min: 0, max: 20000000, step: 0.1, initial: 120 },
  ],
  hint: '랙의 전력이 모두 열로 바뀐다고 봅니다. 공랭 용량은 다른 장비 몫을 빼고 이 랙들에 쓸 수 있는 합계를 넣으세요.',
  choices: [
    { label: '회수율 90%', set: { capture: 90 } },
    { label: '랙 6대', set: { racks: 6 } },
    { label: '공랭 144 kW', set: { capacity: 144 } },
  ],
  labels: ['물로 내보내는 열', '공기로 식힐 열'],
  note: '회수한 열을 시설 측 물로 넘기는 경우입니다. 냉각수를 실내 공기로 식히면 그 열도 공조 부하에 더하세요. 국소 고온과 고장에 대비할 여유는 별도로 검토합니다.',
  calculate({ power, racks, capture, capacity }) {
    const total = Math.round(power * 10) * 100 * racks;
    const water = total * capture / 100;
    const air = total - water;
    const available = Math.round(capacity * 1000);
    const spare = available - air;
    return {
      title: spare < 0 ? '공랭 용량이 ' + kw(-spare) + ' 부족합니다' :
        spare > 0 ? '공랭 용량이 ' + kw(spare) + ' 남습니다' : '공랭 용량을 모두 씁니다',
      missed: spare < 0,
      values: [kw(water), kw(air)],
      bars: [
        { label: '필요한 공랭 용량', value: kw(air), amount: air, highlight: true },
        { label: '가용 공랭 용량', value: kw(available), amount: available },
      ],
      detail: '랙 ' + format(racks) + '대의 발열은 총 ' + kw(total) + '입니다. 이 중 ' + (100 - capture) + '%가 실내 공기에 남습니다.',
    };
  },
};

export const graphCost: Plan = {
  id: 'graph-cost',
  title: 'CUDA 그래프 손익분기점 계산기',
  fields: [
    { name: 'normal', label: '일반 실행 한 번 (μs)', min: 0.1, max: 100000, step: 0.1, initial: 80 },
    { name: 'replay', label: '그래프 재실행 한 번 (μs)', min: 0.1, max: 100000, step: 0.1, initial: 50 },
    { name: 'setup', label: '그래프 추가 준비 (ms)', min: 0, max: 100000, step: 0.001, initial: 6 },
    { name: 'runs', label: '같은 작업의 반복 횟수', min: 1, max: 1000000, step: 1, initial: 1000 },
  ],
  hint: '같은 작업이 끝날 때까지 잰 두 시간을 넣으세요. 준비 시간에는 그래프를 만들고 처음 실행할 때 한 번만 더 드는 비용을 합칩니다.',
  choices: [
    { label: '200회 반복', set: { runs: 200 } },
    { label: '201회 반복', set: { runs: 201 } },
    { label: '회당 시간 같게', set: { replay: 'normal' } },
  ],
  labels: ['일반 실행 합계', '준비 포함 그래프 합계'],
  note: '그래프 한 개를 계속 재사용하는 가정입니다. 입력 형태가 바뀌어 그래프를 다시 만들면 각 구간에 준비 시간을 따로 더하세요.',
  calculate({ normal, replay, setup, runs }) {
    // Keep the exact tie distinct from the first faster run.
    const base = Math.round(normal * 10);
    const step = Math.round(replay * 10);
    const extra = Math.round(setup * 10000);
    const saved = base - step;
    const diff = saved * runs - extra;
    return {
      title: diff > 0 ? '그래프로 ' + ms(diff) + ' 줄어듭니다' :
        diff < 0 ? '그래프가 ' + ms(-diff) + ' 더 걸립니다' : '두 방식의 총시간이 같습니다',
      missed: diff < 0,
      values: [ms(base * runs), ms(extra + step * runs)],
      bars: [
        { label: '일반 실행', value: ms(base * runs), amount: base * runs },
        { label: '그래프 실행', value: ms(extra + step * runs), amount: extra + step * runs, highlight: true },
      ],
      detail: saved > 0 ? '한 번에 ' + format(saved / 10) + ' μs를 아낍니다. ' +
        (extra && extra % saved === 0 ? format(extra / saved) + '회에서 총시간이 같고 ' : '') +
        format(Math.floor(extra / saved) + 1) + '회부터 그래프가 빠릅니다.' :
        '그래프가 한 번에 걸리는 시간을 줄이지 못해 아무리 반복해도 더 빨라지지 않습니다.',
    };
  },
};

export const chunks: Plan = {
  id: 'chunk-count',
  title: '검색 문서 분할량 계산기',
  fields: [
    { name: 'docs', label: '문서 수', min: 1, max: 1000000, step: 1, initial: 100000 },
    { name: 'length', label: '문서당 토큰 수', min: 1, max: 65536, step: 1, initial: 2048 },
    { name: 'window', label: '한 조각의 최대 토큰 수', min: 1, max: 8192, step: 1, initial: 512 },
    { name: 'overlap', label: '앞 조각과 겹칠 토큰 수', min: 0, max: 8191, step: 1, initial: 128 },
  ],
  hint: '문서마다 처음부터 다시 자릅니다. 마지막 토큰을 한 번이라도 포함하면 그 문서의 분할을 끝냅니다.',
  choices: [
    { label: '겹침 없음', set: { overlap: 0 } },
    { label: '256토큰 겹치기', set: { overlap: 256 } },
    { label: '문서당 513토큰', set: { length: 513 } },
  ],
  labels: ['색인할 전체 조각', '임베딩 입력 토큰'],
  note: '모든 문서의 길이가 같고 조각 하나에 벡터 하나를 만듭니다. 패딩과 특수 토큰은 제외했습니다. 길이가 다른 문서는 길이별로 계산한 결과를 더하세요.',
  calculate({ docs, length, window, overlap }) {
    const raw = docs * length;
    const stride = window - overlap;
    if (stride <= 0) {
      return {
        title: '겹칠 토큰 수를 한 조각의 최대 토큰 수보다 작게 입력하세요',
        missed: true,
        values: ['계산 대기', '계산 대기'],
        bars: [
          { label: '원문 토큰', value: count(raw), amount: raw },
          { label: '입력 토큰', value: '계산 대기', amount: 0, highlight: true },
        ],
        detail: '다음 조각이 시작할 위치가 앞으로 나아가려면 적어도 한 토큰은 새로 읽어야 합니다.',
      };
    }
    const pieces = 1 + Math.ceil(Math.max(0, length - window) / stride);
    const repeated = docs * (pieces - 1) * overlap;
    const total = raw + repeated;
    return {
      title: '한 문서에서 ' + count(pieces) + '의 조각이 나옵니다',
      missed: false,
      values: [count(docs * pieces), count(total)],
      bars: [
        { label: '원문 토큰', value: count(raw), amount: raw },
        { label: '입력 토큰', value: count(total), amount: total, highlight: true },
      ],
      detail: '마지막 조각은 ' + format(length - (pieces - 1) * stride) + '토큰입니다. ' +
        (repeated ? '전체 문서에서 토큰 ' + count(repeated) + '를 중복 처리합니다.' : '중복 처리하는 토큰은 없습니다.'),
    };
  },
};

export const podBudget: Plan = {
  id: 'pod-budget',
  title: '파드 중단 예산 계산기',
  fields: [
    { name: 'healthy', label: '현재 정상인 복제본 수', min: 0, max: 10000, step: 1, initial: 7 },
    { name: 'missing', label: '정상 수에서 빠진 복제본 수', min: 0, max: 10000, step: 1, initial: 0 },
    { name: 'percent', label: '최소 유지 비율 (%)', min: 0, max: 100, step: 1, initial: 75 },
  ],
  hint: '희망 복제본 수를 정상인 수와 나머지로 나눠 넣으세요. 하나의 컨트롤러에 최소 가용 비율(minAvailable)을 적용합니다.',
  choices: [
    { label: '7개 중 6개 정상', set: { healthy: 6, missing: 1 } },
    { label: '8개 모두 정상', set: { healthy: 8, missing: 0 } },
    { label: '100% 유지', set: { percent: 100 } },
  ],
  labels: ['필요한 정상 파드', '추가 축출 가능 수'],
  note: '진행 중인 축출과 초과 복제본이 없을 때 정상 파드의 자발적 축출을 추정합니다. 실제 허용 수는 중단 예산의 최신 상태에서 확인하세요.',
  calculate({ healthy, missing, percent }) {
    const replicas = healthy + missing;
    const required = Math.ceil(replicas * percent / 100);
    const allowed = Math.max(0, healthy - required);
    return {
      title: !replicas ? '희망 복제본이 없습니다' :
        healthy < required ? '정상 파드가 ' + count(required - healthy) + ' 부족합니다' :
        allowed ? '정상 파드를 최대 ' + count(allowed) + ' 더 내보낼 수 있습니다' : '정상 파드를 더 내보낼 여유가 없습니다',
      missed: allowed === 0,
      values: [count(required), count(allowed)],
      bars: [
        { label: '현재 정상 수', value: count(healthy), amount: healthy },
        { label: '최소 정상 수', value: count(required), amount: required, highlight: true },
      ],
      detail: '희망 복제본 ' + count(replicas) + '의 ' + percent + '%는 ' + count(replicas * percent / 100) +
        '입니다. 최소 정상 수를 구할 때 소수점 아래가 있으면 올립니다.',
    };
  },
};
