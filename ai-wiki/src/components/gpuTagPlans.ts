import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const exactSpan: Plan = {
  id: 'exact-span',
  title: '이름 구간 점수 계산기',
  fields: [
    { name: 'truth', label: '정답 구간 수', min: 1, max: 100000, step: 1, initial: 5 },
    { name: 'found', label: '예측 구간 수', min: 1, max: 100000, step: 1, initial: 3 },
    { name: 'hits', label: '일치한 구간 수', min: 0, max: 100000, step: 1, initial: 2 },
  ],
  hint: '시작과 끝, 이름의 종류가 모두 맞은 경우만 한 번씩 셉니다. 정답과 예측은 각각 한 곳 이상 입력하세요.',
  choices: [
    { label: '끝을 고침', set: { truth: 5, found: 3, hits: 3 } },
    { label: '모두 빗나감', set: { truth: 5, found: 3, hits: 0 } },
    { label: '전부 찾음', set: { truth: 5, found: 7, hits: 5 } },
  ],
  labels: ['정밀도', '재현율'],
  note: '같은 문장을 한 번만 세고 모든 문장의 구간 수를 모았습니다. 정밀도와 재현율이 모두 0이면 F1도 0으로 둡니다.',
  calculate({ truth, found, hits }) {
    const valid = hits <= Math.min(truth, found);
    const matched = valid ? hits : 0;
    const first = 100 * matched / found;
    const second = 100 * matched / truth;
    const left = valid ? fraction(hits, found) : '입력 확인';
    const right = valid ? fraction(hits, truth) : '입력 확인';
    return {
      title: valid ? 'F1 점수는 ' + fraction(2 * hits, truth + found) + '입니다' : '일치한 수를 확인하세요',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '정밀도', value: left, amount: first },
        { label: '재현율', value: right, amount: second, highlight: true },
      ],
      detail: valid ? '놓친 이름은 ' + fmt(truth - hits) + '곳이고 잘못 짚은 이름은 ' + fmt(found - hits) + '곳입니다.' : '일치한 수는 정답 수와 예측 수 가운데 작은 수 이하여야 합니다.',
    };
  },
};

export const xavierRange: Plan = {
  id: 'xavier-range',
  title: '초기 분포의 양쪽 끝 계산기',
  fields: [
    { name: 'inputs', label: '입력 수', min: 1, max: 65536, step: 1, initial: 64 },
    { name: 'outputs', label: '출력 수', min: 1, max: 65536, step: 1, initial: 32 },
  ],
  hint: '0을 중심으로 가중치를 고르게 뽑습니다. 6을 입력 수와 출력 수의 합으로 나눈 다음 제곱근을 구합니다.',
  choices: [
    { label: '입출력 맞교환', set: { inputs: 32, outputs: 64 } },
    { label: '출력 320개', set: { inputs: 64, outputs: 320 } },
    { label: '양쪽 128개', set: { inputs: 128, outputs: 128 } },
  ],
  labels: ['중심부터 한쪽 끝', '전체 길이'],
  note: '배율(gain)을 1로 두었습니다. 소수점 아래 여섯 자리까지 표시합니다. 실제로 뽑힌 값의 가장 작은 수와 큰 수는 이 경계 안에서 달라집니다.',
  calculate({ inputs, outputs }) {
    const show = (value: number) => String(Number(value.toFixed(6)));
    const first = Math.sqrt(6 / (inputs + outputs));
    const second = 2 * first;
    const left = show(first);
    const right = show(second);
    return {
      title: '−' + left + '에서 ' + left + '까지입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '반폭', value: left, amount: first },
        { label: '길이', value: right, amount: second, highlight: true },
      ],
      detail: '입력과 출력의 합은 ' + fmt(inputs + outputs) + '개입니다. 양쪽의 개수를 바꿔도 합이 같으면 구간 길이가 같습니다.',
    };
  },
};

export const blockHalo: Plan = {
  id: 'block-halo',
  title: '이웃 화소 수 계산기',
  fields: [
    { name: 'width', label: '사진 가로 칸', min: 1, max: 4096, step: 1, initial: 100 },
    { name: 'rows', label: '한 띠의 줄 수', min: 1, max: 2048, step: 1, initial: 20 },
    { name: 'strips', label: '띠 개수', min: 1, max: 256, step: 1, initial: 4 },
    { name: 'depth', label: '한쪽에서 빌릴 줄', min: 0, max: 2048, step: 1, initial: 2 },
  ],
  hint: '같은 높이의 가로 띠를 위에서 아래로 놓습니다. 경계마다 바로 위와 아래의 띠가 서로 같은 수의 줄을 빌립니다.',
  choices: [
    { label: '두 띠로 합침', set: { width: 100, rows: 40, strips: 2, depth: 2 } },
    { label: '여덟 띠로 나눔', set: { width: 100, rows: 10, strips: 8, depth: 2 } },
    { label: '사진 한 장 그대로', set: { width: 100, rows: 80, strips: 1, depth: 2 } },
  ],
  labels: ['원본 화소', '중복 포함'],
  note: '처음과 끝에는 화소를 덧붙이지 않습니다. 띠가 하나면 이웃이 없어 중복분은 0입니다. 두 번째 막대는 모든 띠에 넘긴 칸의 합입니다. 실제 통신량과 디스크에서 읽은 양은 따로 측정해야 합니다.',
  calculate({ width, rows, strips, depth }) {
    const valid = depth <= rows;
    const extra = valid ? width * (strips - 1) * 2 * depth : 0;
    const first = width * rows * strips;
    const second = valid ? first + extra : 0;
    const left = fmt(first) + '칸';
    const right = valid ? fmt(second) + '칸' : '입력 확인';
    return {
      title: valid ? '추가로 빌린 화소는 ' + fmt(extra) + '칸입니다' : '한 띠의 높이를 넘었습니다',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '원본', value: left, amount: first },
        { label: '전달', value: right, amount: second, highlight: true },
      ],
      detail: valid ? '사진 높이는 ' + fmt(rows * strips) + '줄이고 안쪽 경계는 ' + fmt(strips - 1) + '곳입니다.' : '이 예에서는 한쪽에서 빌리는 줄 수를 한 띠의 높이 이내로 정해 주세요.',
    };
  },
};

export const jobHistory: Plan = {
  id: 'history-limits',
  title: '평가 기록 보관 수 계산기',
  fields: [
    { name: 'success', label: '성공한 작업', min: 0, max: 10000, step: 1, initial: 7 },
    { name: 'failure', label: '실패한 작업', min: 0, max: 10000, step: 1, initial: 4 },
    { name: 'active', label: '실행 중', min: 0, max: 10000, step: 1, initial: 1 },
    { name: 'passed', label: '성공 보관 한도', min: 0, max: 10000, step: 1, initial: 3 },
    { name: 'failed', label: '실패 보관 한도', min: 0, max: 10000, step: 1, initial: 1 },
  ],
  hint: '같은 예약에서 만든 작업만 셉니다. 성공과 실패는 서로 다른 한도를 적용합니다. 실행 중인 작업은 모두 남습니다.',
  choices: [
    { label: '실패만 보관', set: { success: 7, failure: 4, active: 1, passed: 0, failed: 4 } },
    { label: '이력 지움', set: { success: 7, failure: 4, active: 1, passed: 0, failed: 0 } },
    { label: '전부 보관', set: { success: 7, failure: 4, active: 1, passed: 7, failed: 4 } },
  ],
  labels: ['남은 완료 이력', '실행 중 포함'],
  note: '정리가 끝났다고 가정합니다. 경과 시간에 따른 삭제와 새 실행은 없으며 작업이 만든 파일과 로그는 세지 않습니다.',
  calculate({ success, failure, active, passed, failed }) {
    const good = Math.min(success, passed);
    const bad = Math.min(failure, failed);
    const removed = success + failure - good - bad;
    const first = good + bad;
    const second = first + active;
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: '정리 대상은 ' + fmt(removed) + '개입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '이력', value: left, amount: first },
        { label: '전체', value: right, amount: second, highlight: true },
      ],
      detail: '남는 기록은 성공 ' + fmt(good) + '개와 실패 ' + fmt(bad) + '개입니다. 실행 중인 작업 ' + fmt(active) + '개는 두 번째 수에만 포함됩니다.',
    };
  },
};
