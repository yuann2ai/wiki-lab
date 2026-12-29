import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const pairs = (n: number) => fmt(n) + '쌍';
const mib = (n: number) => fmt(n) + ' MiB';

export const windowPairs: Plan = {
  id: 'window-pairs',
  title: '이동 창 토큰 쌍 계산기',
  fields: [
    { name: 'tokens', label: '입력 길이 (토큰)', min: 1, max: 262144, step: 1, initial: 4096 },
    { name: 'window', label: '창 크기 (토큰)', min: 1, max: 262144, step: 1, initial: 512 },
  ],
  hint: '자기 위치를 포함하고 미래를 볼 수 없는 한 층의 헤드 하나를 가정합니다. 문장 첫머리에서는 창이 다 차기 전까지 비교할 토큰이 하나씩 늘어납니다.',
  choices: [
    { label: '자신만', set: { window: 1 } },
    { label: '1,024개', set: { window: 1024 } },
    { label: '문장 전체', set: { window: 'tokens' } },
  ],
  labels: ['전 구간', '이동 창'],
  note: '실제로 참고할 수 있는 위치 쌍을 셉니다. 커널이 가린 칸도 계산하는지, 중간 결과를 저장하는지에 따라 시간과 메모리 절감 폭이 달라집니다.',
  calculate({ tokens, window }) {
    const width = Math.min(tokens, window);
    const full = tokens * (tokens + 1) / 2;
    const local = width * (width + 1) / 2 + (tokens - width) * width;
    const gap = full - local;
    return {
      title: gap ? '참조하는 위치 쌍이 ' + pairs(gap) + ' 줄어듭니다' : '모든 앞쪽 위치를 볼 수 있습니다',
      missed: false,
      values: [pairs(full), pairs(local)],
      bars: [
        { label: '전 구간', value: pairs(full), amount: full },
        { label: '이동 창', value: pairs(local), amount: local, highlight: true },
      ],
      detail: '처음 ' + fmt(width) + '개 위치에서 한 칸씩 늘며 ' + pairs(width * (width + 1) / 2) +
        '을 봅니다. 나머지 ' + fmt(tokens - width) + '개 위치에서는 한 곳마다 ' + fmt(width) + '개를 참조합니다.',
    };
  },
};

export const concatGrowth: Plan = {
  id: 'concat-growth',
  title: '이어 붙이기 쓰기량 계산기',
  fields: [
    { name: 'count', label: '조각 수', min: 1, max: 4096, step: 1, initial: 64 },
    { name: 'size', label: '한 조각 (MiB)', min: 1, max: 1024, step: 1, initial: 4 },
  ],
  hint: '크기가 같은 조각을 차례대로 받습니다. 첫 조각도 새 출력으로 한 번 복사하고 이후에는 매번 더 큰 배열에 처음부터 다시 씁니다.',
  choices: [
    { label: '조각 하나', set: { count: 1 } },
    { label: '2 MiB씩 128개', set: { count: 128, size: 2 } },
    { label: '128개', set: { count: 128 } },
  ],
  labels: ['반복 복사', '일괄 복사'],
  note: '출력으로 쓴 크기를 모두 더했습니다. 순간에 필요한 공간이나 입력 읽기량, 실제 메모리 버스로 흐른 바이트 수와는 차이가 있습니다.',
  calculate({ count, size }) {
    const once = size * count;
    const writes = once * (count + 1) / 2;
    return {
      title: count === 1 ? '한 번만 써도 됩니다' : '반복해서 쓰는 양이 일괄 복사의 ' + fmt(writes / once) + '배입니다',
      missed: false,
      values: [mib(writes), mib(once)],
      bars: [
        { label: '반복 복사', value: mib(writes), amount: writes, highlight: true },
        { label: '일괄 복사', value: mib(once), amount: once },
      ],
      detail: '마지막 출력은 ' + mib(once) + '입니다. 앞서 만든 중간 배열에 쓴 양은 ' + mib(writes - once) +
        '입니다. 첫 조각을 그대로 쓰면 반복 방식에서 첫 복사 ' + mib(size) + '를 뺍니다.',
    };
  },
};

export const layerShare: Plan = {
  id: 'layer-share',
  title: '공통 계층 전송량 계산기',
  fields: [
    { name: 'nodes', label: '노드 수', min: 1, max: 4096, step: 1, initial: 8 },
    { name: 'images', label: '이미지 종류', min: 1, max: 128, step: 1, initial: 3 },
    { name: 'shared', label: '공통 계층 (MiB)', min: 0, max: 8192, step: 1, initial: 600 },
    { name: 'own', label: '종류별 고유분 (MiB)', min: 0, max: 8192, step: 1, initial: 100 },
  ],
  hint: '각 노드는 비어 있는 상태에서 모든 종류를 받습니다. 같은 바이트의 공통 계층을 노드마다 한 번만 받는 경우와 이미지별로 따로 받는 경우를 비교합니다.',
  choices: [
    { label: '이미지 한 종류', set: { images: 1 } },
    { label: '공통분 없음', set: { shared: 0 } },
    { label: '노드 한 대', set: { nodes: 1 } },
  ],
  labels: ['따로 받기', '공통분 재사용'],
  note: '압축 상태의 계층 데이터만 셉니다. 노드 사이의 캐시 공유, 목록 요청, 전송 중 재시도와 압축을 푼 뒤의 크기는 제외합니다.',
  calculate({ nodes, images, shared, own }) {
    const separate = nodes * images * (shared + own);
    const oneNode = shared + images * own;
    const total = nodes * oneNode;
    const saved = separate - total;
    return {
      title: saved ? '전송량이 ' + mib(saved) + ' 줄어듭니다' : '줄어드는 전송량이 없습니다',
      missed: false,
      values: [mib(separate), mib(total)],
      bars: [
        { label: '각각 받기', value: mib(separate), amount: separate },
        { label: '한 번씩만 받기', value: mib(total), amount: total, highlight: true },
      ],
      detail: '재사용할 때 노드 한 대가 받는 양은 공통분 ' + mib(shared) + '와 각 이미지에만 있는 계층 ' +
        mib(images * own) + '를 합한 ' + mib(oneNode) + '입니다.',
    };
  },
};

export const pssShare: Plan = {
  id: 'pss-share',
  title: '공유 메모리 합산 계산기',
  fields: [
    { name: 'processes', label: '프로세스 수', min: 1, max: 256, step: 1, initial: 4 },
    { name: 'exclusive', label: '각자 쓰는 양 (MiB)', min: 0, max: 65536, step: 1, initial: 512 },
    { name: 'shared', label: '함께 쓰는 양 (MiB)', min: 0, max: 65536, step: 1, initial: 2048 },
  ],
  hint: '전용 영역 크기가 모두 같고 공유 영역은 각 프로세스가 한 번씩 전부 연결했습니다. 두 영역 모두 실제 메모리에 올라와 있다고 가정합니다.',
  choices: [
    { label: '하나만', set: { processes: 1 } },
    { label: '여덟 개', set: { processes: 8 } },
    { label: '공유 없음', set: { shared: 0 } },
  ],
  labels: ['RSS 합계', 'PSS 합계'],
  note: '외부 공유자가 없고 모든 페이지를 균등하게 나눈 모형입니다. 커널이 쓰는 공간과 GPU 장치 메모리는 합산에 들어가지 않습니다.',
  calculate({ processes, exclusive, shared }) {
    const rss = processes * (exclusive + shared);
    const pss = processes * exclusive + shared;
    return {
      title: rss === pss ? '두 합계가 같습니다' : 'RSS 합계에 ' + mib(rss - pss) + '가 중복됩니다',
      missed: false,
      values: [mib(rss), mib(pss)],
      bars: [
        { label: '공유분 전체 포함', value: mib(rss), amount: rss },
        { label: '공유분 나누기', value: mib(pss), amount: pss, highlight: true },
      ],
      detail: '프로세스 하나의 PSS는 전용분 ' + mib(exclusive) + '에 공유분 중 자기 몫 ' + mib(shared / processes) +
        '를 더한 ' + (shared * 100 % processes === 0 ? '' : '약 ') + mib(exclusive + shared / processes) + '입니다. 합계는 반올림 전에 계산했습니다.',
    };
  },
};
