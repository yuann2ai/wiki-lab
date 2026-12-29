import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const percent = (n: number | null) => n === null ? '계산 불가' : fmt(n) + '%';
const precise = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 3 }).format;
const mib = (n: number) => precise(n) + ' MiB';
const tib = (n: number) => fmt(n) + ' TiB';
const degrees = (n: number) => fmt(n) + ' °C';

export const shardScore: Plan = {
  id: 'shard-score',
  title: '분산 평가 정확도 계산기',
  fields: [
    { name: 'hitA', label: 'A 정답 (건)', min: 0, max: 1000000, step: 1, initial: 810 },
    { name: 'missA', label: 'A 오답 (건)', min: 0, max: 1000000, step: 1, initial: 90 },
    { name: 'hitB', label: 'B 정답 (건)', min: 0, max: 1000000, step: 1, initial: 60 },
    { name: 'missB', label: 'B 오답 (건)', min: 0, max: 1000000, step: 1, initial: 40 },
  ],
  hint: '표본마다 정답이 하나입니다. 두 GPU는 겹치지 않는 문제를 한 번씩 풀고 각자 정답과 오답 수를 기록합니다.',
  choices: [
    { label: '각 900건', set: { hitA: 810, missA: 90, hitB: 540, missB: 360 } },
    { label: 'B에 더 많이', set: { hitA: 90, missA: 10, hitB: 540, missB: 360 } },
    { label: 'B가 비면', set: { hitB: 0, missB: 0 } },
  ],
  labels: ['비율의 평균', '전체 정확도'],
  note: '비율은 소수 둘째 자리까지 반올림합니다. 표시가 100%라도 오답 수를 확인하세요. 두 GPU 모두에 표본이 있어야 두 비율의 단순 평균을 구할 수 있습니다.',
  calculate({ hitA, missA, hitB, missB }) {
    const a = hitA + missA;
    const b = hitB + missB;
    const total = a + b;
    const mean = a && b ? 50 * (hitA * b + hitB * a) / (a * b) : null;
    const whole = total ? 100 * (hitA + hitB) / total : null;
    const both = mean !== null && whole !== null;
    const same = both && (a === b || hitA * b === hitB * a);
    return {
      title: !total ? '평가한 표본이 없습니다' : !both ? '한쪽 GPU에만 표본이 있습니다' :
        same ? '두 계산의 결과가 같습니다' : percent(mean) === percent(whole) ?
        '반올림하면 같지만 실제 값은 조금 다릅니다' : '표본 수에 따라 결과가 달라집니다',
      missed: !both,
      values: [percent(mean), percent(whole)],
      bars: [
        { label: 'GPU에 같은 비중', value: percent(mean), amount: mean ?? 0 },
        { label: '표본에 같은 비중', value: percent(whole), amount: whole ?? 0, highlight: true },
      ],
      detail: total ? 'A가 ' + fmt(a) + '건, B가 ' + fmt(b) + '건을 맡았습니다. 전체 ' + fmt(total) +
        '건 중 정답은 ' + fmt(hitA + hitB) + '건, 오답은 ' + fmt(missA + missB) + '건입니다.' : '한 곳 이상에 정답이나 오답 수를 넣어 보세요.',
    };
  },
};

export const gatherBuffer: Plan = {
  id: 'gather-buffer',
  title: '전체 모으기 메모리 계산기',
  fields: [
    { name: 'cards', label: '참여 GPU (장)', min: 1, max: 1024, step: 1, initial: 8 },
    { name: 'rows', label: '장당 입력 행 수', min: 64, max: 4096, step: 64, initial: 256 },
    { name: 'cols', label: '한 행의 원소 수', min: 1024, max: 32768, step: 1024, initial: 4096 },
  ],
  hint: '한 장당 프로세스 하나가 같은 크기의 행렬을 보냅니다. 각 원소는 2바이트입니다. 수신 배열은 자기 입력까지 포함해 순서대로 쌓습니다.',
  choices: [
    { label: '열여섯 장', set: { cards: 16 } },
    { label: '입력 128행', set: { rows: 128 } },
    { label: '한 장만', set: { cards: 1 } },
  ],
  labels: ['한 장의 입력', '한 장의 결과'],
  note: '입력과 수신 배열을 따로 둡니다. 통신 구현이 추가로 쓰는 임시 공간과 실제 네트워크 전송량은 계산에 넣지 않습니다.',
  calculate({ cards, rows, cols }) {
    const input = rows * cols * 2 / 1048576;
    const output = input * cards;
    return {
      title: '한 장에서 두 배열에 ' + mib(input + output) + '가 필요합니다',
      missed: false,
      values: [mib(input), mib(output)],
      bars: [
        { label: '모으기 전', value: mib(input), amount: input },
        { label: '모은 결과', value: mib(output), amount: output, highlight: true },
      ],
      detail: '한 장에 결과 ' + fmt(rows * cards) + '행을 둡니다. 같은 결과를 ' + fmt(cards) +
        '장에 하나씩 남기면 수신 배열의 총크기는 ' + mib(output * cards) + '입니다.',
    };
  },
};

export const osdHeadroom: Plan = {
  id: 'osd-headroom',
  title: '저장 장치별 여유 계산기',
  fields: [
    { name: 'devices', label: '저장 장치 수', min: 2, max: 4096, step: 1, initial: 4 },
    { name: 'first', label: '첫 장치 사용량 (TiB)', min: 0, max: 9, step: 1, initial: 8 },
    { name: 'others', label: '나머지 각 사용량 (TiB)', min: 0, max: 9, step: 1, initial: 6 },
  ],
  hint: '장치당 9 TiB를 가상의 계획선으로 둡니다. 첫 장치 외에는 사용량이 같고 앞으로 모든 장치에 똑같은 양을 더 씁니다.',
  choices: [
    { label: '모두 8 TiB', set: { first: 8, others: 8 } },
    { label: '한 곳이 가득 참', set: { first: 9, others: 6 } },
    { label: '나머지 7 TiB', set: { first: 4, others: 7 } },
  ],
  labels: ['여유의 합', '균등 추가량'],
  note: '계획선까지 물리적으로 추가할 수 있는 양을 단순화한 예입니다. 실제 Ceph 경고 기준, 복제 후 저장 가능한 원본 크기, 풀의 가용량과 구별해 읽습니다.',
  calculate({ devices, first, others }) {
    const all = (9 - first) + (devices - 1) * (9 - others);
    const increment = 9 - Math.max(first, others);
    const even = devices * increment;
    return {
      title: !even ? '계획선에 닿은 장치가 있습니다' :
        all === even ? '모든 장치가 함께 계획선에 닿습니다' : '고르게 쓰면 여유 ' + tib(all - even) + '가 남습니다',
      missed: !even,
      values: [tib(all), tib(even)],
      bars: [
        { label: '남은 공간 합계', value: tib(all), amount: all },
        { label: '같은 양씩 추가', value: tib(even), amount: even, highlight: true },
      ],
      detail: '가장 많이 쓴 장치에 ' + tib(increment) + '가 남았습니다. 각 장치에 이만큼씩 추가하면 ' +
        fmt(devices) + '개 장치에 추가한 양은 모두 ' + tib(even) + '입니다.',
    };
  },
};

export const rackProfile: Plan = {
  id: 'rack-profile',
  title: '랙 흡입 온도 계산기',
  fields: [
    { name: 'bottom', label: '하단 (°C)', min: 0, max: 60, step: 1, initial: 21 },
    { name: 'middle', label: '중단 (°C)', min: 0, max: 60, step: 1, initial: 23 },
    { name: 'top', label: '상단 (°C)', min: 0, max: 60, step: 1, initial: 31 },
  ],
  hint: '같은 시각에 랙 앞면 세 곳에서 읽은 섭씨온도입니다. 각 지점의 값에 같은 비중을 둡니다.',
  choices: [
    { label: '세 곳 모두 25도', set: { bottom: 25, middle: 25, top: 25 } },
    { label: '하단이 높으면', set: { bottom: 31, middle: 23, top: 21 } },
    { label: '두 곳이 같으면', set: { bottom: 23, middle: 26, top: 26 } },
  ],
  labels: ['세 지점 평균', '가장 높은 온도'],
  note: '입력 범위와 예시 온도는 설명을 위한 값입니다. 세 지점의 측정치만으로 랙 전체의 최고 온도나 장비 운전 적합성을 판정할 수 없습니다.',
  calculate({ bottom, middle, top }) {
    const mean = (bottom + middle + top) / 3;
    const peak = Math.max(bottom, middle, top);
    const places = ['하단', '중단', '상단'].filter((_, i) => [bottom, middle, top][i] === peak);
    return {
      title: places.length === 3 ? '세 지점의 온도가 같습니다' : '가장 높은 곳은 ' + places.join('과 ') + '입니다',
      missed: false,
      values: [degrees(mean), degrees(peak)],
      bars: [
        { label: '같은 비중의 평균', value: degrees(mean), amount: mean },
        { label: '가장 높은 측정값', value: degrees(peak), amount: peak, highlight: true },
      ],
      detail: '가장 높은 온도와 평균의 차이는 ' + degrees(peak - mean) +
        '입니다. 세 지점의 합이 같아도 높은 온도가 나타나는 위치는 달라질 수 있습니다.',
    };
  },
};
