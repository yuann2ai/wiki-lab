import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const smoothIdf: Plan = {
  id: 'smooth-idf',
  title: '문서 수와 단어 가중치 계산기',
  fields: [
    { name: 'seen', label: '나온 문서 수', min: 1, max: 10000, step: 1, initial: 1 },
    { name: 'absent', label: '안 나온 문서 수', min: 0, max: 10000, step: 1, initial: 3 },
  ],
  hint: '한 단어를 정해 문서를 두 무리로 나눕니다. 한 문서에서 여러 번 나와도 한 번만 셉니다.',
  choices: [
    { label: '모든 문서', set: { seen: 4, absent: 0 } },
    { label: '열 건 중 한 건', set: { seen: 1, absent: 9 } },
    { label: '절반에 등장', set: { seen: 2, absent: 2 } },
  ],
  labels: ['전체 문서 수', '단어 가중치'],
  note: '막대는 두 무리의 문서 수를 보여 줍니다. 단어 횟수를 곱하거나 문서별로 정규화하기 전의 가중치입니다.',
  calculate({ seen, absent }) {
    const first = seen + absent;
    const second = 1 + Math.log((first + 1) / (seen + 1));
    const left = fmt(first) + '개';
    const right = absent && fmt(second) === '1' ? '1 초과' : fmt(second);
    return {
      title: absent ? '단어가 드물수록 가중치가 커집니다' : '모든 문서에 나오면 가중치는 1입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '등장', value: fmt(seen) + '개', amount: seen },
        { label: '미등장', value: fmt(absent) + '개', amount: absent, highlight: true },
      ],
      detail: '전체와 등장 문서 수에 각각 1을 더합니다. ' + '계산식은 1 + ln(' + fmt(first + 1) + ' ÷ ' + fmt(seen + 1) + ')입니다.',
    };
  },
};

export const reduceAxis: Plan = {
  id: 'reduce-axis',
  title: '시간축 합산 전후 원소 수 계산기',
  fields: [
    { name: 'clips', label: '녹음 수', min: 1, max: 1024, step: 1, initial: 3 },
    { name: 'steps', label: '시간 칸 수', min: 1, max: 65536, step: 1, initial: 5 },
    { name: 'width', label: '특징 수', min: 1, max: 4096, step: 1, initial: 4 },
  ],
  hint: '녹음마다 길이가 같고 모든 시간 칸에 특징값이 들어 있습니다. 가운데 시간축만 더합니다.',
  choices: [
    { label: '길이 두 배', set: { clips: 3, steps: 10, width: 4 } },
    { label: '특징 두 배', set: { clips: 3, steps: 5, width: 8 } },
    { label: '한 칸씩', set: { clips: 3, steps: 1, width: 4 } },
  ],
  labels: ['합산 전', '합산 뒤'],
  note: '시간축 자체를 없애거나 그 자리에 길이가 1인 축을 남겨도 원소 수는 같습니다. 한 원소의 바이트 수는 자료형을 따릅니다.',
  calculate({ clips, steps, width }) {
    const first = clips * steps * width;
    const second = clips * width;
    const left = fmt(first) + '개';
    const right = fmt(second) + '개';
    return {
      title: '남는 모양은 ' + fmt(clips) + ' × ' + fmt(width) + '입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '입력', value: left, amount: first },
        { label: '출력', value: right, amount: second, highlight: true },
      ],
      detail: '입력은 ' + fmt(clips) + ' × ' + fmt(steps) + ' × ' + fmt(width) + '입니다. 같은 녹음의 같은 특징끼리 시간 순서로 묶어 합계 하나를 만듭니다.',
    };
  },
};

export const stringOffsets: Plan = {
  id: 'string-offsets',
  title: '문자열 열의 버퍼 크기 계산기',
  fields: [
    { name: 'rows', label: '행 수', min: 1, max: 1000000, step: 1, initial: 4 },
    { name: 'bytes', label: '문자 데이터 전체(바이트)', min: 0, max: 100000000, step: 1, initial: 9 },
  ],
  hint: '슬라이스하기 전의 일반 UTF-8 문자열 열입니다. 경계 하나는 4바이트이고 빈 문자열도 한 행으로 셉니다.',
  choices: [
    { label: '빈 행 추가', set: { rows: 5, bytes: 9 } },
    { label: '모두 빈 문자열', set: { rows: 4, bytes: 0 } },
    { label: '한글 네 글자', set: { rows: 4, bytes: 12 } },
  ],
  labels: ['경계 버퍼', '문자 포함 합계'],
  note: '문자 데이터에는 UTF-8로 바꾼 실제 바이트 수를 넣으세요. 유효 비트맵과 할당 시 붙는 여유 공간은 제외합니다.',
  calculate({ rows, bytes }) {
    const first = (rows + 1) * 4;
    const second = first + bytes;
    const left = fmt(first) + ' B';
    const right = fmt(second) + ' B';
    return {
      title: '경계는 모두 ' + fmt(rows + 1) + '개입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '경계', value: left, amount: first },
        { label: '합계', value: right, amount: second, highlight: true },
      ],
      detail: '첫 행의 시작부터 마지막 행의 끝까지 저장합니다. 경계에 ' + left + ', 문자 데이터에 ' + fmt(bytes) + ' B가 필요합니다.',
    };
  },
};

export const freeAvailable: Plan = {
  id: 'free-available',
  title: '일반 사용자가 쓸 수 있는 공간 계산기',
  fields: [
    { name: 'free', label: '남은 블록 수', min: 0, max: 10000000, step: 1, initial: 1536 },
    { name: 'available', label: '일반 사용자용 블록 수', min: 0, max: 10000000, step: 1, initial: 1024 },
  ],
  hint: '한 파일 시스템에서 같은 시점에 읽은 f_bfree와 f_bavail을 사용합니다. 한 블록의 크기는 4 KiB로 둡니다.',
  choices: [
    { label: '둘이 같음', set: { free: 1536, available: 1536 } },
    { label: '절반만 가능', set: { free: 1536, available: 768 } },
    { label: '사용 가능량 없음', set: { free: 32, available: 0 } },
  ],
  labels: ['일반 사용자 몫', '두 값의 차이'],
  note: '음수가 아닌 블록 수를 가정합니다. 개인별 할당량과 다른 작업의 쓰기까지 반영한 저장 보장량은 아닙니다.',
  calculate({ free, available }) {
    const invalid = available > free;
    const first = invalid ? 0 : available * 4;
    const second = invalid ? 0 : (free - available) * 4;
    const left = invalid ? '입력 확인' : fmt(first) + ' KiB';
    const right = invalid ? '입력 확인' : fmt(second) + ' KiB';
    return {
      title: invalid ? '두 블록 수를 확인해 주세요' : '남은 공간은 총 ' + fmt(free * 4) + ' KiB입니다',
      missed: invalid,
      values: [left, right],
      bars: [
        { label: '사용 가능', value: left, amount: first },
        { label: '차이', value: right, amount: second, highlight: true },
      ],
      detail: invalid ? '이 예에서는 일반 사용자용 블록 수가 남은 전체 블록 수를 넘을 수 없습니다. 장치와 관측 시각을 확인하세요.' : '두 값의 차이는 ' + fmt(free - available) + '블록입니다. 블록 수에 4를 곱하면 KiB 단위가 됩니다.',
    };
  },
};
