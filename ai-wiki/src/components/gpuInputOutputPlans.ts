import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 10 }).format;
const sec = (n: number) => fmt(n) + '초';
const ms = (n: number) => fmt(n) + ' ms';
const count = (n: number) => fmt(n) + '개';
const perToken = (n: number) => fmt(n) + ' J/토큰';

export const decompress: Plan = {
  id: 'decompress-time',
  title: '압축 파일 읽기 시간 계산기',
  fields: [
    { name: 'raw', label: '원본 크기 (GB)', min: 0.1, max: 100000, step: 0.1, initial: 120 },
    { name: 'packed', label: '압축본 크기 (GB)', min: 0.1, max: 100000, step: 0.1, initial: 60 },
    { name: 'read', label: '저장소 읽기 속도 (GB/s)', min: 0.1, max: 1000, step: 0.1, initial: 3 },
    { name: 'decode', label: '압축 해제 속도 (GB/s)', min: 0.1, max: 1000, step: 0.1, initial: 4 },
  ],
  hint: '압축 해제 속도는 1초에 복원하는 원본의 크기입니다. 파일을 전부 읽은 뒤 메모리에서 압축을 풉니다.',
  choices: [
    { label: '해제 6 GB/s', set: { decode: 6 } },
    { label: '해제 8 GB/s', set: { decode: 8 } },
    { label: '크기 같게', set: { packed: 'raw' } },
  ],
  labels: ['원본 읽기', '압축본 읽기와 해제'],
  note: '두 파일의 읽기 속도는 같습니다. 디스크에 다시 쓰는 시간은 뺐습니다. 앞부분을 풀면서 뒷부분을 읽으면 두 단계가 겹친 만큼 시간이 줄어듭니다.',
  calculate({ raw, packed, read, decode }) {
    // Tenths share a common denominator, including exact ties.
    const [a, b, r, d] = [raw, packed, read, decode].map(n => Math.round(n * 10));
    const plain = a / r;
    const total = (b * d + a * r) / (r * d);
    const saved = ((a - b) * d - a * r) / (r * d);
    return {
      title: saved > 0 ? '압축본이 ' + sec(saved) + ' 빠릅니다' :
        saved < 0 ? '압축본이 ' + sec(-saved) + ' 더 걸립니다' : '두 방식의 준비 시간이 같습니다',
      missed: saved < 0,
      values: [sec(plain), sec(total)],
      bars: [
        { label: '원본', value: sec(plain), amount: plain },
        { label: '압축본', value: sec(total), amount: total, highlight: true },
      ],
      detail: '압축본을 읽는 데 ' + sec(b / r) + ', 푸는 데 ' + sec(a / d) + ' 걸립니다. ' +
        (a > b ? '해제 속도가 ' + fmt(a * r / (10 * (a - b))) + ' GB/s일 때 두 방식의 준비 시간이 같습니다.' :
          '파일이 작아지지 않아 읽는 시간을 아낄 수 없습니다.'),
    };
  },
};

export const samplerTail: Plan = {
  id: 'sampler-tail',
  title: '분산 학습 표본 수 계산기',
  fields: [
    { name: 'samples', label: '전체 표본 수', min: 1, max: 1000000000, step: 1, initial: 101 },
    { name: 'ranks', label: '학습 프로세스 수', min: 1, max: 65536, step: 1, initial: 4 },
    { name: 'batch', label: '프로세스당 배치 크기', min: 1, max: 100000, step: 1, initial: 8 },
  ],
  hint: '샘플러는 프로세스별로 표본 수를 맞추고, 로더는 그 안에서 배치를 만듭니다. 어느 쪽에서 나머지를 버리는지에 따라 한 바퀴 동안 쓰는 표본 수가 달라집니다.',
  choices: [
    { label: '표본 96개', set: { samples: 96 } },
    { label: '표본 95개', set: { samples: 95 } },
    { label: '표본 3개', set: { samples: 3 } },
  ],
  labels: ['채울 때 한 프로세스 몫', '버릴 때 한 프로세스 몫'],
  note: '표본마다 고유한 번호가 있다고 가정합니다. 막대는 중복을 포함한 전체 사용 횟수입니다. 로더가 짧은 배치를 버리면 앞에서 덧붙인 표본도 함께 빠질 수 있습니다.',
  calculate({ samples, ranks, batch }) {
    const fill = Math.ceil(samples / ranks);
    const trim = Math.floor(samples / ranks);
    const full = (n: number) => Math.floor(n / batch) * batch;
    // Every rank keeps a prefix of the same length, so their union is
    // the corresponding prefix of the original (possibly padded) order.
    const row = (label: string, n: number) => {
      const amount = n * ranks;
      const diff = amount - samples;
      const effect = diff > 0 ? fmt(diff) + '회 중복' : diff < 0 ? count(-diff) + ' 누락' : '한 번씩';
      return { label, amount, value: fmt(amount) + '회 · ' + effect, highlight: !diff };
    };
    return {
      title: fill === trim ? '기본 설정에서 모든 표본을 한 번씩 씁니다' :
        '기본 설정에서 ' + fmt(fill * ranks - samples) + '회 중복됩니다',
      missed: false,
      values: [count(fill), count(trim)],
      bars: [
        row('기본 설정', fill),
        row('샘플러만 버림', trim),
        row('로더만 버림', full(fill)),
        row('둘 다 버림', full(trim)),
      ],
      detail: '기본 설정에서는 각 프로세스가 ' + fmt(Math.ceil(fill / batch)) + '개 배치를 받습니다. ' +
        '마지막 배치에는 표본이 ' + count(fill % batch || batch) + ' 들어갑니다.',
    };
  },
};

export const flushInterval: Plan = {
  id: 'stream-flush',
  title: '첫 응답 대기 시간 계산기',
  fields: [
    { name: 'first', label: '첫 토큰 생성 시각 (ms)', min: 0, max: 600000, step: 1, initial: 300 },
    { name: 'gap', label: '이후 토큰 간격 (ms)', min: 1, max: 60000, step: 1, initial: 40 },
    { name: 'tokens', label: '전체 출력 토큰 수', min: 1, max: 1000000, step: 1, initial: 10 },
    { name: 'group', label: '한 번에 보낼 토큰 수', min: 1, max: 1000000, step: 1, initial: 4 },
  ],
  hint: '요청이 도착한 순간을 0 ms로 둡니다. 한 묶음이 차거나 생성이 끝나면 서버가 모아 둔 토큰을 즉시 보냅니다.',
  choices: [
    { label: '한 개씩', set: { group: 1 } },
    { label: '세 개씩', set: { group: 3 } },
    { label: '끝에 한 번', set: { group: 'tokens' } },
  ],
  labels: ['첫 전송 시각', '전체 전송 횟수'],
  note: '토큰을 만드는 속도는 일정하다고 봅니다. 네트워크 전송과 화면 표시, 프록시가 모아 두는 시간은 제외했습니다. 첫 토큰을 따로 보내면 첫 대기 시간도 달라집니다.',
  calculate({ first, gap, tokens, group }) {
    const delay = (Math.min(tokens, group) - 1) * gap;
    const last = first + (tokens - 1) * gap;
    const events = Math.ceil(tokens / group);
    return {
      title: delay ? '첫 전송까지 ' + ms(delay) + ' 더 기다립니다' : '첫 토큰이 나오자마자 보냅니다',
      missed: false,
      values: [ms(first + delay), fmt(events) + '회'],
      bars: [
        { label: '한 개씩 보낼 때 첫 전송', value: ms(first), amount: first },
        { label: '묶어서 보낼 때 첫 전송', value: ms(first + delay), amount: first + delay, highlight: true },
      ],
      detail: '두 방식 모두 마지막 전송 시각은 ' + ms(last) + '입니다. ' +
        '마지막 묶음에는 토큰이 ' + count(tokens % group || group) + ' 들어갑니다.',
    };
  },
};

export const tokenEnergy: Plan = {
  id: 'token-energy',
  title: '출력 토큰당 에너지 계산기',
  fields: [
    { name: 'power', label: '서버 전체 평균 전력 (W)', min: 1, max: 1000000, step: 1, initial: 2400 },
    { name: 'seconds', label: '측정 시간 (초)', min: 1, max: 86400, step: 1, initial: 120 },
    { name: 'output', label: '성공 응답의 출력 토큰 수', min: 1, max: 1000000000, step: 1, initial: 96000 },
    { name: 'target', label: '토큰당 에너지 목표 (J)', min: 0.001, max: 10000, step: 0.001, initial: 3 },
  ],
  hint: '같은 시간에 잰 서버의 평균 전력과 출력 토큰 합계를 넣으세요. 성공한 응답이 하나도 없으면 토큰당 에너지를 정의할 수 없습니다.',
  choices: [
    { label: '3,000 W로 90초', set: { power: 3000, seconds: 90 } },
    { label: '3,000 W로 96초', set: { power: 3000, seconds: 96 } },
    { label: '3,000 W로 120초', set: { power: 3000, seconds: 120 } },
  ],
  labels: ['토큰당 에너지', '서버 전체 전력량'],
  note: '평균 전력에는 대기 시간과 입력 처리, 실패한 요청에 쓴 전력도 포함합니다. 모델과 토크나이저, 입력 길이, 품질과 응답 기한을 맞춰 비교하세요.',
  calculate({ power, seconds, output, target }) {
    const joules = power * seconds;
    const used = joules / output;
    const diff = joules * 1000 - Math.round(target * 1000) * output;
    return {
      title: diff > 0 ? '토큰당 에너지가 목표를 넘었습니다' :
        diff < 0 ? '토큰당 에너지가 목표보다 낮습니다' : '토큰당 에너지가 목표와 같습니다',
      missed: diff > 0,
      values: [perToken(used), fmt(joules / 3600000) + ' kWh'],
      bars: [
        { label: '계산 결과', value: perToken(used), amount: used, highlight: true },
        { label: '목표', value: perToken(target), amount: target },
      ],
      detail: '서버가 쓴 에너지는 총 ' + fmt(joules) + ' J입니다. ' +
        '초당 평균 ' + fmt(output / seconds) + '개의 출력 토큰을 성공한 응답으로 보냈습니다.',
    };
  },
};
