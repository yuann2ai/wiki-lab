import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const aucPairs: Plan = {
  id: 'auc-pairs',
  title: '점수 순서와 AUC 계산기',
  fields: [
    { name: 'pos', label: '양성 수', min: 1, max: 1000, step: 1, initial: 2 },
    { name: 'neg', label: '음성 수', min: 1, max: 1000, step: 1, initial: 3 },
    { name: 'wins', label: '양성 점수가 큰 쌍', min: 0, max: 1000000, step: 1, initial: 4 },
    { name: 'ties', label: '동점인 쌍', min: 0, max: 1000000, step: 1, initial: 1 },
  ],
  hint: '양성과 음성을 하나씩 뽑은 모든 쌍을 비교합니다. 동점에는 절반을 주고 AUC를 100배 눈금으로 표시합니다.',
  choices: [
    { label: '모두 동점', set: { pos: 2, neg: 3, wins: 0, ties: 6 } },
    { label: '모두 역순', set: { pos: 2, neg: 3, wins: 0, ties: 0 } },
    { label: '모두 정순', set: { pos: 2, neg: 3, wins: 6, ties: 0 } },
  ],
  labels: ['환산한 쌍', 'AUC의 100배'],
  note: '가중치가 없는 이진 분류의 전체 ROC 곡선을 기준으로 합니다. 막대는 환산한 쌍과 그 밖의 몫을 비교합니다.',
  calculate({ pos, neg, wins, ties }) {
    const all = pos * neg;
    const valid = wins + ties <= all;
    const credit = valid ? wins + ties / 2 : 0;
    const units = (v: number) => fmt(v) + '쌍';
    const score = credit * 100 / all;
    const shown = (v: number) => v > 0 && fmt(v) === '0' ? '0.01 미만'
      : v < 100 && fmt(v) === '100' ? '99.99 초과' : fmt(v);
    return {
      title: valid ? '비교한 쌍은 모두 ' + units(all) + '입니다' : '전체 쌍보다 많습니다',
      missed: !valid,
      values: valid ? [units(credit), shown(score)] : ['입력 확인', '입력 확인'],
      bars: [
        { label: '환산', value: valid ? units(credit) : '입력 확인', amount: credit, highlight: true },
        { label: '나머지', value: valid ? units(all - credit) : '입력 확인', amount: valid ? all - credit : 0 },
      ],
      detail: valid ? '양성 점수가 더 낮은 경우는 ' + units(all - wins - ties) + '입니다. 실제 점수에서 센 결과를 넣어 주세요. 이 계산은 주어진 쌍 조합을 만들 수 있는지까지 판정하지 않습니다.'
        : '양성 점수가 큰 쌍과 동점 쌍의 합은 ' + units(all) + ' 이하여야 합니다.',
    };
  },
};

export const sampleGradient: Plan = {
  id: 'per-example-grad',
  title: '표본별 기울기 크기 계산기',
  fields: [
    { name: 'weights', label: '매개변수 수', min: 1, max: 1000000, step: 1, initial: 8192 },
    { name: 'samples', label: '표본 수', min: 1, max: 4096, step: 1, initial: 32 },
  ],
  hint: '같은 모형에 독립된 표본을 넣습니다. 기울기 한 벌은 매개변수마다 4바이트 실수 한 개를 돌려줍니다.',
  choices: [
    { label: '한 장만', set: { weights: 8192, samples: 1 } },
    { label: '사진 64장', set: { weights: 8192, samples: 64 } },
    { label: '더 큰 모형', set: { weights: 65536, samples: 32 } },
  ],
  labels: ['평균 손실의 기울기', '표본별 기울기'],
  note: '막대는 반환한 배열의 바이트 수를 비교합니다. 계산 도중에 필요한 메모리는 별도로 측정해야 합니다.',
  calculate({ weights, samples }) {
    const size = (v: number) => v % 1048576 === 0 && v > 1048576 ? fmt(v / 1048576) + ' MiB'
      : v % 1024 === 0 ? fmt(v / 1024) + ' KiB' : fmt(v) + ' B';
    const first = weights * 4;
    const second = first * samples;
    const left = size(first);
    const right = size(second);
    return {
      title: samples === 1 ? '두 배열의 크기가 같습니다' : '표본별 결과가 ' + fmt(samples) + '배입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '평균 손실', value: left, amount: first },
        { label: '표본별', value: right, amount: second, highlight: true },
      ],
      detail: '평균 손실을 미분하면 한 벌이 나옵니다. 각 표본을 따로 미분하면 ' + fmt(samples) + '벌에 값이 총 ' + fmt(samples * weights) + '개 들어갑니다.',
    };
  },
};

export const elasticBatch: Plan = {
  id: 'elastic-batch',
  title: '참가 노드와 갱신 표본 수 계산기',
  fields: [
    { name: 'before', label: '이전 서버 수', min: 1, max: 100, step: 1, initial: 3 },
    { name: 'after', label: '이후 서버 수', min: 1, max: 100, step: 1, initial: 2 },
    { name: 'steps', label: '공통 누적 횟수', min: 1, max: 128, step: 1, initial: 2 },
  ],
  hint: '서버 한 대에서 훈련 프로세스 네 개가 각각 여덟 표본씩 처리합니다. 두 경우 모두 같은 횟수만큼 모은 뒤 갱신합니다.',
  choices: [
    { label: '두 대 이탈', set: { before: 4, after: 2, steps: 2 } },
    { label: '한 대 합류', set: { before: 3, after: 4, steps: 2 } },
    { label: '여섯 대에서 두 대로', set: { before: 6, after: 2, steps: 1 } },
  ],
  labels: ['이전 표본 수', '이후 표본 수'],
  note: '순수 데이터 병렬로 온전한 묶음만 쓰고 중복은 없다고 봅니다. 안내문에서만 이전 표본 수를 맞출 새 누적 횟수를 따로 계산합니다.',
  calculate({ before, after, steps }) {
    const ready = before * steps % after === 0;
    const needed = before * steps / after;
    const first = before * 32 * steps;
    const second = after * 32 * steps;
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: first === second ? '갱신당 표본 수가 같습니다' : '갱신당 ' + fmt(Math.abs(first - second)) + (first > second ? '개 줄어듭니다' : '개 늘어납니다'),
      missed: !ready,
      values: [left, right],
      bars: [
        { label: '이전 표본 수', value: left, amount: first },
        { label: '이후 표본 수', value: right, amount: second, highlight: true },
      ],
      detail: ready ? '변경 뒤 한 번에 ' + fmt(after * 32) + '개씩 ' + fmt(needed) + '번 모으면 이전과 같은 표본 수로 갱신합니다.'
      : '변경 뒤 한 번에 ' + fmt(after * 32) + '개씩 받습니다. 매번 같은 정수 횟수로 모아서는 이전 표본 수에 맞출 수 없습니다.',
    };
  },
};

export const interfaceRate: Plan = {
  id: 'interface-rate',
  title: '수신량과 전송률 계산기',
  fields: [
    { name: 'initial', label: '처음 수신량 MB', min: 0, max: 10000000, step: 1, initial: 10000 },
    { name: 'later', label: '나중 수신량 MB', min: 0, max: 10000000, step: 1, initial: 17500 },
    { name: 'seconds', label: '측정 간격 초', min: 1, max: 3600, step: 1, initial: 5 },
  ],
  hint: '같은 장치에서 읽은 누적 바이트를 십진 MB로 넣습니다. 앞뒤 기록 사이에 장치 교체나 초기화, 계수기 순환이 없어야 합니다.',
  choices: [
    { label: '10초 동안', set: { initial: 10000, later: 17500, seconds: 10 } },
    { label: '증가 없음', set: { initial: 3000, later: 3000, seconds: 2 } },
    { label: '작아진 기록', set: { initial: 6000, later: 200, seconds: 5 } },
  ],
  labels: ['초당 메가바이트', '초당 기가비트'],
  note: '막대는 두 시점의 누적 수신량입니다. 전송률에는 두 막대의 차이만 들어갑니다.',
  calculate({ initial, later, seconds }) {
    const valid = later >= initial;
    const amount = valid ? later - initial : 0;
    const rate = (num: number, den: number, unit: string) => {
      const v = Math.floor((200 * num + den) / (2 * den)) / 100;
      return v === 0 && num ? '0.01' + unit + ' 미만' : fmt(v) + unit;
    };
    return {
      title: valid ? (amount ? '수신량이 ' + fmt(amount) + ' MB 늘었습니다' : '차이는 0 MB입니다') : '전송률 계산을 보류합니다',
      missed: !valid,
      values: valid ? [rate(amount, seconds, ' MB/s'), rate(amount, 125 * seconds, ' Gb/s')] : ['입력 확인', '입력 확인'],
      bars: [
        { label: '처음', value: fmt(initial) + ' MB', amount: initial },
        { label: '나중', value: fmt(later) + ' MB', amount: later, highlight: true },
      ],
      detail: valid ? '누적값 차이를 ' + fmt(seconds) + '초로 나눕니다. 1바이트는 8비트이므로 MB/s 단위의 값을 125로 나누면 Gb/s가 됩니다.'
        : '같은 장치의 연속된 기록인지 확인하고 새 기준점을 잡아 주세요.',
    };
  },
};
