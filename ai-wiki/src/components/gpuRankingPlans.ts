import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const discountedGain: Plan = {
  id: 'discounted-gain',
  title: '순위별 누적 이득 계산기',
  fields: [
    { name: 'g1', label: '첫째 문서 관련도', min: 0, max: 3, step: 1, initial: 3 },
    { name: 'g2', label: '둘째 문서 관련도', min: 0, max: 3, step: 1, initial: 0 },
    { name: 'g3', label: '셋째 문서 관련도', min: 0, max: 3, step: 1, initial: 2 },
    { name: 'g4', label: '넷째 문서 관련도', min: 0, max: 3, step: 1, initial: 1 },
  ],
  hint: '문서 네 개가 전부인 예시입니다. 검색 결과 순서대로 각 문서의 관련도를 0에서 3까지 매깁니다. 숫자가 클수록 더 관련 있습니다.',
  choices: [
    { label: '가장 좋은 순서', set: { g1: 3, g2: 2, g3: 1, g4: 0 } },
    { label: '첫 두 문서 교환', set: { g1: 0, g2: 3, g3: 2, g4: 1 } },
    { label: '전부 관련 없음', set: { g1: 0, g2: 0, g3: 0, g4: 0 } },
  ],
  labels: ['할인 누적 이득', '이상 순서 대비'],
  note: '관련도를 그대로 이득으로 사용합니다. 이상 순서의 이득이 0이면 비율을 매기지 않습니다.',
  calculate({ g1, g2, g3, g4 }) {
    const scores = [g1, g2, g3, g4];
    const dcg = (xs: number[]) => xs.reduce((total, x, i) => total + x / Math.log2(i + 2), 0);
    const current = dcg(scores);
    const best = dcg([...scores].sort((a, b) => b - a));
    const shown = (x: number) => x.toLocaleString('ko-KR', { maximumFractionDigits: 4 });
    const ratio = best ? fraction(current, best) : '산출 보류';
    return {
      title: best ? '가장 좋은 순서의 ' + ratio + '입니다' : '네 문서의 관련도가 모두 0입니다',
      missed: !best,
      values: [shown(current), ratio],
      bars: [
        { label: '현재 순서', value: shown(current), amount: current, highlight: true },
        { label: '이상 순서', value: shown(best), amount: best },
      ],
      detail: best ? '현재 관련도 합은 ' + fmt(scores.reduce((a, b) => a + b, 0)) +
        '입니다. 가장 높은 점수를 앞에 둘수록 순위 때문에 줄어드는 이득이 작아집니다. 비율은 반올림 전의 두 이득으로 구했습니다.' :
        '기준으로 삼을 가장 좋은 순서의 이득도 0입니다. 이 질문을 평균에 포함하는 규칙을 확인하세요.',
    };
  },
};

export const sharedLayer: Plan = {
  id: 'shared-layer',
  title: '공유하는 층의 가중치 계산기',
  fields: [
    { name: 'width', label: '입출력 너비', min: 1, max: 32768, step: 1, initial: 1024 },
    { name: 'copies', label: '호출 횟수', min: 1, max: 256, step: 1, initial: 3 },
  ],
  hint: '입력과 출력의 너비가 같고 편향을 포함한 선형 층을 가정합니다. 모든 매개변수는 4바이트 실수입니다.',
  choices: [
    { label: '한 번만 호출', set: { copies: 1 } },
    { label: '여섯 번 호출', set: { copies: 6 } },
    { label: '너비 2,048', set: { width: 2048 } },
  ],
  labels: ['공유한 매개변수', '별도 매개변수'],
  note: '한 층을 여러 번 쓰면 모든 호출이 같은 가중치를 사용합니다. 기울기와 학습 중간값, 최적화 상태는 제외합니다.',
  calculate({ width, copies }) {
    const one = width * (width + 1);
    const separate = one * copies;
    const items = (q: number) => fmt(q) + '개';
    const bytes = (q: number) => fmt(q * 4) + '바이트';
    return {
      title: copies > 1 ? '공유하면 ' + items(separate - one) + '가 줄어듭니다' : '한 번 호출하면 두 경우가 같습니다',
      missed: false,
      values: [items(one), items(separate)],
      bars: [
        { label: '층 한 벌', value: bytes(one), amount: one * 4, highlight: true },
        { label: '호출별로 따로', value: bytes(separate), amount: separate * 4 },
      ],
      detail: '한 벌에는 가중치 ' + items(width * width) + '와 편향 ' + items(width) +
        '가 있습니다. 공유해도 ' + fmt(copies) + '번의 호출은 그대로 남습니다.',
    };
  },
};

export const prefetchBuffer: Plan = {
  id: 'prefetch-buffer',
  title: '미리 읽기 버퍼 계산기',
  fields: [
    { name: 'sample', label: '한 장 크기(KiB)', min: 1, max: 16384, step: 1, initial: 256 },
    { name: 'batch', label: '묶음당 장수', min: 1, max: 1024, step: 1, initial: 32 },
    { name: 'depth', label: '버퍼 원소 수', min: 1, max: 128, step: 1, initial: 2 },
  ],
  hint: '같은 크기의 사진을 빈칸 없이 묶고 버퍼가 가득 찬 경우입니다. 묶기 전에는 사진 한 장, 묶은 뒤에는 한 묶음이 원소 하나입니다.',
  choices: [
    { label: '장수 1로 줄이기', set: { batch: 1 } },
    { label: '묶음당 64장', set: { batch: 64 } },
    { label: '원소 4개 보관', set: { depth: 4 } },
  ],
  labels: ['묶기 전 버퍼', '묶은 뒤 버퍼'],
  note: '막대는 대기 중인 사진 수입니다. 이미 처리하는 묶음, 추가 자료, 자동 조정과 메모리 할당 비용은 계산에 넣지 않았습니다.',
  calculate({ sample, batch, depth }) {
    const after = depth * batch;
    const capacity = (size: number) => size % 1024 === 0 ? fmt(size / 1024) + ' MiB' : fmt(size) + ' KiB';
    const photos = (count: number) => fmt(count) + '장';
    return {
      title: batch === 1 ? '두 버퍼의 크기가 같습니다' : '묶은 뒤에는 ' + fmt(batch) + '배의 공간을 씁니다',
      missed: false,
      values: [capacity(sample * depth), capacity(sample * after)],
      bars: [
        { label: '묶기 전', value: photos(depth), amount: depth },
        { label: '묶은 뒤', value: photos(after), amount: after, highlight: true },
      ],
      detail: '원소 ' + fmt(depth) + '개를 보관할 때 묶기 전에는 ' + photos(depth) +
        ', 묶은 뒤에는 ' + photos(after) + '이 대기합니다. 한 묶음의 크기는 ' + capacity(sample * batch) + '입니다.',
    };
  },
};

export const podFit: Plan = {
  id: 'pod-fit',
  title: '노드에 추가할 파드 수 계산기',
  fields: [
    { name: 'cpu', label: '남은 CPU(m)', min: 0, max: 256000, step: 1, initial: 12000 },
    { name: 'ram', label: '남은 메모리(GiB)', min: 0, max: 8192, step: 1, initial: 48 },
    { name: 'gpu', label: '남은 GPU(장)', min: 0, max: 64, step: 1, initial: 6 },
    { name: 'wantCpu', label: '파드당 CPU(m)', min: 1, max: 256000, step: 1, initial: 2500 },
    { name: 'wantRam', label: '파드당 메모리(GiB)', min: 1, max: 8192, step: 1, initial: 8 },
    { name: 'wantGpu', label: '파드당 GPU(장)', min: 1, max: 64, step: 1, initial: 1 },
  ],
  hint: '기존에 배정한 요청량을 뺀 노드 한 대의 여유분과 파드 한 개의 유효 요청량을 입력합니다. CPU 1개는 1,000m입니다.',
  choices: [
    { label: 'CPU 2,000m 요청', set: { wantCpu: 2000 } },
    { label: '메모리 16 GiB 요청', set: { wantRam: 16 } },
    { label: 'GPU 2장 요청', set: { wantGpu: 2 } },
  ],
  labels: ['추가할 파드', '남을 GPU'],
  note: '세 자원만 고려한 상한입니다. 노드의 파드 수 제한과 배치 조건, GPU 종류도 함께 확인하세요.',
  calculate({ cpu, ram, gpu, wantCpu, wantRam, wantGpu }) {
    const limits = [Math.floor(cpu / wantCpu), Math.floor(ram / wantRam), Math.floor(gpu / wantGpu)];
    const fit = Math.min(...limits);
    const tight = ['CPU', '메모리', 'GPU'].filter((_, i) => limits[i] === fit).join(', ');
    const used = fit * wantGpu;
    const left = gpu - used;
    const cards = (n: number) => fmt(n) + '장';
    return {
      title: fit ? '파드를 최대 ' + fmt(fit) + '개 더 배치할 수 있습니다' : '추가할 파드가 0개입니다',
      missed: !fit,
      values: [fmt(fit) + '개', cards(left)],
      bars: [
        { label: '추가 배정', value: cards(used), amount: used, highlight: true },
        { label: '남을 GPU', value: cards(left), amount: left },
      ],
      detail: '각각 CPU로 ' + fmt(limits[0]) + '개, 메모리로 ' + fmt(limits[1]) +
        '개, GPU로 ' + fmt(limits[2]) + '개까지 가능합니다. 상한을 정한 자원은 ' + tight +
        '입니다. 배치 후 CPU ' + fmt(cpu - fit * wantCpu) + 'm와 메모리 ' + fmt(ram - fit * wantRam) + ' GiB가 남습니다.',
    };
  },
};
