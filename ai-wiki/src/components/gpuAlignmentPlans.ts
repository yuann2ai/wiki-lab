import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const ctcMinimum: Plan = {
  id: 'ctc-minimum',
  title: 'CTC 최소 프레임 계산기',
  fields: [
    { name: 'letters', label: '정답 글자 수', min: 1, max: 1000, step: 1, initial: 5 },
    { name: 'repeats', label: '연속 중복 자리 수', min: 0, max: 999, step: 1, initial: 3 },
    { name: 'frames', label: '유효 프레임 수', min: 1, max: 4000, step: 1, initial: 7 },
  ],
  hint: '같은 글자가 바로 이어지는 자리마다 빈 기호가 필요합니다. 세 글자가 모두 같으면 중복 자리는 두 곳입니다.',
  choices: [
    { label: '중복 두 곳', set: { letters: 5, repeats: 2, frames: 7 } },
    { label: '모두 같은 글자', set: { letters: 5, repeats: 4, frames: 7 } },
    { label: '여덟 프레임', set: { letters: 5, repeats: 3, frames: 8 } },
  ],
  labels: ['필요한 최소 길이', '입력 길이'],
  note: '막대는 정답을 만들 때 필요한 길이와 패딩을 제외한 실제 입력 길이입니다. 점수와 인식 품질은 계산하지 않습니다.',
  calculate({ letters, repeats, frames }) {
    const valid = repeats < letters;
    const needed = valid ? letters + repeats : 0;
    const difference = frames - needed;
    const length = (x: number) => fmt(x) + '칸';
    const minimum = valid ? length(needed) : '입력 확인';
    return {
      title: !valid ? '연속 중복은 최대 ' + fmt(letters - 1) + '곳입니다'
        : difference < 0 ? length(-difference) + ' 부족합니다'
        : difference === 0 ? '필요한 길이와 꼭 맞습니다' : length(difference) + ' 남습니다',
      missed: !valid || difference < 0,
      values: [minimum, length(frames)],
      bars: [
        { label: '최소', value: minimum, amount: needed },
        { label: '입력', value: length(frames), amount: frames, highlight: true },
      ],
      detail: valid ? '글자 ' + fmt(letters) + '개를 놓고 같은 글자가 만나는 ' + fmt(repeats) + '곳에 한 칸씩 더합니다.'
        : '첫 글자에는 앞 글자가 없습니다. 중복 자리 수를 글자 수보다 작게 입력하세요.',
    };
  },
};

export const stepDecay: Plan = {
  id: 'step-decay',
  title: '학습 회차별 학습률 계산기',
  fields: [
    { name: 'start', label: '초기 학습률(천분의 일)', min: 1, max: 1000, step: 1, initial: 80 },
    { name: 'interval', label: '줄이는 간격(회)', min: 1, max: 100, step: 1, initial: 3 },
    { name: 'round', label: '확인할 회차', min: 1, max: 100, step: 1, initial: 6 },
    { name: 'keep', label: '남기는 비율(%)', min: 10, max: 100, step: 10, initial: 50 },
  ],
  hint: '초기값은 천분의 일 단위로 받습니다. 80을 입력하면 0.08에서 시작합니다. 매 회를 마칠 때 StepLR을 한 번 호출합니다.',
  choices: [
    { label: '세 번째 회차', set: { start: 80, interval: 3, round: 3, keep: 50 } },
    { label: '일곱 번째 회차', set: { start: 80, interval: 3, round: 7, keep: 50 } },
    { label: '두 회마다 절반', set: { start: 80, interval: 2, round: 6, keep: 50 } },
  ],
  labels: ['해당 회차 학습률', '종료 직후 학습률'],
  note: '막대는 두 학습률을 비교합니다. 값은 소수점 아래 여덟 자리까지 표시하며 다른 조정은 생략합니다.',
  calculate({ start, interval, round, keep }) {
    const before = Math.floor((round - 1) / interval);
    const after = Math.floor(round / interval);
    const rate = (n: number) => start / 1000 * Math.pow(keep / 100, n);
    const current = rate(before);
    const next = rate(after);
    const label = (n: number) => {
      // Round the exact decimal ratio at eight places before converting to a number.
      const scaled = BigInt(start) * BigInt(100000) * BigInt(keep) ** BigInt(n);
      const divisor = BigInt(100) ** BigInt(n);
      if (scaled < divisor) return '0.00000001 미만';
      const digits = (scaled + divisor / BigInt(2)) / divisor;
      return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 8 }).format(Number(digits) / 1e8);
    };
    return {
      title: keep === 100 ? '학습률을 그대로 유지합니다' : before === after
        ? '이번 회차 끝에는 값이 유지됩니다' : '이번 회차를 마치고 값을 줄입니다',
      missed: false,
      values: [label(before), label(after)],
      bars: [
        { label: '학습 중', value: label(before), amount: current },
        { label: '종료 직후', value: label(after), amount: next, highlight: true },
      ],
      detail: '처음 값은 ' + label(0) + '입니다. ' + fmt(round) + '회차에 들어가기 전에는 배율을 ' +
        fmt(before) + '번 적용했고, 이 회차를 마치면 총 ' + fmt(after) + '번 적용한 상태입니다.',
    };
  },
};

export const joinProduct: Plan = {
  id: 'join-product',
  title: '사진별 결합 행 수 계산기',
  fields: [
    { name: 'capA', label: '가의 자막 수', min: 0, max: 1000, step: 1, initial: 3 },
    { name: 'boxA', label: '가의 영역 수', min: 0, max: 1000, step: 1, initial: 4 },
    { name: 'capB', label: '나의 자막 수', min: 0, max: 1000, step: 1, initial: 2 },
    { name: 'boxB', label: '나의 영역 수', min: 0, max: 1000, step: 1, initial: 1 },
  ],
  hint: '두 사진의 자막 표와 영역 표에서 사진 번호가 같은 행끼리만 짝짓습니다. 서로 다른 번호의 조합은 빠집니다.',
  choices: [
    { label: '나의 영역 없음', set: { capA: 3, boxA: 4, capB: 2, boxB: 0 } },
    { label: '영역 하나씩', set: { capA: 3, boxA: 1, capB: 2, boxB: 1 } },
    { label: '서로 다른 사진', set: { capA: 3, boxA: 0, capB: 0, boxB: 4 } },
  ],
  labels: ['가능한 전체 조합', '같은 사진끼리 결합'],
  note: '막대는 두 표의 모든 행을 짝지었을 때와 사진 번호로 내부 결합했을 때의 행 수입니다. 한쪽 기록이 없는 사진은 결과에 남지 않습니다.',
  calculate({ capA, boxA, capB, boxB }) {
    const all = (capA + capB) * (boxA + boxB);
    const a = capA * boxA;
    const b = capB * boxB;
    const joined = a + b;
    const rows = (x: number) => fmt(x) + '행';
    return {
      title: !joined ? '같은 사진으로 연결된 행이 없습니다'
        : '가에서 ' + rows(a) + ', 나에서 ' + rows(b) + '을 얻습니다',
      missed: !joined,
      values: [rows(all), rows(joined)],
      bars: [
        { label: '모든 짝', value: rows(all), amount: all },
        { label: '내부 결합', value: rows(joined), amount: joined, highlight: true },
      ],
      detail: '사진마다 자막 수와 영역 수를 곱한 뒤 더합니다. 번호가 서로 다른 짝은 ' + fmt(all - joined) + '개입니다.',
    };
  },
};

export const restartDelay: Plan = {
  id: 'restart-delay',
  title: '추론 서비스 복구 시간 계산기',
  fields: [
    { name: 'cleanup', label: '후처리(초)', min: 0, max: 600, step: 1, initial: 2 },
    { name: 'wait', label: '재시작 대기(초)', min: 0, max: 600, step: 1, initial: 5 },
    { name: 'load', label: '모델 읽기(초)', min: 0, max: 3600, step: 1, initial: 12 },
    { name: 'probe', label: '시험 추론(초)', min: 0, max: 600, step: 1, initial: 3 },
  ],
  hint: '실패를 감지한 뒤 후처리, 고정 대기, 모델 읽기, 시험 추론이 순서대로 진행됩니다. 재시작은 한 번에 성공한다고 가정합니다.',
  choices: [
    { label: '대기 1초', set: { cleanup: 2, wait: 1, load: 12, probe: 3 } },
    { label: '모델 읽기 6초', set: { cleanup: 2, wait: 5, load: 6, probe: 3 } },
    { label: '대기 없이 시작', set: { cleanup: 2, wait: 0, load: 12, probe: 3 } },
  ],
  labels: ['새 프로세스 준비', '실패 감지부터 복구'],
  note: '막대는 새 프로세스의 준비 시간과 그 시간을 포함한 전체 복구 시간입니다. 추가 재시도와 다른 서비스의 대기는 제외합니다.',
  calculate({ cleanup, wait, load, probe }) {
    const preparation = load + probe;
    const total = cleanup + wait + preparation;
    const secs = (n: number) => fmt(n) + '초';
    return {
      title: '준비 신호가 올 때까지 ' + secs(total) + ' 걸립니다',
      missed: false,
      values: [secs(preparation), secs(total)],
      bars: [
        { label: '준비', value: secs(preparation), amount: preparation },
        { label: '전체', value: secs(total), amount: total, highlight: true },
      ],
      detail: '새 프로세스가 시작하기까지 ' + secs(cleanup + wait) + ' 걸립니다. ' +
        (wait ? '대기만 없애면 복구 시간은 ' + secs(total - wait) + '입니다.' : '이미 재시작 대기가 없습니다.'),
    };
  },
};
