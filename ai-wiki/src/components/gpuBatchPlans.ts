import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format;
const frames = (n: number) => fmt(n) + '칸';
const tokens = (n: number) => fmt(n) + '토큰';
const tasks = (n: number) => fmt(n) + '개';
const seconds = (n: number) => fmt(n) + '초';

export const stftFrames: Plan = {
  id: 'stft-frames',
  title: '분석 프레임 수 계산기',
  fields: [
    { name: 'duration', label: '녹음 길이 (ms)', min: 100, max: 3600000, step: 1, initial: 10000 },
    { name: 'window', label: '창 길이 (표본)', min: 2, max: 1600, step: 2, initial: 400 },
    { name: 'hop', label: '이동 간격 (표본)', min: 1, max: 1600, step: 1, initial: 160 },
  ],
  hint: '16 kHz에서 1밀리초는 표본 16개입니다. 창 길이와 변환 길이를 같은 짝수로 두고 두 가지 정렬 방식을 비교합니다.',
  choices: [
    { label: '10,004 ms', set: { duration: 10004 } },
    { label: '10,005 ms', set: { duration: 10005 } },
    { label: '5 ms씩 이동', set: { hop: 80 } },
  ],
  labels: ['원본 안에서만', '중앙 정렬'],
  note: '중앙 정렬은 양쪽에 창 길이의 절반씩 덧댑니다. 주파수 칸은 실수 신호와 실수 창으로 한쪽 스펙트럼을 구할 때의 수입니다.',
  calculate({ duration, window, hop }) {
    const samples = duration * 16;
    const inside = Math.floor((samples - window) / hop) + 1;
    const centered = Math.floor(samples / hop) + 1;
    const next = hop - ((samples - window) % hop);
    return {
      title: centered === inside ? '두 방식의 칸 수가 같습니다' : '중앙 정렬에서 ' + frames(centered - inside) + ' 더 나옵니다',
      missed: false,
      values: [frames(inside), frames(centered)],
      bars: [
        { label: '원본 안', value: frames(inside), amount: inside },
        { label: '양쪽을 채운 뒤', value: frames(centered), amount: centered, highlight: true },
      ],
      detail: '표본 ' + fmt(samples) + '개에 양쪽으로 ' + fmt(window / 2) + '개씩 더한 결과를 비교했습니다. 원본 안에 창을 하나 더 놓으려면 표본 ' +
        fmt(next) + '개가 더 필요합니다. 한 프레임의 주파수 칸은 ' + fmt(window / 2 + 1) + '개입니다.',
    };
  },
};

export const pairTokens: Plan = {
  id: 'pair-tokens',
  title: '선호 쌍 입력량 계산기',
  fields: [
    { name: 'pairs', label: '질문과 두 답의 쌍 수', min: 1, max: 1024, step: 1, initial: 32 },
    { name: 'prompt', label: '공통 질문 (토큰)', min: 1, max: 131072, step: 1, initial: 512 },
    { name: 'chosen', label: '선호한 답 (토큰)', min: 1, max: 32768, step: 1, initial: 128 },
    { name: 'rejected', label: '다른 답 (토큰)', min: 1, max: 32768, step: 1, initial: 384 },
  ],
  hint: '서식과 종료 표시를 포함한 길이를 넣으세요. 각 쌍의 길이가 같고 질문을 두 답 앞에 한 번씩 붙인다고 가정합니다.',
  choices: [
    { label: '1쌍', set: { pairs: 1 } },
    { label: '짧은 질문', set: { prompt: 128 } },
    { label: '두 답 모두 128', set: { chosen: 128, rejected: 128 } },
  ],
  labels: ['학습 입력 합계', '질문 반복분'],
  note: '답변을 자르지 않고 독립적으로 한 번씩 읽습니다. 위 합계에는 빈칸과 기준 모델을 위한 추가 실행을 포함하지 않습니다.',
  calculate({ pairs, prompt, chosen, rejected }) {
    const repetition = pairs * prompt;
    const answers = pairs * (chosen + rejected);
    const single = repetition + answers;
    const total = single + repetition;
    const padding = pairs * Math.abs(chosen - rejected);
    return {
      title: fmt(pairs * 2) + '줄로 펼치면 입력이 ' + fmt(100 * repetition / single) + '% 늘어납니다',
      missed: false,
      values: [tokens(total), tokens(repetition)],
      bars: [
        { label: '질문 한 번씩', value: tokens(single), amount: single },
        { label: '질문 두 번씩', value: tokens(total), amount: total, highlight: true },
      ],
      detail: '두 답변의 합은 ' + tokens(answers) + '입니다. ' + (padding === 0
        ? '두 답변의 길이가 같아 별도로 채울 칸이 없습니다.'
        : '긴 쪽에 맞춰 채우면 빈칸 ' + fmt(padding) + '개가 더해져 배열 전체가 ' + frames(total + padding) + '이 됩니다.'),
    };
  },
};

export const attachLimit: Plan = {
  id: 'attach-limit',
  title: '볼륨 연결 한도 계산기',
  fields: [
    { name: 'nodes', label: '조건이 같은 노드 수', min: 1, max: 1024, step: 1, initial: 4 },
    { name: 'gpus', label: '노드당 빈 GPU (장)', min: 0, max: 128, step: 1, initial: 8 },
    { name: 'limit', label: '노드당 볼륨 한도', min: 0, max: 4096, step: 1, initial: 10 },
    { name: 'used', label: '노드당 사용 중인 볼륨', min: 0, max: 4096, step: 1, initial: 3 },
    { name: 'extra', label: '실험당 새 볼륨', min: 0, max: 64, step: 1, initial: 2 },
  ],
  hint: '한 실험은 GPU 한 장을 씁니다. 같은 노드에서 이미 쓰는 공용 볼륨은 한 번만 세고, 추가 연결이 필요 없으면 새 볼륨에 0을 넣으세요.',
  choices: [
    { label: '한 개씩 추가', set: { extra: 1 } },
    { label: '공용만 사용', set: { extra: 0 } },
    { label: '한도 도달', set: { used: 'limit', extra: 2 } },
  ],
  labels: ['노드당 실험', '전체 실험'],
  note: '한 드라이버의 한도를 적용합니다. 0은 실제 한도가 0일 때만 씁니다. 한도를 보고하지 않은 경우와 구별하세요. 위치와 접근 모드 등 다른 조건은 충족한다고 가정합니다.',
  calculate({ nodes, gpus, limit, used, extra }) {
    const slots = Math.max(0, limit - used);
    const perNode = extra === 0 ? gpus : Math.min(gpus, Math.floor(slots / extra));
    const total = nodes * perNode;
    const maximum = nodes * gpus;
    const missing = maximum - total;
    const note = used > limit
      ? '보고된 한도보다 ' + tasks(used - limit) + ' 더 사용 중이어서 추가 연결 여유를 0으로 뒀습니다. '
      : '노드마다 볼륨 ' + tasks(slots) + '를 더 연결할 수 있습니다. ';
    return {
      title: gpus === 0 ? '현재 빈 GPU가 없습니다' : missing === 0
        ? '빈 GPU를 모두 쓸 수 있습니다' : '연결 한도로 GPU ' + fmt(missing) + '장이 남습니다',
      missed: gpus === 0 || missing > 0,
      values: [tasks(perNode), tasks(total)],
      bars: [
        { label: '빈 GPU만 고려', value: tasks(maximum), amount: maximum },
        { label: '연결 한도 반영', value: tasks(total), amount: total, highlight: true },
      ],
      detail: note + (extra === 0 ? '새 연결이 필요 없어 빈 GPU 수만 봅니다.'
        : '노드마다 실험을 배치한 뒤 남는 연결 ' + tasks(slots - perNode * extra) + '는 다른 노드로 옮겨 쓸 수 없습니다.'),
    };
  },
};

export const retryClock: Plan = {
  id: 'retry-clock',
  title: '재시도 시간 계산기',
  fields: [
    { name: 'runtime', label: '한 시도에 걸리는 초', min: 1, max: 86400, step: 1, initial: 70 },
    { name: 'retries', label: '첫 시도 뒤 재시도 수', min: 0, max: 30, step: 1, initial: 3 },
    { name: 'deadline', label: '작업 전체 마감 (초)', min: 1, max: 604800, step: 1, initial: 300 },
  ],
  hint: '한 번에 파드 한 개를 실행하고 앞선 시도는 모두 실패한다고 둡니다. 시도 사이 대기는 10초부터 두 배씩 늘며 매번 최대 600초입니다.',
  choices: [
    { label: '349초', set: { deadline: 349 } },
    { label: '350초', set: { deadline: 350 } },
    { label: '재시도 7번', set: { retries: 7 } },
  ],
  labels: ['모두 마칠 시간', '마감 안에 완료 가능'],
  note: '새 파드를 순차 생성하는 모형입니다. 마감과 끝이 같으면 횟수에 넣었습니다. 배정과 종료 지연, 같은 파드의 컨테이너 재시작은 제외했습니다.',
  calculate({ runtime, retries, deadline }) {
    let total = runtime;
    let done = runtime <= deadline ? 1 : 0;
    let nextStart = 0;
    let delay = 10;
    for (let i = 0; i < retries; i++) {
      if (total <= deadline) nextStart = total + delay;
      total += delay + runtime;
      if (total <= deadline) done++;
      delay = Math.min(600, delay * 2);
    }
    const attempts = retries + 1;
    const wait = total - attempts * runtime;
    const remaining = deadline - nextStart;
    const summary = total <= deadline
      ? (total === deadline ? '제어기 지연을 감안한 여유가 없습니다.' : '마감까지 ' + seconds(deadline - total) + ' 남습니다.')
      : remaining <= 0 ? fmt(done + 1) + '번째를 시작할 시간이 남지 않습니다.'
        : fmt(done + 1) + '번째는 ' + seconds(nextStart) + '에 시작해 ' + seconds(remaining) + '만 쓸 수 있습니다.';
    return {
      title: total === deadline ? '마감 시각과 끝이 같습니다' : total > deadline
        ? '모두 마치려면 ' + seconds(total - deadline) + ' 더 필요합니다'
        : '모든 시도를 마감 전에 끝낼 수 있습니다',
      missed: total > deadline,
      values: [seconds(total), fmt(done) + '회'],
      bars: [
        { label: '전체 마감', value: seconds(deadline), amount: deadline },
        { label: '실행과 대기', value: seconds(total), amount: total, highlight: true },
      ],
      detail: '총 ' + fmt(attempts) + '회 실행을 계획하면 시도 사이 대기는 합계 ' + seconds(wait) + '입니다. ' + summary,
    };
  },
};
