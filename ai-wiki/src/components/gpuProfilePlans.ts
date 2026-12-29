import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const precise = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 3 }).format;
const kib = (n: number) => precise(n) + ' KiB';
const tokens = (n: number) => fmt(n) + '토큰';
const stepCount = (n: number) => fmt(n) + '단계';
const percent = (n: number | null) => n === null ? '계산 불가' : fmt(n) + '%';

export const poolVectors: Plan = {
  id: 'pool-vectors',
  title: '추천 벡터 전송량 계산기',
  fields: [
    { name: 'users', label: '사용자 수', min: 1, max: 16384, step: 1, initial: 128 },
    { name: 'history', label: '한 사람의 상품 수', min: 1, max: 1024, step: 1, initial: 20 },
    { name: 'width', label: '벡터 원소 수', min: 64, max: 1024, step: 64, initial: 64 },
  ],
  hint: '한 표에서 같은 길이의 이력만 읽습니다. 각 상품의 벡터와 사용자별로 합한 벡터 모두 원소 하나를 2바이트로 저장합니다.',
  choices: [
    { label: '한 개씩만', set: { history: 1 } },
    { label: '두 배 길이', set: { history: 40 } },
    { label: '폭 128', set: { width: 128 } },
  ],
  labels: ['상품별 전송', '사용자별 전송'],
  note: '같은 통신 경계에서 두 가지 배치를 비교합니다. 상품 번호, 헤더, 중간 합산 공간, 다른 장치에 흩어진 결과를 더하는 비용은 제외합니다.',
  calculate({ users, history, width }) {
    const one = width * 2 / 1024;
    const after = users * one;
    const before = history * after;
    return {
      title: history === 1 ? '두 방식에서 보내는 양이 같습니다' : '먼저 합치면 ' + kib(before - after) + ' 줄어듭니다',
      missed: false,
      values: [kib(before), kib(after)],
      bars: [
        { label: '그대로 보내기', value: kib(before), amount: before },
        { label: '합쳐서 보내기', value: kib(after), amount: after, highlight: true },
      ],
      detail: '벡터 하나는 ' + kib(one) + '입니다. 상품 벡터를 모두 보내면 ' + fmt(users * history) +
        '개, 사람마다 하나로 합쳐서 보내면 ' + fmt(users) + '개가 이동합니다.',
    };
  },
};

export const pairBudget: Plan = {
  id: 'pair-budget',
  title: '질문과 본문 길이 계산기',
  fields: [
    { name: 'limit', label: '최대 토큰 수', min: 1, max: 262144, step: 1, initial: 512 },
    { name: 'question', label: '질문 토큰 수', min: 1, max: 262144, step: 1, initial: 64 },
    { name: 'passage', label: '본문 토큰 수', min: 0, max: 262144, step: 1, initial: 700 },
    { name: 'special', label: '특수 토큰 수', min: 0, max: 128, step: 1, initial: 3 },
  ],
  hint: '질문과 본문은 이미 토큰으로 나눴습니다. 질문과 필수 기호를 모두 유지하고, 길이를 넘긴 만큼 본문 뒤에서 덜어 냅니다.',
  choices: [
    { label: '짧은 본문', set: { passage: 128 } },
    { label: '질문 509토큰', set: { question: 509 } },
    { label: '질문 510토큰', set: { question: 510 } },
  ],
  labels: ['본문에 유지', '본문에서 제외'],
  note: '빈 본문도 허용하는 길이 계산입니다. 모델이 요구하는 최소 본문 길이나 추가 기호, 별도 입력 제약은 사용한 토크나이저에서 확인합니다.',
  calculate({ limit, question, passage, special }) {
    const available = limit - question - special;
    const keep = Math.max(0, Math.min(passage, available));
    const removed = passage - keep;
    return {
      title: available < 0 ? '본문을 모두 빼도 ' + tokens(-available) + ' 초과합니다' :
        removed ? '본문 뒤에서 ' + tokens(removed) + ' 덜어 냅니다' : '본문을 모두 넣을 수 있습니다',
      missed: available < 0,
      values: [tokens(keep), tokens(removed)],
      bars: [
        { label: '남는 본문', value: tokens(keep), amount: keep, highlight: true },
        { label: '덜어 낸 본문', value: tokens(removed), amount: removed },
      ],
      detail: available < 0 ? '질문과 특수 토큰만으로 ' + tokens(question + special) +
        '입니다. 질문을 다시 구성하거나 허용 길이를 확인해야 합니다.' :
        '질문과 특수 토큰에 ' + tokens(question + special) + '을 배정하면 본문에 최대 ' + tokens(available) +
        '을 쓸 수 있습니다. 이대로 넣은 전체 길이는 ' + tokens(question + special + keep) + '입니다.',
    };
  },
};

export const captureCycle: Plan = {
  id: 'capture-cycle',
  title: '프로파일러 기록 단계 계산기',
  fields: [
    { name: 'steps', label: '전체 반복 수', min: 1, max: 1000000, step: 1, initial: 20 },
    { name: 'skip', label: '처음 건너뛰기', min: 0, max: 10000, step: 1, initial: 2 },
    { name: 'wait', label: '주기마다 대기', min: 0, max: 10000, step: 1, initial: 2 },
    { name: 'warm', label: '준비 단계 수', min: 0, max: 10000, step: 1, initial: 1 },
    { name: 'active', label: '기록 단계 수', min: 1, max: 10000, step: 1, initial: 3 },
    { name: 'repeat', label: '주기 수 (0은 무제한)', min: 0, max: 10000, step: 1, initial: 2 },
  ],
  hint: '각 반복 끝에 프로파일러 단계를 한 번 넘깁니다. 첫 대기를 포함하며 처음 건너뛰는 구간은 딱 한 번 둡니다.',
  choices: [
    { label: '열두 번 반복', set: { steps: 12 } },
    { label: '주기 제한 없음', set: { repeat: 0 } },
    { label: '첫 주기만', set: { repeat: 1 } },
  ],
  labels: ['기록 구간', '나머지 구간'],
  note: '기록 대상으로 지정된 단계만 셉니다. 기록 중에 실행이 끝날 때 파일로 내보낸 범위는 저장 시점과 수집 설정에서 따로 확인합니다.',
  calculate({ steps, skip, wait, warm, active, repeat }) {
    const cycle = wait + warm + active;
    const remaining = Math.max(0, steps - skip);
    const budget = repeat ? Math.min(remaining, cycle * repeat) : remaining;
    const cycles = Math.floor(budget / cycle);
    const partial = Math.max(0, budget % cycle - wait - warm);
    const recorded = cycles * active + partial;
    return {
      title: recorded ? '전체 반복 중 ' + fmt(recorded) + '단계를 기록합니다' : '첫 기록 구간에 닿지 못합니다',
      missed: !recorded,
      values: [stepCount(recorded), stepCount(steps - recorded)],
      bars: [
        { label: '기록 대상', value: stepCount(recorded), amount: recorded, highlight: true },
        { label: '기록 밖', value: stepCount(steps - recorded), amount: steps - recorded },
      ],
      detail: '한 주기는 ' + stepCount(cycle) + '입니다. 완료된 주기 ' + fmt(cycles) + '개에서 ' +
        stepCount(cycles * active) + '가 기록됩니다.' +
        (partial ? ' 끝나지 않은 주기에서 ' + stepCount(partial) + '를 더 기록합니다.' : ''),
    };
  },
};

export const diagCoverage: Plan = {
  id: 'diag-coverage',
  title: '진단 결과 집계 계산기',
  fields: [
    { name: 'pass', label: '통과한 검사 수', min: 0, max: 1000000, step: 1, initial: 35 },
    { name: 'fail', label: '실패한 검사 수', min: 0, max: 1000000, step: 1, initial: 0 },
    { name: 'pending', label: '미확정 검사 수', min: 0, max: 1000000, step: 1, initial: 5 },
  ],
  hint: '처음 정한 대상만 셉니다. 통과와 실패만 결과가 확정된 검사이고, 건너뛰었거나 아직 판단할 수 없는 대상은 미확정으로 둡니다.',
  choices: [
    { label: '한 건 실패 확인', set: { pass: 35, fail: 1, pending: 4 } },
    { label: '모두 통과', set: { pass: 40, fail: 0, pending: 0 } },
    { label: '검사 시작 전', set: { pass: 0, fail: 0, pending: 40 } },
  ],
  labels: ['확정분 통과율', '검사 범위'],
  note: '비율은 소수 둘째 자리까지 반올림합니다. 100%로 보여도 실패와 미확정 건수를 함께 확인하세요. 개별 검사를 같은 비중으로 센 예시이며 장비 투입 여부를 판단하는 기준으로 쓰지 않습니다.',
  calculate({ pass, fail, pending }) {
    const complete = pass + fail;
    const total = complete + pending;
    const rate = complete ? pass * 100 / complete : null;
    const coverage = total ? complete * 100 / total : null;
    return {
      title: !total ? '점검 대상이 없습니다' : fail ? '실패한 검사 ' + fmt(fail) + '건' +
        (pending ? ', 미확정 ' + fmt(pending) + '건이 있습니다' : '을 확인했습니다') :
        pending ? '결과가 확정되지 않은 검사는 ' + fmt(pending) + '건입니다' : '점검 대상 ' + fmt(total) + '건이 모두 통과했습니다',
      missed: !total || pending > 0 || fail > 0,
      values: [percent(rate), percent(coverage)],
      bars: [
        { label: '통과 비율', value: percent(rate), amount: rate ?? 0 },
        { label: '결과가 있는 비율', value: percent(coverage), amount: coverage ?? 0, highlight: true },
      ],
      detail: '전체 ' + fmt(total) + '건 중 ' + fmt(complete) + '건의 결과가 확정됐습니다. ' +
        (complete ? '그중 ' + fmt(pass) + '건은 통과했고 ' + fmt(fail) + '건은 실패했습니다.' : '확정된 결과가 있어야 통과율을 구합니다.'),
    };
  },
};
