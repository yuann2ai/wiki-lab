import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const evidenceState: Plan = {
  id: 'evidence-state',
  title: '긴 응답과 혼잡 확률 계산기',
  fields: [
    { name: 'prior', label: '혼잡할 확률 %', min: 0, max: 100, step: 1, initial: 20 },
    { name: 'busy', label: '혼잡할 때 긴 응답 %', min: 0, max: 100, step: 1, initial: 60 },
    { name: 'clear', label: '한산할 때 긴 응답 %', min: 0, max: 100, step: 1, initial: 10 },
  ],
  hint: '혼잡과 한산 두 상태만 있습니다. 긴 응답이 얼마나 자주 관측될지, 그런 응답 중 혼잡할 확률은 얼마일지 계산합니다.',
  choices: [
    { label: '한산해도 느림', set: { prior: 20, busy: 60, clear: 30 } },
    { label: '차이 없음', set: { prior: 20, busy: 60, clear: 60 } },
    { label: '긴 응답 없음', set: { prior: 20, busy: 0, clear: 0 } },
  ],
  labels: ['긴 응답 확률', '긴 응답 중 혼잡 확률'],
  note: '첫 비율의 기준은 전체이고 둘째 비율의 기준은 긴 응답뿐입니다. 관측이 불가능한 경우에는 두 번째 비율을 정의할 수 없습니다.',
  calculate({ prior, busy, clear }) {
    const both = prior * busy;
    const other = (100 - prior) * clear;
    const total = both + other;
    const first = total / 100;
    const second = total ? 100 * both / total : 0;
    const left = fmt(first) + '%';
    const right = total ? fraction(both, total) : '정의 불가';
    return {
      title: !total ? '긴 응답을 관측할 수 없습니다' : both === other ? '긴 응답에서 두 상태가 반반입니다' : both > other ? '긴 응답에서 혼잡 쪽이 더 큽니다' : '긴 응답에서 한산 쪽이 더 큽니다',
      missed: !total,
      values: [left, right],
      bars: [
        { label: '긴 응답', value: left, amount: first },
        { label: '관측 뒤', value: right, amount: second, highlight: true },
      ],
      detail: '전체 10,000건에 이 비율을 적용하면 긴 응답은 혼잡할 때 ' + fmt(both) + '건, 한산할 때 ' + fmt(other) + '건으로 계산됩니다.',
    };
  },
};

export const alphaMix: Plan = {
  id: 'alpha-mix',
  title: '두 배경 위의 색 성분 계산기',
  fields: [
    { name: 'value', label: '앞 그림의 색 값', min: 0, max: 255, step: 1, initial: 200 },
    { name: 'alpha', label: '알파 값', min: 0, max: 255, step: 1, initial: 51 },
  ],
  hint: '알파는 0이면 완전히 투명하고 255면 완전히 불투명합니다. 알파를 아직 곱하지 않은 8비트 색 성분 한 개를 씁니다.',
  choices: [
    { label: '완전 투명', set: { value: 200, alpha: 0 } },
    { label: '완전 불투명', set: { value: 200, alpha: 255 } },
    { label: '중간 알파', set: { value: 200, alpha: 128 } },
  ],
  labels: ['검은 배경의 값', '흰 배경의 값'],
  note: '두 배경 모두 불투명합니다. 코드값을 섞은 뒤 가장 가까운 정수로 반올림합니다. 빛의 세기로 바꿔 합성하면 결과가 달라질 수 있습니다.',
  calculate({ value, alpha }) {
    const first = Math.round(value * alpha / 255);
    const second = first + 255 - alpha;
    const left = fmt(first);
    const right = fmt(second);
    return {
      title: '두 배경에서 나온 값의 차이는 ' + fmt(second - first) + '입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '검정', value: left, amount: first },
        { label: '흰색', value: right, amount: second, highlight: true },
      ],
      detail: '앞 그림의 비중은 ' + fmt(100 * alpha / 255) + '%입니다. 검은 배경의 성분은 0이고 흰 배경은 255여서 두 번째 값에는 배경의 몫 ' + fmt(255 - alpha) + '도 들어갑니다.',
    };
  },
};

export const replicaAxis: Plan = {
  id: 'replica-axis',
  title: '배열 분할과 복제 크기 계산기',
  fields: [
    { name: 'size', label: '전체 배열 MiB', min: 1, max: 1048576, step: 1, initial: 64 },
    { name: 'parts', label: '행 분할 수', min: 1, max: 64, step: 1, initial: 4 },
    { name: 'copies', label: '복제 수', min: 1, max: 64, step: 1, initial: 2 },
  ],
  hint: '행을 같은 크기로 나눌 수 있고 각 조각의 사본은 서로 다른 장치에 한 개씩 둡니다. 복제 수는 처음 사본을 포함합니다.',
  choices: [
    { label: '복제 없음', set: { size: 64, parts: 4, copies: 1 } },
    { label: '여덟 조각', set: { size: 64, parts: 8, copies: 1 } },
    { label: '네 벌', set: { size: 64, parts: 2, copies: 4 } },
  ],
  labels: ['장치 하나의 크기', '모든 장치 합계'],
  note: '조각에 든 값만 셉니다. 임시 공간과 메모리 정렬, 통신에 따른 비용은 포함하지 않습니다.',
  calculate({ size, parts, copies }) {
    const first = size / parts;
    const second = size * copies;
    const left = fmt(first) + ' MiB';
    const right = fmt(second) + ' MiB';
    return {
      title: '장치 ' + fmt(parts * copies) + '개에 나누어 둡니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '한 장치', value: left, amount: first },
        { label: '합계', value: right, amount: second, highlight: true },
      ],
      detail: '행을 ' + fmt(parts) + '조각으로 나누어 장치마다 ' + left + '씩 둡니다. 전체 배열 ' + fmt(copies) + '벌이 차지하는 양은 ' + right + '입니다.',
    };
  },
};

export const numaCounts: Plan = {
  id: 'numa-counts',
  title: '메모리 노드별 페이지 크기 계산기',
  fields: [
    { name: 'local', label: '노드 0의 쪽수', min: 0, max: 1048576, step: 1, initial: 1536 },
    { name: 'remote', label: '노드 1의 쪽수', min: 0, max: 1048576, step: 1, initial: 512 },
  ],
  hint: '한 영역의 페이지 한 쪽은 4 KiB입니다. 이 예에서는 스레드가 실행되는 CPU가 노드 0에 있습니다.',
  choices: [
    { label: '반씩 나눔', set: { local: 1024, remote: 1024 } },
    { label: '분포 교환', set: { local: 512, remote: 1536 } },
    { label: '노드 0에만', set: { local: 2048, remote: 0 } },
  ],
  labels: ['노드 0 상주량', '노드 1 상주량'],
  note: '모의 메모리 지도에서 두 노드의 상주량만 셉니다. 스레드가 어느 페이지를 몇 번 읽었는지는 이 표에 나타나지 않습니다.',
  calculate({ local, remote }) {
    const first = local / 256;
    const second = remote / 256;
    const amount = (x: number) => x > 0 && fmt(x) === '0' ? '0.01 MiB 미만' : fmt(x) + ' MiB';
    const left = amount(first);
    const right = amount(second);
    return {
      title: '두 노드의 합은 ' + amount(first + second) + '입니다',
      missed: false,
      values: [left, right],
      bars: [
        { label: '노드 0', value: left, amount: first },
        { label: '노드 1', value: right, amount: second, highlight: true },
      ],
      detail: '한 영역에서 센 쪽수는 모두 ' + fmt(local + remote) + '쪽입니다. 같은 크기의 페이지 256쪽이 1 MiB입니다.',
    };
  },
};
