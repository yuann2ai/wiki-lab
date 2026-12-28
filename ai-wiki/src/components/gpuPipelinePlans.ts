import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 6 }).format;
const tokens = (value: number) => fmt(value) + '토큰';

export const compilePayback: Plan = {
  id: 'compile-time',
  title: '컴파일 손익분기점 계산기',
  fields: [
    { name: 'setup', label: '추가 준비 시간 (초)', min: 0, max: 3600, step: 0.1, initial: 12 },
    { name: 'before', label: '기존 1회 시간 (ms)', min: 0.1, max: 10000, step: 0.1, initial: 32 },
    { name: 'after', label: '컴파일 후 1회 시간 (ms)', min: 0.1, max: 10000, step: 0.1, initial: 20 },
    { name: 'runs', label: '실행 횟수', min: 1, max: 1000000, step: 1, initial: 1500 },
  ],
  hint: '같은 모양의 입력을 여러 번 처리합니다. 첫 실행에만 더 드는 시간을 준비 시간에 넣으세요. 매번 드는 연산 시간은 따로 셉니다.',
  choices: [
    { label: '500회', set: { runs: 500 } },
    { label: '1,000회', set: { runs: 1000 } },
    { label: '1,001회', set: { runs: 1001 } },
  ],
  labels: ['더 빨라지는 첫 횟수', '준비 포함 총시간'],
  note: '실행을 순서대로 마치며, 한 번 만든 코드를 계속 쓴다고 가정합니다. 두 방식의 총시간이 같은 횟수는 제외합니다.',
  calculate({ setup, before, after, runs }) {
    // Work in tenths of a millisecond so exact ties stay exact.
    const cost = Math.round(setup * 10000);
    const first = Math.round(before * 10);
    const next = Math.round(after * 10);
    const saving = first - next;
    const original = runs * first;
    const compiled = cost + runs * next;
    const diff = original - compiled;
    const seconds = (n: number) => fmt(n / 10000) + '초';
    const threshold = saving > 0 ? Math.floor(cost / saving) + 1 : null;
    return {
      title: diff === 0 ? '두 방식의 총시간이 같습니다' : diff > 0
        ? '컴파일하면 ' + seconds(diff) + ' 줄어듭니다'
        : '컴파일하면 ' + seconds(-diff) + ' 더 걸립니다',
      missed: diff < 0,
      values: [threshold === null ? '없음' : fmt(threshold) + '회', seconds(compiled)],
      bars: [
        { label: '기존 방식', value: seconds(original), amount: original },
        { label: '준비와 실행', value: seconds(compiled), amount: compiled, highlight: true },
      ],
      detail: threshold === null
        ? '컴파일 후 한 번 실행하는 시간이 줄지 않아 반복해도 더 빨라지지 않습니다.'
        : '한 번에 ' + fmt(saving / 10) + ' ms를 아낍니다. ' + (cost === 0
          ? '준비 비용이 없어 첫 실행부터 시간이 줄어듭니다.'
          : cost % saving === 0
            ? fmt(threshold - 1) + '회에서 준비 비용을 정확히 만회하고 다음 실행부터 이득입니다.'
            : fmt(threshold) + '회에서 누적 절약 시간이 처음으로 준비 비용을 넘습니다.'),
    };
  },
};

export const visionTokens: Plan = {
  id: 'image-tokens',
  title: '이미지 시각 토큰 계산기',
  fields: [
    { name: 'width', label: '조정 후 가로 (픽셀)', min: 28, max: 5600, step: 28, initial: 1008 },
    { name: 'height', label: '조정 후 세로 (픽셀)', min: 28, max: 5600, step: 28, initial: 672 },
    { name: 'images', label: '같은 크기의 이미지 수', min: 1, max: 64, step: 1, initial: 2 },
  ],
  hint: '가로와 세로에 28의 배수를 넣으세요. 14픽셀 정사각형 패치 네 개를 가로 두 칸, 세로 두 칸씩 묶어 시각 토큰 하나를 만듭니다.',
  choices: [
    { label: '504 × 336', set: { width: 504, height: 336 } },
    { label: '1장', set: { images: 1 } },
    { label: '4장', set: { images: 4 } },
  ],
  labels: ['이미지 한 장', '이미지 전체'],
  note: 'Qwen2-VL의 정지 이미지 격자를 예로 듭니다. 모델별 입력 한도, 크기 조정, 이미지 앞뒤의 특수 토큰과 질문 텍스트는 계산에서 뺐습니다.',
  calculate({ width, height, images }) {
    const cols = width / 14;
    const rows = height / 14;
    const one = (cols / 2) * (rows / 2);
    const total = one * images;
    return {
      title: '한 장에 가로 ' + fmt(cols / 2) + '칸, 세로 ' + fmt(rows / 2) + '칸이 남습니다',
      missed: false,
      values: [tokens(one), tokens(total)],
      bars: [
        { label: '묶기 전 전체 패치', value: fmt(4 * total) + '개', amount: 4 * total },
        { label: '묶은 뒤 전체 토큰', value: tokens(total), amount: total, highlight: true },
      ],
      detail: '한 장을 가로 ' + fmt(cols) + '개, 세로 ' + fmt(rows) + '개로 자르면 패치가 ' +
        fmt(rows * cols) + '개입니다. 네 개씩 묶은 뒤 ' + fmt(images) + '장에 필요한 토큰을 더했습니다.',
    };
  },
};

const mpps = (n: number) => fmt(n) + ' Mpps';

export const frameRate: Plan = {
  id: 'frame-rate',
  title: '이더넷 프레임 처리량 계산기',
  fields: [
    { name: 'rate', label: '한 방향 회선 속도 (Gb/s)', min: 1, max: 800, step: 1, initial: 100 },
    { name: 'frame', label: '프레임 길이 (바이트)', min: 64, max: 1518, step: 1, initial: 1518 },
    { name: 'limit', label: '서버 처리 한도 (Mpps)', min: 0.1, max: 2000, step: 0.1, initial: 10 },
  ],
  hint: '프레임 길이는 목적지 주소부터 오류 검사값까지입니다. 여기서 1 Mpps는 초당 프레임 100만 개입니다. 서버 처리 한도는 가정값입니다.',
  choices: [
    { label: '64바이트', set: { frame: 64 } },
    { label: '512바이트', set: { frame: 512 } },
    { label: '서버 5 Mpps', set: { limit: 5 } },
  ],
  labels: ['회선의 프레임 한도', '최대 회선 이용률'],
  note: '같은 길이의 프레임을 연달아 보냅니다. 프레임 앞의 8바이트와 프레임 사이의 평균 12바이트 시간도 셉니다. 이용률은 이 시간을 포함하며 응용 데이터의 비율과 다릅니다.',
  calculate({ rate, frame, limit }) {
    const bits = (frame + 20) * 8;
    const line = rate * 1000 / bits;
    const demand = Math.round(limit * 10) * bits;
    const available = rate * 10000;
    const slower = demand < available;
    const fraction = Math.min(1, demand / available);
    return {
      title: slower ? '서버가 먼저 처리 한도에 닿습니다' : demand === available
        ? '서버와 회선의 한도가 같습니다' : '회선이 먼저 가득 찹니다',
      missed: slower,
      values: [mpps(line), fmt(fraction * 100) + '%'],
      bars: [
        { label: '회선 한도', value: mpps(line), amount: line },
        { label: '서버 한도', value: mpps(limit), amount: limit, highlight: slower },
      ],
      detail: '프레임 한 개에 ' + fmt(frame + 20) + '바이트 시간이 듭니다. 두 한도 중 작은 값인 ' +
        mpps(Math.min(limit, line)) + '까지 처리할 수 있습니다.',
    };
  },
};

function storage(bytes: number) {
  if (bytes < 1000) return fmt(bytes) + ' B';
  if (bytes < 1e6) return fmt(bytes / 1000) + ' kB';
  if (bytes < 1e9) return fmt(bytes / 1e6) + ' MB';
  if (bytes < 1e12) return fmt(bytes / 1e9) + ' GB';
  return fmt(bytes / 1e12) + ' TB';
}

export const sampleStorage: Plan = {
  id: 'sample-storage',
  title: '지표 표본 저장량 계산기',
  fields: [
    { name: 'series', label: '수집할 시계열 수', min: 1, max: 1000000, step: 1, initial: 50000 },
    { name: 'interval', label: '수집 간격 (초)', min: 1, max: 3600, step: 1, initial: 15 },
    { name: 'days', label: '보관 기간 (일)', min: 1, max: 365, step: 1, initial: 15 },
    { name: 'bytes', label: '표본당 평균 바이트', min: 0.1, max: 16, step: 0.1, initial: 2 },
  ],
  hint: '시작과 동시에 한 번 수집하고 같은 간격으로 반복합니다. 종료 시각에 도달하면 수집하지 않습니다. 모든 시계열이 같은 시각에 시작해 빠짐없이 기록된다고 가정합니다.',
  choices: [
    { label: '5초마다', set: { interval: 5 } },
    { label: '30초마다', set: { interval: 30 } },
    { label: '30일 보관', set: { days: 30 } },
  ],
  labels: ['전체 표본 수', '압축 표본 예상 크기'],
  note: '1 GB는 10억 바이트입니다. 인덱스, 쓰기 전 로그, 복제본, 임시 파일과 여유 공간은 별도로 잡으세요. 표본당 바이트는 기록 형식과 값의 변화에 따라 달라집니다.',
  calculate({ series, interval, days, bytes }) {
    const perSeries = Math.ceil(days * 86400 / interval);
    const samples = series * perSeries;
    const firstDay = series * Math.ceil(86400 / interval);
    const size = (count: number) => count * Math.round(bytes * 10) / 10;
    const total = size(samples);
    return {
      title: '시계열 하나에 표본 ' + fmt(perSeries) + '개가 쌓입니다',
      missed: false,
      values: [fmt(samples) + '개', storage(total)],
      bars: [
        { label: '첫 24시간', value: storage(size(firstDay)), amount: size(firstDay) },
        { label: '전체 보관 기간', value: storage(total), amount: total, highlight: true },
      ],
      detail: '첫날 표본은 ' + fmt(firstDay) + '개입니다. ' + (86400 % interval === 0
        ? '하루 표본 수에 ' + fmt(days) + '일과 표본당 평균 ' + fmt(bytes) + '바이트를 곱했습니다.'
        : '하루가 수집 간격으로 나누어떨어지지 않아 전체 기간의 시작부터 끝 직전까지 한 번에 셌습니다.'),
    };
  },
};
