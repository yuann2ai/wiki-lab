import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const gridFits: Plan = {
  id: 'grid-fits',
  title: '교차 검증 훈련 횟수 계산기',
  fields: [
    { name: 'primary', label: '첫 설정 후보', min: 1, max: 100, step: 1, initial: 3 },
    { name: 'secondary', label: '둘째 설정 후보', min: 1, max: 100, step: 1, initial: 2 },
    { name: 'folds', label: '검증 묶음 수', min: 2, max: 100, step: 1, initial: 4 },
  ],
  hint: '두 설정에서 후보를 하나씩 골라 모든 조합을 시험합니다. 선택한 조합으로 전체 훈련 자료를 한 번 더 학습합니다.',
  choices: [
    { label: '둘째 후보 추가', set: { primary: 3, secondary: 3, folds: 4 } },
    { label: '다섯 묶음', set: { primary: 3, secondary: 2, folds: 5 } },
    { label: '후보 한 조합', set: { primary: 1, secondary: 1, folds: 4 } },
  ],
  labels: ['검증용 훈련', '다시 학습 포함'],
  note: '각 조합마다 모든 검증 묶음을 한 번씩 씁니다. 묶음을 만들 표본은 충분하다고 가정합니다. 병렬로 진행해도 훈련 횟수는 같습니다.',
  calculate({ primary, secondary, folds }) {
    const sets = primary * secondary;
    const first = sets * folds;
    const second = first + 1;
    const left = fmt(first) + '회';
    const right = fmt(second) + '회';
    return {
      title: '조합은 모두 ' + fmt(sets) + '개입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '검증용', value: left, amount: first },
        { label: '전체', value: right, amount: second, highlight: true },
      ],
      detail: fmt(sets) + '개 조합에 ' + fmt(folds) + '회씩 훈련한 뒤 한 번 더 학습합니다. 별도 시험 자료는 마지막 평가까지 남겨 둡니다.',
    };
  },
};

export const emaRetain: Plan = {
  id: 'ema-retain',
  title: '이전 가중치의 영향 계산기',
  fields: [
    { name: 'decay', label: '이전 값의 비율(%)', min: 0, max: 99, step: 1, initial: 75 },
    { name: 'updates', label: '추가 갱신 횟수', min: 0, max: 100, step: 1, initial: 2 },
  ],
  hint: '평균 모델의 첫 값은 100입니다. 그 뒤 매번 20이 들어옵니다. 맨 처음에 복사한 횟수는 추가 갱신에서 뺍니다.',
  choices: [
    { label: '첫 복사 직후', set: { decay: 75, updates: 0 } },
    { label: '네 번 반영', set: { decay: 75, updates: 4 } },
    { label: '절반씩 반영', set: { decay: 50, updates: 2 } },
  ],
  labels: ['첫 값의 몫', '평균 모델의 값'],
  note: '막대는 첫 값과 그 뒤에 들어온 값들의 비중입니다. 표시할 때만 소수점 아래 두 자리까지 반올림합니다.',
  calculate({ decay, updates }) {
    const base = BigInt(100) ** BigInt(updates);
    const share = BigInt(decay) ** BigInt(updates);
    const rest = base - share;
    const piece = (value: bigint, scale: number) =>
      Number((BigInt(scale) * value + base / BigInt(2)) / base) / 100;
    const format = (value: bigint) => {
      const n = piece(value, 10000);
      if (value > BigInt(0) && n === 0) return '0.01% 미만';
      if (value < base && n === 100) return '99.99% 초과';
      return fmt(n) + '%';
    };
    const total = 20 + piece(share, 8000);
    const ratio = updates === 0 ? 1 : (decay / 100) ** updates;
    const reading = total === 20 && share > BigInt(0) ? '20 초과' : fmt(total);
    return {
      title: updates === 0 ? '첫 값을 그대로 복사합니다' : decay === 0 ? '새 값만 남습니다' : '첫 값의 영향이 줄어듭니다',
      missed: false,
      values: [format(share), reading],
      bars: [
        { label: '처음', value: format(share), amount: ratio },
        { label: '그 뒤', value: format(rest), amount: 1 - ratio, highlight: true },
      ],
      detail: updates === 0 ? '아직 새 값 20을 섞지 않았습니다.' :
        '매번 직전 평균의 ' + fmt(decay) + '%와 새 값의 ' + fmt(100 - decay) + '%를 더합니다. 같은 비율로 ' + fmt(updates) + '번 계산했습니다.',
    };
  },
};

export const cropOutput: Plan = {
  id: 'crop-output',
  title: '잘라 낸 사진의 배열 크기 계산기',
  fields: [
    { name: 'height', label: '자른 세로', min: 1, max: 256, step: 1, initial: 128 },
    { name: 'width', label: '자른 가로', min: 1, max: 256, step: 1, initial: 192 },
    { name: 'images', label: '사진 수', min: 1, max: 512, step: 1, initial: 1 },
  ],
  hint: '원본은 각 변이 256칸인 RGB 사진입니다. 채널마다 한 칸을 원본에서 1바이트, 출력에서 4바이트로 저장합니다.',
  choices: [
    { label: '128칸 정사각형', set: { height: 128, width: 128, images: 1 } },
    { label: '32장 묶음', set: { height: 128, width: 192, images: 32 } },
    { label: '더 작게 자름', set: { height: 64, width: 96, images: 1 } },
  ],
  labels: ['원본 배열', '출력 배열'],
  note: '세 채널을 그대로 씁니다. 원본과 출력이 모두 1,024바이트의 배수일 때는 KiB로, 그 밖에는 둘 다 바이트(B)로 표시합니다. 막대는 압축을 푼 배열의 크기를 비교합니다.',
  calculate({ height, width, images }) {
    const first = 256 * 256 * 3 * images;
    const second = width * height * 3 * 4 * images;
    const wholeKiB = first % 1024 === 0 && second % 1024 === 0;
    const display = (n: number) => wholeKiB ? fmt(n / 1024) + ' KiB' : fmt(n) + ' B';
    const left = display(first);
    const right = display(second);
    return {
      title: second === first ? '두 배열의 크기가 같습니다' : second > first ? '자른 뒤 더 커집니다' : '자른 뒤 더 작아집니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '원본', value: left, amount: first },
        { label: '출력', value: right, amount: second, highlight: true },
      ],
      detail: '원본 사진 한 장에서 화소 ' + fmt(width * height) + '개를 남깁니다. 출력은 채널을 모두 합쳐 화소 한 개에 12바이트입니다.',
    };
  },
};

export const targetTime: Plan = {
  id: 'target-time',
  title: '목표 시간과 GPU 계산 속도 계산기',
  fields: [
    { name: 'fixed', label: '준비 시간(초)', min: 0, max: 3600, step: 1, initial: 40 },
    { name: 'seconds', label: '원래 계산 시간(초)', min: 1, max: 3600, step: 1, initial: 60 },
    { name: 'target', label: '전체 목표(초)', min: 1, max: 7200, step: 1, initial: 60 },
  ],
  hint: '준비를 마친 뒤에 계산을 시작합니다. 원래 속도를 1배로 놓고 목표에 맞는 가장 작은 정수 배속을 찾습니다.',
  choices: [
    { label: '목표 65초', set: { fixed: 40, seconds: 60, target: 65 } },
    { label: '목표 40초', set: { fixed: 40, seconds: 60, target: 40 } },
    { label: '원래 시간', set: { fixed: 40, seconds: 60, target: 100 } },
  ],
  labels: ['계산에 쓸 시간', '최소 정수 배속'],
  note: '같은 작업에서 준비 시간은 그대로이고 계산 시간만 배속에 반비례합니다. 막대는 준비 시간을 포함한 원래 시간과 목표 시간입니다. 실제 장비에서 가능한 배속은 따로 확인합니다.',
  calculate({ fixed, seconds, target }) {
    const budget = Math.max(0, target - fixed);
    const speed = budget > 0 ? Math.ceil(seconds / budget) : 0;
    const before = fixed + seconds;
    const unit = (n: number) => fmt(n) + '초';
    return {
      title: !speed ? '계산 시간을 확보해야 합니다' : speed === 1 ? '이미 목표에 맞습니다' : '최소 ' + fmt(speed) + '배가 필요합니다',
      missed: !speed,
      values: [unit(budget), speed ? fmt(speed) + '배' : '불가능'],
      bars: [
        { label: '원래', value: unit(before), amount: before },
        { label: '목표', value: unit(target), amount: target, highlight: true },
      ],
      detail: !speed ? (fixed === target ? '준비만으로 목표 시간을 다 썼습니다.' : '준비 시간만으로 목표를 ' + unit(fixed - target) + ' 넘깁니다.') + ' 준비 시간을 줄이거나 목표를 조정해야 합니다.'
        : speed === 1 ? '가속하지 않아도 ' + unit(before) + ' 안에 끝납니다.'
        : '이 배속에서는 준비와 계산을 합해 ' + unit(fixed + seconds / speed) + (seconds * 100 % speed === 0 ? ' 걸립니다.' : ' 정도 걸립니다.') + ' 한 단계 낮은 정수 배속에서는 목표를 넘습니다.',
    };
  },
};
