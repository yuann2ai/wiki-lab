import type { Plan } from './gpuPlans';

const format = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format;
const gb = (n: number) => format(n) + ' GB';
const won = (n: number) => format(n) + '원';
const minutes = (n: number) => format(n) + '분';

export const corpus: Plan = {
  id: 'token-yield',
  title: '학습 토큰 수 계산기',
  fields: [
    { name: 'source', label: '압축을 푼 본문 (GB)', min: 1, max: 1000000, step: 1, initial: 1000 },
    { name: 'keep', label: '남기는 바이트 비율 (%)', min: 0, max: 100, step: 1, initial: 80 },
    { name: 'bytes', label: '토큰당 평균 바이트', min: 0.1, max: 100, step: 0.01, initial: 4 },
  ],
  hint: '정제를 마친 표본의 전체 바이트 수를 토큰 수로 나눈 값을 넣으세요. 1 GB는 10억 바이트입니다.',
  choices: [
    { label: '토큰당 2바이트', set: { bytes: 2 } },
    { label: '절반만 남기기', set: { keep: 50 } },
    { label: '원문 250 GB', set: { source: 250 } },
  ],
  labels: ['정제한 본문', '예상 토큰 수'],
  note: '본문을 한 번 읽을 때의 추정치입니다. 언어나 문서 종류가 다르면 각각 표본을 뽑아 계산한 뒤 더하세요. 특수 토큰과 학습 때 반복해서 읽는 양은 따로 셉니다.',
  calculate({ source, keep, bytes }) {
    const kept = source * keep / 100;
    const tokens = kept * 1e9 / bytes;
    const count = tokens >= 1e8 ? format(tokens / 1e8) + '억' : format(tokens / 1e4) + '만';
    return {
      title: keep ? '정제한 본문의 크기로 계산했습니다' : '학습에 쓸 본문이 남지 않습니다',
      missed: keep === 0,
      values: [gb(kept), tokens ? count + ' 개' : '0개'],
      bars: [
        { label: '남긴 본문', value: gb(kept), amount: kept, highlight: true },
        { label: '제거한 본문', value: gb(source - kept), amount: source - kept },
      ],
      detail: '표본과 같은 비율이라면 정제한 본문 1 GB당 약 ' + format(10 / bytes) + '억 개의 토큰이 나옵니다.',
    };
  },
};

export const egress: Plan = {
  id: 'monthly-egress',
  title: '데이터 반출료 계산기',
  fields: [
    { name: 'size', label: '한 번에 보내는 양 (GB)', min: 1, max: 1000000, step: 1, initial: 500 },
    { name: 'times', label: '한 달 전송 횟수', min: 1, max: 10000, step: 1, initial: 12 },
    { name: 'free', label: '이번 달 남은 무료 전송량 (GB)', min: 0, max: 1000000, step: 1, initial: 100 },
    { name: 'rate', label: 'GB당 요금 (원)', min: 0, max: 10000, step: 1, initial: 90 },
  ],
  hint: '한 방향으로 보낸 양을 합쳐 무료분을 한 번 빼고, 나머지에 같은 단가를 적용하는 가상 요금제입니다.',
  choices: [
    { label: '한 번만 보내기', set: { times: 1 } },
    { label: '무료분 소진', set: { free: 0 } },
    { label: '한 번에 250 GB', set: { size: 250 } },
  ],
  labels: ['과금 대상', '월 반출료'],
  note: '실제 단가는 전송 경로와 사용 구간에 따라 다릅니다. 한 번만 보내고 사본을 두려면 보관료와 변경분을 다시 보낼 비용도 더하세요.',
  calculate({ size, times, free, rate }) {
    const total = size * times;
    const billed = Math.max(0, total - free);
    const one = Math.max(0, size - free);
    const saved = (billed - one) * rate;
    return {
      title: billed === 0 ? '전송량이 무료 범위 안에 듭니다' :
        rate === 0 ? '적용 단가가 0원입니다' : '월 ' + gb(total) + '를 보냅니다',
      missed: false,
      values: [gb(billed), won(billed * rate)],
      bars: [
        { label: '이번 달 전송료', value: won(billed * rate), amount: billed * rate, highlight: true },
        { label: '한 번만 보낼 때', value: won(one * rate), amount: one * rate },
      ],
      detail: saved ? '한 번만 보내면 반출료가 월 ' + won(saved) + ' 줄어듭니다. 사본 유지 비용을 이 금액과 비교하세요.' :
        '현재 조건에서는 한 번만 보낼 때와 반출료가 같습니다.',
    };
  },
};

export const endurance: Plan = {
  id: 'ssd-writes',
  title: 'SSD 쓰기 한도 계산기',
  fields: [
    { name: 'capacity', label: 'SSD 용량 (TB)', min: 0.01, max: 1000, step: 0.01, initial: 3.84 },
    { name: 'dwpd', label: '하루 전체 쓰기 횟수 (DWPD)', min: 0.01, max: 100, step: 0.01, initial: 1 },
    { name: 'years', label: '사양 기준 기간 (년)', min: 1, max: 10, step: 1, initial: 5 },
    { name: 'perDay', label: '호스트가 쓰는 양 (TB/일)', min: 0.01, max: 10000, step: 0.01, initial: 6 },
  ],
  hint: '새 SSD 한 개에 매일 같은 양을 쓴다고 가정합니다. 호스트 기록량에는 체크포인트 외에 임시 파일과 로그도 넣으세요.',
  choices: [
    { label: '하루 3 TB', set: { perDay: 3 } },
    { label: '하루 3.84 TB', set: { perDay: 3.84 } },
    { label: '3 DWPD', set: { dwpd: 3 } },
  ],
  labels: ['사양상 총 쓰기량', '총량 도달까지'],
  note: '1년은 365일로 계산합니다. 총량 도달 시점은 고장일이나 보증 만료일이 아닙니다. 제조사가 명시한 쓰기 조건과 총 쓰기량을 먼저 확인하세요.',
  calculate({ capacity, dwpd, years, perDay }) {
    // Compare integer units of 0.0001 TB to keep equality exact.
    const allowance = Math.round(capacity * 100) * Math.round(dwpd * 100);
    const daily = Math.round(perDay * 10000);
    const total = allowance * years * 365;
    const days = total / daily;
    const tb = (units: number) => format(units / 10000) + ' TB';
    return {
      title: daily === allowance ? '기준 기간이 끝날 때 총량에 닿습니다' :
        daily > allowance ? '기준 기간보다 먼저 총량에 닿습니다' : '기준 기간 안에는 총량에 닿지 않습니다',
      missed: daily > allowance,
      values: [tb(total), days < 1 ? '1일 미만' : format(days) + '일'],
      bars: [
        { label: '사양상 하루 평균', value: tb(allowance), amount: allowance / 10000 },
        { label: '하루 기록량', value: tb(daily), amount: perDay, highlight: true },
      ],
      detail: '이 속도로 ' + format(years) + '년 동안 쓰면 호스트가 기록하는 양은 ' + tb(daily * years * 365) + '입니다.',
    };
  },
};

export const workflow: Plan = {
  id: 'workflow-time',
  title: '작업 완료 시간 계산기',
  fields: [
    { name: 'prep', label: '자료 준비 (분)', min: 0, max: 10080, step: 1, initial: 20 },
    { name: 'train', label: '새 모델 학습 (분)', min: 1, max: 10080, step: 1, initial: 90 },
    { name: 'evaluate', label: '기존 모델 평가 (분)', min: 1, max: 10080, step: 1, initial: 60 },
    { name: 'compare', label: '결과 비교 (분)', min: 0, max: 10080, step: 1, initial: 10 },
  ],
  hint: '자료가 준비되면 학습과 기존 모델 평가를 시작할 수 있습니다. 둘 다 끝난 뒤에만 결과를 비교합니다.',
  choices: [
    { label: '평가 30분', set: { evaluate: 30 } },
    { label: '학습 45분', set: { train: 45 } },
    { label: '평가를 학습과 같은 시간으로', set: { evaluate: 'train' } },
  ],
  labels: ['GPU 두 장으로 병렬 실행', '한 장으로 순차 실행'],
  note: '두 작업이 서로의 결과를 쓰지 않고 각각 GPU 한 장을 독점한다고 가정합니다. 두 번째 GPU를 기다리는 시간과 공유 저장소의 부하는 포함하지 않았습니다.',
  calculate({ prep, train, evaluate, compare }) {
    const together = prep + Math.max(train, evaluate) + compare;
    const serial = prep + train + evaluate + compare;
    const gap = Math.abs(train - evaluate);
    return {
      title: !gap ? '두 작업이 동시에 끝납니다' :
        train > evaluate ? '학습이 끝나야 비교를 시작합니다' : '기존 모델 평가가 끝나야 비교를 시작합니다',
      missed: false,
      values: [minutes(together), minutes(serial)],
      bars: [
        { label: '병렬 실행', value: minutes(together), amount: together, highlight: true },
        { label: '순차 실행', value: minutes(serial), amount: serial },
      ],
      detail: '동시에 시작하면 ' + minutes(serial - together) + '을 아낍니다. ' +
        (gap ? (train > evaluate ? '학습' : '평가') + ' 시간을 ' + minutes(gap) + ' 줄이면 두 작업이 동시에 끝납니다.' :
          '이때 한 작업만 더 빨리 끝내도 전체 시간은 그대로입니다.'),
    };
  },
};
