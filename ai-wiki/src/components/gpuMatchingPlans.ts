import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const assignTotal: Plan = {
  id: 'assign-total',
  title: '두 가지 배정의 GPU 사용 시간 계산기',
  fields: [
    { name: 'a', label: '가와 GPU 1(분)', min: 1, max: 10000, step: 1, initial: 3 },
    { name: 'b', label: '가와 GPU 2(분)', min: 1, max: 10000, step: 1, initial: 4 },
    { name: 'c', label: '나와 GPU 1(분)', min: 1, max: 10000, step: 1, initial: 5 },
    { name: 'd', label: '나와 GPU 2(분)', min: 1, max: 10000, step: 1, initial: 12 },
  ],
  hint: '작업 가와 나를 한 장씩 맡깁니다. 첫 배정은 가를 GPU 1에, 나를 GPU 2에 놓습니다. 바꾼 배정은 그 반대입니다.',
  choices: [
    { label: '합계 같음', set: { a: 3, b: 4, c: 5, d: 6 } },
    { label: '첫 배정 우세', set: { a: 3, b: 4, c: 5, d: 2 } },
    { label: '완료 시각 비교', set: { a: 1, b: 6, c: 6, d: 10 } },
  ],
  labels: ['첫 배정 합계', '바꾼 배정 합계'],
  note: 'GPU 한 장을 1분 사용하면 1 GPU분입니다. 두 장이 따로 실행되므로 합계와 전체 작업이 끝나는 시각을 나눠 읽습니다.',
  calculate({ a, b, c, d }) {
    const first = a + d;
    const second = b + c;
    const x = Math.max(a, d);
    const y = Math.max(b, c);
    const left = fmt(first) + ' GPU분';
    const right = fmt(second) + ' GPU분';
    return {
      title: first === second ? '두 합계가 같습니다' : (first < second ? '첫 배정' : '바꾼 배정') + '에서 ' + fmt(Math.abs(first - second)) + ' GPU분을 줄입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '첫 배정', value: left, amount: first },
        { label: '교환', value: right, amount: second, highlight: true },
      ],
      detail: '동시에 시작하면 두 결과가 모두 나오기까지 첫 배정은 ' + fmt(x) + '분, 바꾼 배정은 ' + fmt(y) + '분이 걸립니다.',
    };
  },
};

export const repeatPrune: Plan = {
  id: 'repeat-prune',
  title: '두 차례 가린 뒤 남는 가중치 계산기',
  fields: [
    { name: 'size', label: '처음 칸 수', min: 1, max: 1000000, step: 1, initial: 100 },
    { name: 'one', label: '처음 가릴 비율(%)', min: 0, max: 100, step: 25, initial: 50 },
    { name: 'two', label: '다시 가릴 비율(%)', min: 0, max: 100, step: 25, initial: 50 },
  ],
  hint: '가리지 않은 가중치에서만 다음 대상을 고릅니다. 비율은 25% 단위입니다.',
  choices: [
    { label: '열 칸', set: { size: 10, one: 50, two: 50 } },
    { label: '한 번만', set: { size: 100, one: 50, two: 0 } },
    { label: '남은 값 전부', set: { size: 100, one: 25, two: 100 } },
  ],
  labels: ['처음 가린 뒤', '다시 가린 뒤'],
  note: '맨 처음에 영인 값이 없다고 가정했습니다. 가릴 수를 가장 가까운 정수로 반올림하고, 정확히 중간이면 짝수로 맞춥니다.',
  calculate({ size, one, two }) {
    const remain = (count: number, rate: number) => {
      const product = count * rate;
      const down = Math.floor(product / 100);
      const half = product % 100 === 50;
      const up = product % 100 > 50 || (half && down % 2 === 1);
      return count - down - (up ? 1 : 0);
    };
    const first = remain(size, one);
    const second = remain(first, two);
    const left = fmt(first) + '칸';
    const right = fmt(second) + '칸';
    return {
      title: first === 0 ? '첫 단계에서 모두 가렸습니다' : second === 0 ? '둘째 단계에서 모두 가렸습니다' : '두 번 고른 뒤 남는 값은 ' + right + '입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '한 번', value: left, amount: first },
        { label: '두 번', value: right, amount: second, highlight: true },
      ],
      detail: '처음에는 ' + fmt(size - first) + '칸을 가렸습니다. 다음에는 ' + left + ' 중 ' + fmt(first - second) + '칸을 더 가렸습니다.',
    };
  },
};

export const messagePrefix: Plan = {
  id: 'message-prefix',
  title: '메시지와 길이 표시의 크기 계산기',
  fields: [
    { name: 'bytes', label: '본문 한 개의 바이트 수', min: 0, max: 1048576, step: 1, initial: 64 },
    { name: 'messages', label: '메시지 수', min: 1, max: 1000000, step: 1, initial: 100 },
  ],
  hint: '같은 길이의 본문 여러 개를 gRPC로 보냅니다. 본문은 직렬화를 마쳤고 압축을 사용하지 않습니다.',
  choices: [
    { label: '두 배로 묶기', set: { bytes: 128, messages: 50 } },
    { label: '한 건', set: { bytes: 64, messages: 1 } },
    { label: '빈 본문', set: { bytes: 0, messages: 100 } },
  ],
  labels: ['표시 부분의 합', '본문과 표시의 합'],
  note: 'gRPC가 붙이는 압축 표시 1바이트와 길이 4바이트를 포함합니다. HTTP/2 프레임 머리말과 메타데이터 등은 포함하지 않습니다.',
  calculate({ bytes, messages }) {
    const first = 5 * messages;
    const second = (bytes + 5) * messages;
    const left = fmt(first) + ' B';
    const right = fmt(second) + ' B';
    return {
      title: bytes ? '본문은 모두 ' + fmt(bytes * messages) + ' B입니다' : '본문이 비어도 표시 부분은 남습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '앞부분', value: left, amount: first },
        { label: '전체', value: right, amount: second, highlight: true },
      ],
      detail: '메시지 ' + fmt(messages) + '개에 붙는 ' + left + ' 중 압축 표시는 ' + fmt(messages) + ' B이고 길이는 ' + fmt(4 * messages) + ' B입니다.',
    };
  },
};

export const taskSlice: Plan = {
  id: 'task-slice',
  title: '한 차례의 평균 실행 시간 계산기',
  fields: [
    { name: 'nanos', label: '실행 증가분(ns)', min: 0, max: 1200000000, step: 1, initial: 12000000 },
    { name: 'runs', label: '실행 횟수 증가분', min: 0, max: 1000000, step: 1, initial: 8 },
  ],
  hint: '같은 스레드에서 두 시점 사이에 늘어난 수치를 넣습니다. ns는 나노초이고 µs는 마이크로초입니다.',
  choices: [
    { label: '두 배 횟수', set: { nanos: 12000000, runs: 16 } },
    { label: '실행 한 번', set: { nanos: 12000000, runs: 1 } },
    { label: '새 횟수 없음', set: { nanos: 0, runs: 0 } },
  ],
  labels: ['전체 실행 시간', '한 차례당 평균'],
  note: '시간 필드와 횟수 필드의 갱신 시점에 따라 관찰 구간의 양 끝에 걸친 실행이 일부만 포함될 수 있습니다.',
  calculate({ nanos, runs }) {
    const first = nanos / 1000;
    const second = runs ? nanos / (1000 * runs) : 0;
    const show = (v: number) => v > 0 && fmt(v) === '0' ? '0.01 µs 미만' : fmt(v) + ' µs';
    const left = show(first);
    const right = runs ? show(second) : '평균 없음';
    return {
      title: runs ? '증가한 횟수는 ' + fmt(runs) + '회입니다' : '횟수가 늘지 않아 평균을 구할 수 없습니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '전체', value: left, amount: first },
        { label: '평균', value: right, amount: second, highlight: true },
      ],
      detail: runs ? '전체 실행 시간을 마이크로초로 바꾼 뒤 ' + fmt(runs) + '회로 나눈 값은 ' + right + '입니다.' : '실행 시간의 변화와 별개로 나눌 횟수가 없습니다. 관찰 구간과 기록 조건을 확인하세요.',
    };
  },
};
