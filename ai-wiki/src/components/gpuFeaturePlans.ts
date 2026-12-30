import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;

export const giniSplit: Plan = {
  id: 'gini-split',
  title: '지니 불순도 계산기',
  fields: [
    { name: 'la', label: '왼쪽 가 사진 수', min: 0, max: 100, step: 1, initial: 3 },
    { name: 'lb', label: '왼쪽 나 사진 수', min: 0, max: 100, step: 1, initial: 1 },
    { name: 'ra', label: '오른쪽 가 사진 수', min: 0, max: 100, step: 1, initial: 1 },
    { name: 'rb', label: '오른쪽 나 사진 수', min: 0, max: 100, step: 1, initial: 5 },
  ],
  hint: '가와 나는 두 종류의 사진입니다. 양쪽 가지에 각각 한 장 이상 있어야 합니다. 불순도에 100을 곱해 0부터 50까지 표시합니다.',
  choices: [
    { label: '같은 비율', set: { la: 2, lb: 3, ra: 4, rb: 6 } },
    { label: '완전히 분리', set: { la: 4, lb: 0, ra: 0, rb: 6 } },
    { label: '한 장짜리 가지', set: { la: 1, lb: 0, ra: 3, rb: 6 } },
  ],
  labels: ['나누기 전', '나눈 뒤'],
  note: '나눈 뒤의 값은 자식의 불순도를 사진 수에 비례해 합한 값입니다. 감소 여부는 반올림 전 기준입니다.',
  calculate({ la, lb, ra, rb }) {
    const l = la + lb;
    const r = ra + rb;
    const n = l + r;
    const valid = l > 0 && r > 0;
    const decrease = la * rb !== ra * lb;
    const scaled = (a: number, b: number) => Math.floor((40000 * a + b) / (2 * b)) / 100;
    const first = n ? scaled((la + ra) * (lb + rb), n * n) : 0;
    const second = valid ? scaled(la * lb * r + ra * rb * l, n * l * r) : 0;
    const left = n ? fmt(first) : '입력 확인';
    const right = valid ? fmt(second) : '입력 확인';
    return {
      title: !valid ? '양쪽에 사진이 필요합니다' : decrease ? '불순도가 줄어듭니다' : '불순도가 그대로입니다',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '나누기 전', value: left, amount: first },
        { label: '나눈 뒤', value: right, amount: second, highlight: true },
      ],
      detail: !valid ? '왼쪽과 오른쪽 모두 사진을 한 장 이상 남겨 주세요.'
      : '전체 ' + fmt(n) + '장 중 왼쪽은 ' + fmt(l) + '장, 오른쪽은 ' + fmt(r) + '장입니다. '
      + (decrease ? '가지마다 종류의 비율이 달라집니다.' : '두 가지에서 가 사진의 비율이 같습니다.'),
    };
  },
};

export const orderedTriples: Plan = {
  id: 'ordered-triples',
  title: '세 장 조합 계산기',
  fields: [
    { name: 'items', label: '상품 종류 수', min: 1, max: 100, step: 1, initial: 4 },
    { name: 'photos', label: '상품당 사진 수', min: 1, max: 100, step: 1, initial: 3 },
  ],
  hint: '각 상품에서 같은 수의 사진을 가져옵니다. 기준 사진, 같은 상품의 다른 사진, 다른 상품의 사진을 차례로 고릅니다.',
  choices: [
    { label: '두 장씩', set: { items: 6, photos: 2 } },
    { label: '네 장씩', set: { items: 3, photos: 4 } },
    { label: '한 장씩', set: { items: 12, photos: 1 } },
  ],
  labels: ['기준 한 장당', '묶음 전체'],
  note: '첫 번째 막대는 기준 한 장을 정한 경우입니다. 두 번째는 모든 사진을 차례로 기준으로 삼은 경우입니다.',
  calculate({ items, photos }) {
    const count = items * photos;
    const same = photos - 1;
    const other = count - photos;
    const first = same * other;
    const second = count * first;
    const left = fmt(first) + '가지';
    const right = fmt(second) + '가지';
    return {
      title: count === 1 ? '같은 상품과 다른 상품의 사진이 모두 필요합니다'
        : items === 1 ? '다른 상품이 필요합니다' : photos === 1 ? '같은 상품의 사진이 더 필요합니다' : '기준이 될 사진은 ' + fmt(count) + '장입니다',
      missed: first === 0,
      values: [left, right],
      bars: [
        { label: '기준 한 장당', value: left, amount: first },
        { label: '묶음 전체', value: right, amount: second, highlight: true },
      ],
      detail: '기준 한 장에 같은 상품 사진 ' + fmt(same) + '장과 다른 상품 사진 ' + fmt(other) + '장을 조합할 수 있습니다. 실제 학습에서는 일부만 고를 수 있습니다.',
    };
  },
};

export const wideGrid: Plan = {
  id: 'wide-grid',
  title: '특징 표 빈칸 계산기',
  fields: [
    { name: 'rows', label: '사진 수', min: 1, max: 10000, step: 1, initial: 100 },
    { name: 'cols', label: '특징 종류 수', min: 1, max: 1000, step: 1, initial: 20 },
    { name: 'pairs', label: '관측한 쌍 수', min: 1, max: 10000000, step: 1, initial: 250 },
  ],
  hint: '모든 사진과 각 특징이 표에 한 번 이상 등장합니다. 사진과 특징이 같은 쌍은 한 번만 세며 0점도 관측값입니다.',
  choices: [
    { label: '특징 40종', set: { rows: 100, cols: 40, pairs: 250 } },
    { label: '모두 관측', set: { rows: 100, cols: 20, pairs: 2000 } },
    { label: '한 장에 하나씩', set: { rows: 100, cols: 20, pairs: 100 } },
  ],
  labels: ['관측한 칸', '빈칸'],
  note: '빈칸도 자리 하나를 차지하는 배열을 만듭니다. 크기 계산에서는 각 칸을 4바이트로 잡고 행과 열 이름을 제외합니다.',
  calculate({ rows, cols, pairs }) {
    const total = rows * cols;
    const minimum = Math.max(rows, cols);
    const valid = pairs >= minimum && pairs <= total;
    const first = valid ? pairs : 0;
    const second = valid ? total - pairs : 0;
    const left = valid ? fmt(first) + '칸' : '입력 확인';
    const right = valid ? fmt(second) + '칸' : '입력 확인';
    return {
      title: valid ? '전체 ' + fmt(total) + '칸이 필요합니다' : '관측한 쌍의 수를 확인하세요',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '관측한 칸', value: left, amount: first },
        { label: '빈칸', value: right, amount: second, highlight: true },
      ],
      detail: valid ? '배열은 ' + fmt(total * 4) + '바이트입니다. ' + (second ? '빈칸을 실제 점수 0과 구분해 보관합니다.' : '모든 칸에 관측값이 있습니다.')
      : '관측한 쌍의 수는 최소 ' + fmt(minimum) + '개, 최대 ' + fmt(total) + '개입니다.',
    };
  },
};

export const daemonRequests: Plan = {
  id: 'daemon-requests',
  title: '노드별 수집기 요청량 계산기',
  fields: [
    { name: 'nodes', label: '대상 노드 수', min: 1, max: 10000, step: 1, initial: 12 },
    { name: 'mib', label: '수집기 한 개의 요청량 MiB', min: 1, max: 8192, step: 1, initial: 192 },
    { name: 'overlap', label: '두 개가 겹친 노드 수', min: 0, max: 10000, step: 1, initial: 3 },
  ],
  hint: '수집기 하나가 돌던 노드 일부에 새 수집기를 하나씩 더 배치한 순간입니다. 종료 중인 다른 파드는 없다고 가정합니다.',
  choices: [
    { label: '한 대만 겹침', set: { nodes: 12, mib: 192, overlap: 1 } },
    { label: '겹침 없음', set: { nodes: 12, mib: 192, overlap: 0 } },
    { label: '요청량 두 배', set: { nodes: 12, mib: 384, overlap: 3 } },
  ],
  labels: ['기존 요청량', '교체 중 요청량'],
  note: '모든 대상 노드의 메모리 요청량을 합칩니다. 실제 사용량과 교체 정책이 허용하는 추가 개수는 별도로 확인합니다.',
  calculate({ nodes, mib, overlap }) {
    const valid = overlap <= nodes;
    const memory = (value: number) => fmt(value) + ' MiB';
    const first = nodes * mib;
    const second = valid ? first + overlap * mib : 0;
    const left = memory(first);
    const right = valid ? memory(second) : '입력 확인';
    return {
      title: !valid ? '대상 노드 수를 넘었습니다' : overlap ? '수집기 ' + fmt(nodes + overlap) + '개가 함께 뜹니다' : '추가 수집기가 없습니다',
      missed: !valid,
      values: [left, right],
      bars: [
        { label: '기존', value: left, amount: first },
        { label: '교체 중', value: right, amount: second, highlight: true },
      ],
      detail: !valid ? '겹치는 곳은 최대 ' + fmt(nodes) + '대입니다.'
      : overlap ? '겹치는 노드 한 대에 ' + memory(mib * 2) + '가 필요합니다. 한 대마다 ' + memory(mib) + '만큼 더 요청합니다.'
      : '각 노드에 한 개씩 배치해 전체 요청량이 그대로입니다.',
    };
  },
};
