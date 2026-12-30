import type { Plan } from './gpuPlans';

const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format;
const fraction = (part: number, total: number) => {
  const result = fmt(100 * part / total);
  if (part > 0 && result === '0') return '0.01% 미만';
  if (part < total && result === '100') return '99.99% 초과';
  return result + '%';
};

export const pixelOverlap: Plan = {
  id: 'pixel-overlap',
  title: '픽셀 겹침 점수 계산기',
  fields: [
    { name: 'hit', label: '맞힌 픽셀', min: 0, max: 1000000, step: 1, initial: 600 },
    { name: 'extra', label: '더 칠한 픽셀', min: 0, max: 1000000, step: 1, initial: 200 },
    { name: 'lost', label: '놓친 픽셀', min: 0, max: 1000000, step: 1, initial: 100 },
  ],
  hint: '한 종류의 픽셀을 세 부류로 나눠 입력하세요. 정답과 예측이 모두 배경인 픽셀은 뺍니다.',
  choices: [
    { label: '정확히 일치', set: { hit: 600, extra: 0, lost: 0 } },
    { label: '오류 맞바꾸기', set: { hit: 600, extra: 100, lost: 200 } },
    { label: '두 영역 모두 비움', set: { hit: 0, extra: 0, lost: 0 } },
  ],
  labels: ['합집합', '겹침 점수'],
  note: '평가에서 제외한 픽셀은 세 항목에서 모두 빼세요. 값이 없는 종류를 평균에 넣는 규칙은 평가 도구에서 따로 확인합니다.',
  calculate({ hit, extra, lost }) {
    const union = hit + extra + lost;
    const pixels = (n: number) => fmt(n) + '개';
    const score = union ? fraction(hit, union) : '산출 보류';
    return {
      title: union ? '겹침 점수는 ' + score + '입니다' : '두 영역이 모두 비었습니다',
      missed: union === 0,
      values: [pixels(union), score],
      bars: [
        { label: '합집합', value: pixels(union), amount: union },
        { label: '교집합', value: pixels(hit), amount: hit, highlight: true },
      ],
      detail: union ? '예측 영역은 ' + pixels(hit + extra) + ', 정답 영역은 ' + pixels(hit + lost) +
        '입니다. 그중 ' + pixels(hit) + '가 두 영역에 함께 들어갑니다.' :
        '합집합이 0이어서 나눌 수 없습니다. 이 예에서는 겹침 점수를 매기지 않습니다.',
    };
  },
};

export const packedSteps: Plan = {
  id: 'packed-steps',
  title: '순서열 압축 계산기',
  fields: [
    { name: 'first', label: '첫째 길이', min: 1, max: 8192, step: 1, initial: 8 },
    { name: 'second', label: '둘째 길이', min: 1, max: 8192, step: 1, initial: 5 },
    { name: 'third', label: '셋째 길이', min: 1, max: 8192, step: 1, initial: 3 },
    { name: 'fourth', label: '넷째 길이', min: 1, max: 8192, step: 1, initial: 2 },
  ],
  hint: '네 순서열의 실제 길이를 적으세요. 가장 긴 길이에 맞춰 오른쪽을 채운 뒤 실제 입력만 남긴 경우와 비교합니다.',
  choices: [
    { label: '모두 여덟 칸', set: { first: 8, second: 8, third: 8, fourth: 8 } },
    { label: '하나만 길게', set: { first: 16, second: 2, third: 2, fourth: 2 } },
    { label: '둘째가 가장 길 때', set: { first: 4, second: 12, third: 7, fourth: 6 } },
  ],
  labels: ['유효 입력', '줄인 비율'],
  note: '정렬과 압축, 결과를 되돌리는 데에도 시간이 듭니다. 칸 수가 줄어든 비율로 실행 시간을 예측하기는 어렵습니다.',
  calculate({ first, second, third, fourth }) {
    const lengths = [first, second, third, fourth];
    const longest = Math.max(...lengths);
    const rectangle = longest * lengths.length;
    const used = lengths.reduce((total, n) => total + n, 0);
    const saved = rectangle - used;
    const cells = (n: number) => fmt(n) + '칸';
    return {
      title: saved ? '빈칸 ' + cells(saved) + '을 뺄 수 있습니다' : '네 길이가 같아 빈칸이 없습니다',
      missed: false,
      values: [cells(used), fraction(saved, rectangle)],
      bars: [
        { label: '채운 뒤', value: cells(rectangle), amount: rectangle },
        { label: '압축한 뒤', value: cells(used), amount: used, highlight: true },
      ],
      detail: '가장 긴 길이는 ' + cells(longest) + '입니다. 마지막 시점까지 남는 순서열은 ' +
        fmt(lengths.filter(n => n === longest).length) + '개입니다.',
    };
  },
};

export const ioBinding: Plan = {
  id: 'io-binding',
  title: '입출력 전송량 계산기',
  fields: [
    { name: 'input', label: '회당 입력(MiB)', min: 1, max: 8192, step: 1, initial: 6 },
    { name: 'output', label: '회당 출력(MiB)', min: 1, max: 8192, step: 1, initial: 2 },
    { name: 'runs', label: '실행 횟수', min: 1, max: 10000, step: 1, initial: 100 },
  ],
  hint: '입력은 매번 CPU에서 GPU로 보냅니다. 모델 출력 전체를 CPU로 돌려보낼 때와 GPU에서 이어 쓸 때를 비교합니다.',
  choices: [
    { label: '출력 16 MiB', set: { output: 16 } },
    { label: '한 번 실행', set: { runs: 1 } },
    { label: '입출력 각 4 MiB', set: { input: 4, output: 4 } },
  ],
  labels: ['CPU로 회수', 'GPU에서 소비'],
  note: '모든 연산이 같은 GPU에서 실행된다고 가정합니다. 모델을 처음 올리는 비용과 중간 배열 이동, 후처리한 결과를 꺼내는 비용은 뺍니다.',
  calculate({ input, output, runs }) {
    const sent = input * runs;
    const returned = output * runs;
    const both = sent + returned;
    const size = (n: number) => fmt(n) + ' MiB';
    return {
      title: size(returned) + '를 덜 옮깁니다',
      missed: false,
      values: [size(both), size(sent)],
      bars: [
        { label: '출력을 CPU로', value: size(both), amount: both },
        { label: 'GPU에서 계속', value: size(sent), amount: sent, highlight: true },
      ],
      detail: '입력 ' + size(sent) + '는 두 경우 모두 보냅니다. 출력을 그대로 쓰면 기존 전송량의 ' +
        fraction(output, input + output) + '를 줄입니다.',
    };
  },
};

export const sectorRate: Plan = {
  id: 'sector-rate',
  title: '읽기 전송률 계산기',
  fields: [
    { name: 'sectors', label: '읽은 섹터 증가분', min: 1, max: 16777216, step: 1, initial: 2097152 },
    { name: 'reads', label: '완료한 읽기 수', min: 1, max: 16777216, step: 1, initial: 8192 },
    { name: 'elapsed', label: '측정 시간(초)', min: 1, max: 3600, step: 1, initial: 10 },
  ],
  hint: '같은 장치에서 두 번 읽은 통계의 차이를 적습니다. 섹터 하나를 512바이트로 세며 한 건은 한 섹터 이상을 읽는다고 가정합니다.',
  choices: [
    { label: '시간을 20초로', set: { elapsed: 20 } },
    { label: '완료 16,384건', set: { reads: 16384 } },
    { label: '4 KiB씩 읽기', set: { sectors: 65536, reads: 8192 } },
  ],
  labels: ['초당 전송량', '한 건의 평균'],
  note: '전체 읽기량과 건당 평균 읽기 크기를 비교합니다. 카운터가 초기화되거나 장치가 바뀌면 새 구간을 잡으세요.',
  calculate({ sectors, reads, elapsed }) {
    const valid = reads <= sectors;
    const kib = sectors / 2;
    const total = kib / 1024;
    const rate = total / elapsed;
    const unit = (v: number) => v < 0.01 ? '0.01 MiB 미만' : fmt(v) + ' MiB';
    return {
      title: valid ? '구간 합계는 ' + unit(total) + '입니다' : '읽기 수가 섹터 수를 넘습니다',
      missed: !valid,
      values: valid ? [unit(rate), fmt(kib / reads) + ' KiB'] : ['확인 필요', '확인 필요'],
      bars: [
        { label: '전체 읽기', value: fmt(kib) + ' KiB', amount: kib },
        { label: '건당 평균', value: valid ? fmt(kib / reads) + ' KiB' : '확인 필요',
          amount: valid ? kib / reads : 0, highlight: true },
      ],
      detail: valid ? '같은 ' + fmt(sectors) + '섹터를 읽어도 시간이 짧아지면 전송률이 높아지고, 완료 건수가 늘어나면 건당 크기가 작아집니다.' :
        '같은 장치의 같은 구간에서 읽은 섹터 증가분과 완료 건수를 가져왔는지 확인하세요.',
    };
  },
};
