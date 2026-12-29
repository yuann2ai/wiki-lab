import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const kib = (value: number) => fmt(value) + ' KiB';
const count = (value: number) => fmt(value) + '건';
const perSecond = (value: number) => fmt(value) + '회/초';
const seconds = (value: number) => fmt(value) + '초';

export const latentGrid: Plan = {
  id: 'latent-grid',
  title: '잠재 배열 크기 계산기',
  fields: [
    { name: 'width', label: '가로 (픽셀)', min: 128, max: 4096, step: 128, initial: 1024 },
    { name: 'height', label: '세로 (픽셀)', min: 128, max: 4096, step: 128, initial: 768 },
    { name: 'channels', label: '잠재 채널 수', min: 1, max: 64, step: 1, initial: 4 },
    { name: 'batch', label: '그림 수', min: 1, max: 32, step: 1, initial: 1 },
  ],
  hint: '가로와 세로를 각각 8로 나눕니다. RGB 배열은 3채널이며 두 배열 모두 원소를 2바이트로 저장합니다.',
  choices: [
    { label: '잠재 채널 16개', set: { channels: 16 } },
    { label: '네 장', set: { batch: 4 } },
    { label: '정사각형', set: { height: 'width' } },
  ],
  labels: ['RGB 배열', '잠재 배열'],
  note: '각 배열이 단독으로 차지하는 크기입니다. 다른 층의 중간 결과와 가중치, 압축한 그림 파일은 제외합니다.',
  calculate({ width, height, channels, batch }) {
    const pixels = batch * width * height * 3 * 2 / 1024;
    const grid = batch * (width / 8) * (height / 8) * channels * 2 / 1024;
    return {
      title: '잠재 격자는 한 장에 ' + fmt(width / 8) + '칸 × ' + fmt(height / 8) + '칸입니다',
      missed: false,
      values: [kib(pixels), kib(grid)],
      bars: [
        { label: '그림 전체', value: kib(pixels), amount: pixels },
        { label: '잠재 격자', value: kib(grid), amount: grid, highlight: true },
      ],
      detail: '한 칸에 원소를 ' + fmt(channels) + '개 둡니다. 잠재 배열은 한 장에 ' + kib(grid / batch) +
        '로 RGB 배열 크기의 약 ' + fmt(grid * 100 / pixels) + '%입니다. 이 비율은 그림 수를 바꿔도 같습니다.',
    };
  },
};

export const workerTail: Plan = {
  id: 'worker-tail',
  title: '로더별 남는 표본 계산기',
  fields: [
    { name: 'samples', label: '표본 수', min: 1, max: 10000000, step: 1, initial: 1024 },
    { name: 'workers', label: '읽기 프로세스 수', min: 1, max: 128, step: 1, initial: 3 },
    { name: 'size', label: '한 묶음 (건)', min: 1, max: 4096, step: 1, initial: 64 },
  ],
  hint: '반복형 데이터를 중복 없이 최대한 고르게 나눕니다. 각 프로세스가 자기 몫에서 정해진 크기를 채우지 못한 마지막 묶음을 버립니다.',
  choices: [
    { label: '하나만', set: { workers: 1 } },
    { label: '넷으로 분배', set: { workers: 4 } },
    { label: '한 건씩', set: { size: 1 } },
  ],
  labels: ['학습에 사용', '버리는 표본'],
  note: '한 회차를 끝까지 읽는 경우입니다. 분산 학습용 샘플러가 표본을 더 넣거나 저장소에서 자료를 다른 비율로 나눠 주는 경우는 제외합니다.',
  calculate({ samples, workers, size }) {
    const base = Math.floor(samples / workers);
    const extra = samples % workers;
    const batches = (workers - extra) * Math.floor(base / size) + extra * Math.floor((base + 1) / size);
    const used = batches * size;
    const tail = samples - used;
    const share = extra
      ? '프로세스 ' + fmt(extra) + '개는 ' + count(base + 1) + '씩, 나머지는 ' + count(base) + '씩 받습니다.'
      : '각 프로세스가 ' + count(base) + '씩 받습니다.';
    return {
      title: used ? '학습에 ' + fmt(batches) + '묶음을 씁니다' : '온전히 채운 묶음이 없습니다',
      missed: !used,
      values: [count(used), count(tail)],
      bars: [
        { label: '채운 묶음', value: count(used), amount: used, highlight: true },
        { label: '남은 표본', value: count(tail), amount: tail },
      ],
      detail: share + ' 각자 버리는 양은 ' + count(base % size) +
        (extra && base % size !== (base + 1) % size ? ' 또는 ' + count((base + 1) % size) : '') + '입니다. 한 곳에서 묶으면 ' +
        (samples % size ? count(samples % size) + '이 남습니다.' : '버리는 표본이 없습니다.'),
    };
  },
};

export const localTraffic: Plan = {
  id: 'local-traffic',
  title: '노드 내부 전달 계산기',
  fields: [
    { name: 'ready', label: '후보가 있는 노드 (대)', min: 0, max: 4096, step: 1, initial: 3 },
    { name: 'empty', label: '후보가 없는 노드 (대)', min: 0, max: 4096, step: 1, initial: 5 },
    { name: 'rate', label: '노드당 시도 (회/초)', min: 1, max: 10000, step: 1, initial: 40 },
  ],
  hint: '노드마다 같은 수의 새 연결을 시도합니다. 같은 노드의 준비된 서버에만 보낼 수 있다고 가정합니다.',
  choices: [
    { label: '여덟 대에 배치', set: { ready: 8, empty: 0 } },
    { label: '한 대에 집중', set: { ready: 1, empty: 7 } },
    { label: '절반씩', set: { ready: 4, empty: 4 } },
  ],
  labels: ['전달 후보 있음', '전달 후보 없음'],
  note: '노드 수를 합친 뒤 전체 시도 수를 구합니다. 종료 중인 대상과 재시도는 제외하며 후보가 있어도 연결 성공이나 처리량은 보장되지 않습니다.',
  calculate({ ready, empty, rate }) {
    const offered = ready * rate;
    const noTarget = empty * rate;
    const nodes = ready + empty;
    return {
      title: nodes ? fmt(nodes) + '대에서 초당 ' + fmt(offered + noTarget) + '회 시도합니다' : '연결을 시도할 노드가 없습니다',
      missed: !nodes,
      values: [perSecond(offered), perSecond(noTarget)],
      bars: [
        { label: '같은 노드에 있음', value: perSecond(offered), amount: offered, highlight: true },
        { label: '같은 노드에 없음', value: perSecond(noTarget), amount: noTarget },
      ],
      detail: nodes ? '같은 노드에 대상이 있는 시도는 전체의 ' + (ready * 100 % nodes ? '약 ' : '') + fmt(ready * 100 / nodes) +
        '%입니다. 이미 후보가 있는 곳에 서버를 더 두어도 후보가 있는 노드 수는 그대로입니다.'
        : '후보가 있는 노드와 없는 노드 중 한쪽을 한 대 이상으로 설정해 보세요.',
    };
  },
};

export const rotateWindow: Plan = {
  id: 'rotate-window',
  title: '로그 보관 시간 계산기',
  fields: [
    { name: 'files', label: '파일 수 (현재 포함)', min: 1, max: 100, step: 1, initial: 5 },
    { name: 'size', label: '파일당 크기 (MiB)', min: 1, max: 4096, step: 1, initial: 12 },
    { name: 'rate', label: '기록 속도 (KiB/초)', min: 1, max: 65536, step: 1, initial: 256 },
  ],
  hint: '각 파일이 설정한 크기에 닿는 순간 교체한다고 가정합니다. 기록이 꾸준히 쌓여 오래된 파일부터 밀려나는 상황을 비교합니다.',
  choices: [
    { label: '초당 512 KiB', set: { rate: 512 } },
    { label: '열 개 보관', set: { files: 10 } },
    { label: '현재 파일만', set: { files: 1 } },
  ],
  labels: ['회전 직전', '회전 직후'],
  note: '현재 파일이 비는 순간에는 가득 찬 파일 하나만큼 시간이 줄어듭니다. 저장 방식을 단순화한 예로, 실제 설정에서 허용하는 파일 수와 압축, 검사 간격을 따로 확인합니다.',
  calculate({ files, size, rate }) {
    const capacity = files * size;
    const before = capacity * 1024 / rate;
    const after = (capacity - size) * 1024 / rate;
    return {
      title: '전체 파일에 ' + fmt(capacity) + ' MiB까지 담습니다',
      missed: false,
      values: [seconds(before), seconds(after)],
      bars: [
        { label: '가득 차면', value: seconds(before), amount: before },
        { label: '교체 직후', value: seconds(after), amount: after, highlight: true },
      ],
      detail: '파일 한 개를 채우는 데 약 ' + seconds(size * 1024 / rate) + '가 걸립니다. 새 파일로 넘어가면 ' +
        (files > 1 ? '가득 찬 파일 ' + fmt(files - 1) + '개에 ' + fmt(capacity - size) + ' MiB가 남습니다.' : '이전 기록이 사라집니다.'),
    };
  },
};
