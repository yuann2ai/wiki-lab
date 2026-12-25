import type { Plan } from './gpuPlans';

const fixed = (value: number, digits = 2) => new Intl.NumberFormat('ko-KR', { maximumFractionDigits: digits }).format(value);
// Small results keep three significant digits instead of rounding to zero.
const show = (value: number, digits = 2) => value > 0 && value < 1 ?
  new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 3 }).format(value) : fixed(value, digits);

export const depreciation: Plan = {
  id: 'depreciation-cost',
  title: 'GPU 감가상각 계산기',
  fields: [
    { name: 'price', label: '취득가 (만 원)', min: 1, max: 10000000, step: 1, initial: 40000 },
    { name: 'residual', label: '잔존가치 (만 원)', min: 0, max: 10000000, step: 1, initial: 4000 },
    { name: 'months', label: '사용 기간 (개월)', min: 1, max: 120, step: 1, initial: 48 },
    { name: 'gpus', label: 'GPU 수', min: 1, max: 100000, step: 1, initial: 8 },
    { name: 'usage', label: '사용률 (%)', min: 1, max: 100, step: 1, initial: 60 },
  ],
  hint: '사용률만 바꿔도 GPU 한 시간에 나눠 담기는 장비값이 크게 달라집니다. 한 달은 730시간으로 계산합니다.',
  choices: [
    { label: '사용률 30%', set: { usage: 30 } },
    { label: '36개월', set: { months: 36 } },
    { label: '잔존가치 0원', set: { residual: 0 } },
  ],
  labels: ['월 감가상각비', 'GPU 시간당 장비값'],
  note: '취득가에서 잔존가치를 뺀 금액을 매달 똑같이 나누는 정액법입니다. 전력비와 인건비, 유지보수비는 들어 있지 않습니다. 회계 처리에 쓸 내용연수와 잔존가치는 회계 담당자가 정합니다.',
  calculate({ price, residual, months, gpus, usage }) {
    const loss = Math.max(0, price - residual);
    const monthly = loss / months;
    const hours = gpus * 730 * usage / 100;
    const hourly = monthly * 10000 / hours;
    const full = monthly * 10000 / (gpus * 730);
    const none = residual >= price;
    return {
      title: none ? '잔존가치가 취득가보다 작아야 비용이 생깁니다' : '쓰는 시간에만 장비값을 나눴습니다',
      missed: none,
      values: [show(monthly) + '만 원', show(hourly, 0) + '원'],
      bars: [
        { label: '항상 쓸 때 시간당', value: show(full, 0) + '원', amount: full },
        { label: '입력한 사용률에서 시간당', value: show(hourly, 0) + '원', amount: hourly, highlight: true },
      ],
      detail: '한 달에 쓰는 시간은 ' + fixed(hours) + ' GPU 시간입니다. 사용 기간 동안 나눠 담는 금액은 모두 ' + fixed(loss) + '만 원입니다.',
    };
  },
};

export const loading: Plan = {
  id: 'model-load',
  title: '모델 로딩 시간 계산기',
  fields: [
    { name: 'size', label: '모델 파일 (GB)', min: 0.1, max: 10000, step: 0.1, initial: 140 },
    { name: 'read', label: '저장장치 전체 읽기 (GB/s)', min: 0.1, max: 1000, step: 0.1, initial: 2 },
    { name: 'nodes', label: '동시에 읽는 노드 수', min: 1, max: 1000, step: 1, initial: 1 },
    { name: 'copy', label: 'GPU로 복사 (GB/s)', min: 0.1, max: 1000, step: 0.1, initial: 20 },
    { name: 'setup', label: '준비 작업 (초)', min: 0, max: 3600, step: 1, initial: 30 },
  ],
  hint: '여러 노드가 한꺼번에 읽으면 저장장치 속도를 똑같이 나눠 쓴다고 계산합니다. 가장 긴 구간부터 줄여 보세요.',
  choices: [
    { label: '저장장치 10 GB/s', set: { read: 10 } },
    { label: '모델 35 GB', set: { size: 35 } },
    { label: '노드 8대가 동시에', set: { nodes: 8 } },
  ],
  labels: ['전체 시간', '파일 읽기가 차지하는 비중'],
  note: '읽기, 복사, 준비를 차례로 한다고 가정합니다. 읽으면서 복사하거나 파일이 이미 호스트 메모리에 있으면 더 짧아집니다. 네트워크 한도와 압축 해제 시간은 따로 확인해야 합니다.',
  calculate({ size, read, nodes, copy, setup }) {
    const steps: [string, number][] = [['파일 읽기', size * nodes / read], ['GPU로 복사', size / copy], ['준비 작업', setup]];
    const total = steps.reduce((sum, step) => sum + step[1], 0);
    const longest = Math.max(...steps.map(step => step[1]));
    const names = steps.filter(step => step[1] === longest).map(step => step[0]);
    return {
      title: names.join('·') + (names.length > 1 ? ' 구간이 똑같이 가장 깁니다' : ' 구간이 가장 깁니다'),
      missed: false,
      values: [show(total) + '초', fixed(steps[0][1] / total * 100) + '%'],
      bars: steps.map(([label, amount]) => ({ label, value: show(amount) + '초', amount, highlight: amount === longest })),
      detail: '노드 한 대가 실제로 받는 읽기 속도는 ' + show(read / nodes) + ' GB/s입니다.' + (total >= 60 ? ' 전체 시간은 약 ' + fixed(total / 60, 1) + '분입니다.' : ''),
    };
  },
};

export const training: Plan = {
  id: 'training-time',
  title: '학습 시간 계산기',
  fields: [
    { name: 'params', label: '파라미터 수 (십억 개)', min: 0.1, max: 10000, step: 0.1, initial: 7 },
    { name: 'tokens', label: '학습 토큰 (십억 개)', min: 1, max: 100000, step: 1, initial: 1000 },
    { name: 'gpus', label: 'GPU 수', min: 1, max: 100000, step: 1, initial: 256 },
    { name: 'peak', label: 'GPU 명목 성능 (TFLOPS)', min: 1, max: 100000, step: 1, initial: 1000 },
    { name: 'rate', label: '실제 효율 (%)', min: 1, max: 100, step: 1, initial: 40 },
  ],
  hint: '명목 성능은 학습에 쓰는 정밀도의 값을 넣으세요. GPU 수를 늘리면 기간은 줄지만 GPU 시간은 그대로인지 비교해 보세요.',
  choices: [
    { label: '효율 50%', set: { rate: 50 } },
    { label: 'GPU 512장', set: { gpus: 512 } },
    { label: '토큰 2배', set: { tokens: 2000 } },
  ],
  labels: ['예상 기간', '필요한 GPU 시간'],
  note: '학습 연산량을 6 × 파라미터 수 × 토큰 수로 어림합니다. GPU 수를 바꿔도 효율이 그대로라고 가정하며 검증, 체크포인트 저장, 고장으로 멈춘 시간은 넣지 않습니다.',
  calculate({ params, tokens, gpus, peak, rate }) {
    // Billions times billions gives 1e18; TFLOPS gives 1e12, leaving a factor of 1e6.
    const seconds = 6 * params * tokens * 1e6 / (gpus * peak * rate / 100);
    const best = seconds * rate / 100;
    const days = seconds / 86400;
    const time = (value: number) => value >= 86400 ? fixed(value / 86400) + '일' : value >= 3600 ? fixed(value / 3600) + '시간' : show(value / 60) + '분';
    return {
      title: days >= 1 ? '학습에 하루 이상 걸립니다' : '하루 안에 끝납니다',
      missed: false,
      values: [time(seconds), show(seconds / 3600 * gpus, 0) + '시간'],
      bars: [
        { label: '효율 100%일 때', value: time(best), amount: best },
        { label: '입력한 효율에서', value: time(seconds), amount: seconds, highlight: true },
      ],
      detail: '전체 연산량은 ' + show(6 * params * tokens / 10000) + ' × 10²²번입니다. 하루를 쉬지 않고 돌리면 GPU 시간은 ' + fixed(gpus * 24) + '시간씩 늘어납니다.',
    };
  },
};
