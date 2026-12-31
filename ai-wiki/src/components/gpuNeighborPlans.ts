import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const distanceVote: Plan = {
  id: 'distance-vote',
  title: '거리와 이웃의 투표 비율 계산기',
  fields: [
    { name: 'gapA', label: '가의 거리', min: 1, max: 100, step: 1, initial: 1 },
    { name: 'gapB', label: '나의 공통 거리', min: 1, max: 100, step: 1, initial: 4 },
    { name: 'votesB', label: '나의 표 수', min: 1, max: 99, step: 1, initial: 2 },
  ],
  hint: '가는 한 표를 받습니다. 나에 투표한 이웃들은 모두 같은 거리에 있습니다. 가가 얻는 비율만 비교합니다.',
  choices: [
    { label: '가중치 동률', set: { gapA: 1, gapB: 2, votesB: 2 } },
    { label: '모두 같은 거리', set: { gapA: 2, gapB: 2, votesB: 2 } },
    { label: '나에 네 표', set: { gapA: 1, gapB: 3, votesB: 4 } },
  ],
  labels: ['단순 득표율', '거리 가중 득표율'],
  note: '각 표의 무게를 거리의 역수로 둡니다. 거리가 0인 경우는 제외합니다. 표의 무게가 같을 때 승자를 따로 정하지 않습니다.',
  calculate({ gapA, gapB, votesB }) {
    const other = votesB * gapA;
    const first = 100 / (1 + votesB);
    const second = 100 * gapB / (gapB + other);
    const left = fmt(first) + '%';
    const right = fmt(second) + '%';
    return {
      title: gapB === other ? '거리를 반영하면 동률입니다' : gapB > other ? '거리를 반영하면 가가 앞섭니다' : '거리를 반영하면 나가 앞섭니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '단순', value: left, amount: first },
        { label: '가중', value: right, amount: second, highlight: true },
      ],
      detail: '모든 표의 무게에 두 거리의 곱을 곱해 분수를 없애면 가의 몫은 ' + fmt(gapB) + ', 나의 몫은 ' + fmt(other) + '입니다. 두 몫의 합을 분모로 씁니다.',
    };
  },
};

export const fourPixels: Plan = {
  id: 'four-pixels',
  title: '네 화소의 밝기 보간 계산기',
  fields: [
    { name: 'across', label: '오른쪽으로 간 비율(%)', min: 0, max: 100, step: 1, initial: 25 },
    { name: 'down', label: '아래로 간 비율(%)', min: 0, max: 100, step: 1, initial: 50 },
  ],
  hint: '왼쪽 위에서 출발합니다. 윗줄의 밝기는 왼쪽부터 20과 100, 아랫줄은 60과 220입니다.',
  choices: [
    { label: '왼쪽 위', set: { across: 0, down: 0 } },
    { label: '한가운데', set: { across: 50, down: 50 } },
    { label: '아래쪽 끝', set: { across: 25, down: 100 } },
  ],
  labels: ['윗줄 밝기', '최종 밝기'],
  note: '이미 네 화소의 위치를 찾은 뒤입니다. 가로로 한 칸, 세로로 한 칸을 각각 100%로 둡니다. 밝기는 정수로 바꾸기 전의 값입니다.',
  calculate({ across, down }) {
    const top = 20 * (100 - across) + 100 * across;
    const bottom = 60 * (100 - across) + 220 * across;
    const first = top / 100;
    const second = (top * (100 - down) + bottom * down) / 10000;
    const left = fmt(first);
    const right = fmt(second);
    return {
      title: '아랫줄의 같은 가로 위치에서는 밝기가 ' + fmt(bottom / 100) + '입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '윗줄', value: left, amount: first },
        { label: '결과', value: right, amount: second, highlight: true },
      ],
      detail: '윗줄 값에 ' + fmt(100 - down) + '%, 아랫줄 값에 ' + fmt(down) + '%의 비중을 줍니다. 두 줄에서 구한 밝기 사이의 값이 나옵니다.',
    };
  },
};

export const rowGroup: Plan = {
  id: 'row-group',
  title: '행 묶음과 열 조각 수 계산기',
  fields: [
    { name: 'rows', label: '전체 행 수', min: 1, max: 10000000, step: 1, initial: 10000 },
    { name: 'limit', label: '한 묶음의 행 한도', min: 1, max: 10000000, step: 1, initial: 3000 },
    { name: 'columns', label: '열 수', min: 1, max: 1024, step: 1, initial: 6 },
  ],
  hint: '한 파일에 위에서부터 행을 채웁니다. 목록처럼 중첩된 열은 없으며 묶음마다 모든 열을 저장합니다.',
  choices: [
    { label: '나누어떨어짐', set: { rows: 10000, limit: 2500, columns: 6 } },
    { label: '한 묶음', set: { rows: 500, limit: 3000, columns: 6 } },
    { label: '열 두 배', set: { rows: 10000, limit: 3000, columns: 12 } },
  ],
  labels: ['행 묶음 수', '열 조각 수'],
  note: '앞 묶음부터 가득 채워 마지막 묶음만 더 짧을 수 있습니다. 한 열 조각 안에 들어가는 페이지 수와 파일의 바이트 수는 계산하지 않습니다.',
  calculate({ rows, limit, columns }) {
    const first = Math.ceil(rows / limit);
    const last = rows - (first - 1) * limit;
    const second = first * columns;
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: '마지막 묶음에는 ' + fmt(last) + '행이 들어갑니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '행 묶음', value: left, amount: first },
        { label: '열 조각', value: right, amount: second, highlight: true },
      ],
      detail: '행 묶음 ' + left + '에 각각 열 조각이 ' + fmt(columns) + '개씩 생깁니다. 남은 행이 없으면 빈 묶음을 덧붙이지 않습니다.',
    };
  },
};

export const syscallSize: Plan = {
  id: 'syscall-size',
  title: '읽기 호출당 바이트 계산기',
  fields: [
    { name: 'amount', label: '받은 양(바이트)', min: 0, max: 100000000, step: 1, initial: 1048576 },
    { name: 'calls', label: '읽기 호출 수', min: 0, max: 100000, step: 1, initial: 64 },
  ],
  hint: '한 프로세스에서 같은 구간의 rchar 증가량과 syscr 증가량을 읽습니다. 두 숫자는 같은 평균을 서로 다른 단위로 나타냅니다.',
  choices: [
    { label: '호출 두 배', set: { amount: 1048576, calls: 128 } },
    { label: '한 번에 2 KiB', set: { amount: 2048, calls: 1 } },
    { label: '호출 없음', set: { amount: 0, calls: 0 } },
  ],
  labels: ['호출당 바이트', '호출당 KiB'],
  note: '막대는 호출당 평균과 비교용 4 KiB를 바이트로 보여 줍니다. 이 기준은 장치의 실제 블록 크기나 권장 요청 크기를 뜻하지 않습니다.',
  calculate({ amount, calls }) {
    const first = calls ? amount / calls : 0;
    const second = first / 1024;
    const show = (value: number, unit: string) => {
      if (!calls) return '계산 불가';
      if (value && fmt(value) === '0') return '0.01' + unit + ' 미만';
      return fmt(value) + unit;
    };
    const left = show(first, ' B');
    const right = show(second, ' KiB');
    return {
      title: !calls ? '호출이 없어 평균을 구할 수 없습니다' : '읽기 호출 ' + fmt(calls) + '회의 평균입니다',
      missed: !calls,
      values: [left, right],
      bars: [
        { label: '평균', value: left, amount: first },
        { label: '비교 기준', value: '4,096 B', amount: 4096, highlight: true },
      ],
      detail: !calls ? '호출 수가 양수인 구간으로 바꿔 보세요. 받은 바이트가 있다면 두 기록의 범위도 확인하세요.' : '돌려받은 바이트를 호출 수로 나눕니다. 그 값을 다시 1,024로 나누면 KiB입니다. 이 기록에 여러 파일의 읽기가 섞일 수 있습니다.',
    };
  },
};
