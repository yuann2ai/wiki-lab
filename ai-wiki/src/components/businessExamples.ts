// Each lesson varies one assumption. Amounts use won unless expressed in 만 원.
type Format = (value: number) => string;
type BusinessExample = {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  note: string;
  calculate: (value: number) => [string, string];
};

const num: Format = (v) =>
  Number(v.toFixed(3)).toLocaleString('ko-KR', { maximumFractionDigits: 3 }).replace('-', '−');
const won: Format = (v) => num(Math.round(v)) + '원';
const man: Format = (v) => num(v) + '만 원';
const hours: Format = (v) => num(v) + '시간';
const pct: Format = (v) => num(v) + '%';

function compare(a: string, b: string, difference: number, format: Format = won) {
  if (Math.abs(difference) < 1e-6) return '두 선택의 차이가 없습니다';
  return (difference > 0 ? a : b) + ' 쪽이 ' + format(Math.abs(difference)) + ' 유리합니다';
}

function two(a: string, x: number, b: string, y: number, format: Format = won) {
  return a + ' ' + format(x) + '  ·  ' + b + ' ' + format(y);
}

export const businessExamples = {
  'concurrent-seats': {
    label: '동시에 일하는 최대 인원',
    unit: '명',
    min: 35,
    max: 75,
    step: 1,
    initial: 53,
    note: '직원 100명. 지정 이용권은 월 120만 원, 동시 접속은 한 자리당 월 2만 원입니다. 기다리지 않도록 필요한 자리만큼 삽니다.',
    calculate: (n) => [
      compare('동시 접속', '지정 이용권', 120 - 2 * n, man),
      two('동시 접속', 2 * n, '지정 이용권', 120, man),
    ],
  },
  'swim-school-business': {
    label: '떠나는 자유 수영 손님',
    unit: '명',
    min: 0,
    max: 6,
    step: 1,
    initial: 6,
    note: '강습생은 4명입니다. 다른 레인에 빈자리가 있으면 그곳으로 안내하고, 떠난 손님만 기회비용에 넣습니다.',
    calculate: (n) => [
      compare('강습', '자유 수영', 38000 - 7000 * n),
      two('강습에서 남는 돈', 38000, '놓친 자유 수영 몫', 7000 * n),
    ],
  },
  'billing-increments': {
    label: '5분짜리 질문을 따로 한 횟수',
    unit: '회',
    min: 0,
    max: 6,
    step: 1,
    initial: 6,
    note: '여섯 질문 중 따로 하지 않은 질문은 한 통화로 처리합니다. 15분 단위로 올리고 단위당 2만 원입니다.',
    calculate: (n) => {
      const units = n + Math.ceil((6 - n) / 3);
      return [
        compare('월 합산', '건별 계산', (units - 2) * 20000),
        two('건별 ' + units * 15 + '분', units * 20000, '월 합산 30분', 40000),
      ];
    },
  },
  'coterm-renewal': {
    label: '처음 석 달 이용료 할증률',
    unit: '%',
    min: 0,
    max: 60,
    step: 1,
    initial: 40,
    note: '내년에도 30명이 계속 씁니다. 앞으로 15개월 동안의 이용료에 발주와 갱신 처리비를 더하고 남은 이용 기간의 가치를 뺍니다.',
    calculate: (n) => [
      compare('만료일 통일', '따로 갱신', 10 - 0.3 * n, man),
      two('만료일 통일', 410 + 0.3 * n, '따로 갱신', 420, man),
    ],
  },
  'payment-cutoff': {
    label: '4월에 서류를 최종 접수한 날',
    unit: '일',
    min: 15,
    max: 30,
    step: 1,
    initial: 20,
    note: '20일까지 접수하면 다음 달 10일에 2,400만 원이 들어옵니다. 잔액은 3천만 원, 5월 25일에 지급할 돈은 4천만 원입니다.',
    calculate: (n) => {
      const early = n <= 20;
      return [
        early ? '5월 25일에 1,400만 원이 남습니다' : '5월 25일에 1,000만 원이 모자랍니다',
        (early ? '5월 10일' : '6월 10일') +
          ' 입금  ·  접수 후 ' +
          ((early ? 40 : 71) - n) +
          '일 대기',
      ];
    },
  },
  'shipping-cutoff': {
    label: '연장 전 하루 주문',
    unit: '건',
    min: 190,
    max: 220,
    step: 1,
    initial: 200,
    note: '평일에 하루 12건이 새로 늘어납니다. 건당 8천 원이 남고 연장비는 8만 원입니다. 220건을 넘긴 물량에만 급행비 5천 원이 붙습니다.',
    calculate: (n) => {
      const over = Math.max(0, n + 12 - 220);
      return [
        compare('마감 연장', '기존 마감', 16000 - over * 5000),
        '연장 뒤 ' + (n + 12) + '건  ·  초과 ' + over + '건  ·  급행비 ' + won(over * 5000),
      ];
    },
  },
  'last-time-buy': {
    label: '고장이 90건일 확률',
    unit: '%',
    min: 0,
    max: 100,
    step: 1,
    initial: 40,
    note: '나머지 경우는 50건입니다. 보유량 20개, 추가 발주 단가 10만 원, 남은 부품 회수액 2만 원, 부족할 때 대체 수리비 30만 원으로 둡니다.',
    calculate: (n) => {
      const a = 300 + 12 * n,
        b = 620 + 0.8 * n;
      return [
        compare('30개 주문', '70개 주문', b - a, man),
        two('30개 주문 기대 비용', a, '70개 주문 기대 비용', b, man),
      ];
    },
  },
  'value-of-information': {
    label: '설문 조사비',
    unit: '만 원',
    min: 0,
    max: 90,
    step: 5,
    initial: 50,
    note: '수요가 적을 확률은 60%, 두 수요에서 각각 설문이 맞을 확률은 80%입니다. 설문을 사면 결과에 따라 주문량을 정합니다.',
    calculate: (n) => [
      compare('설문 구매', '조사 없이 소량 주문', 40 - n, man),
      two('조사비를 뺀 기대 이익', 90 - n, '조사 없는 기대 이익', 50, man),
    ],
  },
  'dealer-stock': {
    label: '가 대리점으로 배송 중인 물량',
    unit: '개',
    min: 0,
    max: 120,
    step: 5,
    initial: 40,
    note: '가 대리점의 목표 재고는 135개이고 창고에는 30개가 남았습니다. 이미 배송 중인 수량은 한 번만 뺍니다.',
    calculate: (n) => {
      const need = Math.max(0, 105 - n);
      return [
        '지금 더 주문할 수량은 ' + need + '개입니다',
        '도착 예정분까지 ' +
          (30 + n) +
          '개  ·  주문 후 ' +
          (30 + n + need) +
          '개' +
          (n > 105 ? '로 목표 초과' : '로 목표 충족'),
      ];
    },
  },
  'offset-errors': {
    label: '지점 간 한 번 옮기는 비용',
    unit: '만 원',
    min: 0,
    max: 12,
    step: 1,
    initial: 6,
    note: '25개씩 배분해 85개를 판 상태입니다. 추가로 팔면 개당 1만 원이 남고, 나점에 10개와 라점에 5개를 각각 옮길 수 있습니다.',
    calculate: (n) => {
      const vals = [45, 55 - n, 60 - 2 * n],
        best = Math.max(...vals);
      return [
        vals
          .map((v, i) => (v === best ? ['그대로 두기', '10개만 이동', '15개 모두 이동'][i] : ''))
          .filter(Boolean)
          .join(' 또는 ') +
          '  ·  ' +
          man(best),
        '이동 0회, 1회, 2회에 남는 돈은 차례로 ' + vals.map(man).join(', '),
      ];
    },
  },
  'waitlist-offer': {
    label: '각 대기자의 수락 확률',
    unit: '%',
    min: 0,
    max: 100,
    step: 5,
    initial: 40,
    note: '세 사람에게 한 번에 알립니다. 각자 독립적으로 응답하며, 첫 수락만 확정합니다. 중복 확정 시 추가 수락자마다 1만 5천 원을 보상합니다.',
    calculate: (n) => {
      const outcomes = 100 ** 3,
        filled = outcomes - (100 - n) ** 3,
        extra = 3 * n * 100 ** 2 - filled;
      return [
        '빈자리를 채울 확률 ' + pct(Math.round(filled / 10) / 1000),
        two(
          '자동 잠금 시 기대 이익',
          (filled * 36000) / outcomes,
          '잠금으로 아낀 평균 보상비',
          (extra * 15000) / outcomes,
        ),
      ];
    },
  },
  'meeting-room-release': {
    label: '늦은 팀과 충돌 한 건의 총손실',
    unit: '만 원',
    min: 0,
    max: 12,
    step: 0.5,
    initial: 8.5,
    note: '10분 후 풀면 월 60만 원 상당의 자리를 새로 배정하고 충돌이 5번 생깁니다. 20분 후 풀면 30만 원만큼 배정하고 충돌은 없습니다.',
    calculate: (n) => [
      compare('10분 유예', '20분 유예', 30 - 5 * n, man),
      two('10분 유예 순이득', 60 - 5 * n, '20분 유예 순이득', 30, man),
    ],
  },
  'parcel-notice': {
    label: '문자 한 통의 비용',
    unit: '원',
    min: 0,
    max: 80,
    step: 5,
    initial: 50,
    note: '부재가 잦은 300건에만 보내거나 1,000건 전체에 보냅니다. 추가 700통을 보내면 재방문 7건을 줄이고 건당 2,500원을 아낍니다.',
    calculate: (n) => [
      compare('선별 발송', '전원 발송', 700 * n - 17500),
      two('선별 총비용', 250000 + 300 * n, '전원 총비용', 232500 + 1000 * n),
    ],
  },
  'payment-retry': {
    label: '추가 납부 한 건당 남는 돈',
    unit: '원',
    min: 2000,
    max: 10000,
    step: 100,
    initial: 5000,
    note: '세 번째에 미납 58건을 재시도합니다. 직접 납부할 사람을 제외하고 실제 2건이 늘어납니다. 시도 비용은 한 번에 200원입니다.',
    calculate: (n) => [
      compare('세 번째까지 시도하는', '두 번에서 멈추는', 2 * n - 11600),
      two('세 번째 추가 이익', 2 * n, '세 번째 비용', 11600),
    ],
  },
  'home-fitting': {
    label: '한 벌씩 보낼 때 맞교환 수',
    unit: '건',
    min: 0,
    max: 85,
    step: 1,
    initial: 25,
    note: '재고는 200벌입니다. 주문 100건 중 15건은 최종 반품, 85건은 구매로 같습니다. 두 벌씩 보내면 회수와 검품 등을 합해 922,500원이 듭니다.',
    calculate: (n) => {
      const bill = 467500 + n * 8500;
      return [
        compare('한 벌씩 보내는', '두 벌씩 보내는', 922500 - bill),
        two('한 벌씩 물류비', bill, '두 벌씩 물류비', 922500),
      ];
    },
  },
  'return-units': {
    label: '묶음 반품 10건 중 코트 수',
    unit: '벌',
    min: 0,
    max: 10,
    step: 1,
    initial: 10,
    note: '묶음에서 한 벌씩 돌아옵니다. 코트는 10만 원, 나머지 티셔츠는 2만 원입니다. 다른 반품을 합친 전체는 늘 30건, 35벌입니다.',
    calculate: (n) => {
      const total = 190 + 8 * n;
      return [
        '환불액 ' + man(total) + '  ·  매출의 ' + pct(total / 10),
        '주문 기준 30%  ·  수량 기준 17.5%  ·  수거와 검품 19만 원',
      ];
    },
  },
  'substitute-item': {
    label: '대체품으로 막을 수 있는 전체 취소',
    unit: '건',
    min: 0,
    max: 30,
    step: 1,
    initial: 20,
    note: '품절 100건에서 대체품을 미리 고른 고객에게 보냅니다. 대체품을 찾는 데 1,200원이 듭니다. 대체하지 않으면 취소 외에는 모두 부분 환불합니다.',
    calculate: (n) => [
      compare('대체품 발송', '기존 환불 처리', 6100 * n - 10000),
      two('대체품 발송 후', 580000, '기존 처리 후', 590000 - 6100 * n),
    ],
  },
  'bike-share-business': {
    label: '할인으로 늘어난 역 출발',
    unit: '건',
    min: 0,
    max: 12,
    step: 2,
    initial: 8,
    note: '역 출발 요금을 1천 원씩 깎습니다. 추가 대여는 07시와 08시에 반씩 늘고, 원래 타려던 4명도 할인받습니다. 트럭은 10대를 옮깁니다.',
    calculate: (n) => {
      const v = 50400 - 4000 + 1400 * n;
      return [
        compare('할인', '트럭', v - 52400),
        two('할인 후', v, '트럭 이용 후', 52400) + '  ·  그대로 두면 50,400원',
      ];
    },
  },
  'yield-chain': {
    label: '마지막 공정 통과율',
    unit: '%',
    min: 80,
    max: 100,
    step: 1,
    initial: 90,
    note: '앞의 두 공정은 각각 90%씩 통과합니다. 1,000개를 여러 번 투입하며 한 번에 드는 비용은 523만 원으로 같습니다.',
    calculate: (n) => {
      const count = (810 * n) / 100;
      return [
        '평균 완제품 ' + num(count) + '개  ·  개당 원가 ' + won(5230000 / count),
        '1,000개 중 810개가 마지막 공정에 들어갑니다. 전체 통과율은 ' + pct(count / 10) + '입니다.',
      ];
    },
  },
  'pottery-studio-business': {
    label: '하루 늦는 작품 하나당 보상금',
    unit: '원',
    min: 0,
    max: 16000,
    step: 500,
    initial: 5000,
    note: '두 팀을 함께 구우면 가마비 6만 원을 아낍니다. 첫 팀의 작품 6개가 모두 완성되고 하루 늦게 발송된다고 봅니다.',
    calculate: (n) => [
      compare('함께 굽는', '따로 굽는', 60000 - 6 * n),
      two('함께 구울 때 총비용', 60000 + 6 * n, '따로 구울 때 총비용', 120000),
    ],
  },
  'slow-tail': {
    label: '보상 없이 약속한 최대 시간',
    unit: '분',
    min: 2,
    max: 12,
    step: 1,
    initial: 5,
    note: '스무 건 중 약속 시간을 초과한 주문에만 2천 원씩 보상합니다. 두 가게 모두 평균 3분이며 처리 시간 분포는 다릅니다.',
    calculate: (n) => {
      const count = (xs: [number, number][]) =>
          xs.reduce((sum, [t, k]) => sum + (t > n ? k : 0), 0),
        a = count([
          [2, 6],
          [3, 10],
          [4, 2],
          [5, 2],
        ]),
        b = count([
          [1, 4],
          [2, 12],
          [6, 2],
          [8, 1],
          [12, 1],
        ]);
      return [
        '초과 주문은 A ' + a + '건, B ' + b + '건입니다',
        two('A 보상액', 2000 * a, 'B 보상액', 2000 * b),
      ];
    },
  },
  'shift-overlap': {
    label: '교대 한 번에 넘길 미결 문의',
    unit: '건',
    min: 1,
    max: 7,
    step: 1,
    initial: 3,
    note: '한 달에 40번, 두 사람이 15분씩 인계하고 뒷 조가 한 건에 2분씩 다시 확인합니다. 문서만 보면 건당 8분입니다. 누락 방지 효과는 뺐습니다.',
    calculate: (n) => {
      const before = (40 * n * 8) / 60,
        after = 20 + (40 * n * 2) / 60;
      return [
        compare('함께 인계하는', '문서만 쓰는', before - after, hours),
        two('문서만', before, '함께 인계', after, (v) => num(Math.round(v * 10) / 10) + '시간') +
          '  ·  추가 급여 월 20만 원',
      ];
    },
  },
  'backlog-days': {
    label: '매일 새로 받는 주문',
    unit: '건',
    min: 10,
    max: 25,
    step: 1,
    initial: 20,
    note: '처음 수선할 주문은 60건입니다. 영업일마다 기존 주문을 15건씩 끝낸 뒤 새 주문을 받고, 열흘 동안 쉬지 않는다고 가정합니다.',
    calculate: (n) => {
      const q = 60 + 10 * (n - 15);
      return [
        '10영업일 뒤 ' + q + '건이 남습니다',
        n === 15
          ? '매일 15건이 들어오고 나가므로 60건을 유지합니다.'
          : '매일 ' + Math.abs(n - 15) + '건씩 ' + (n > 15 ? '늘어납니다.' : '줄어듭니다.'),
      ];
    },
  },
  'linen-service-business': {
    label: '갖고 있는 침구',
    unit: '벌',
    min: 300,
    max: 500,
    step: 10,
    initial: 350,
    note: '5일 오후 객실에 100벌, 공장에 200벌이 묶여 있습니다. 다음 날 아침 객실에 새로 깔 100벌은 창고에서 꺼냅니다.',
    calculate: (n) => [
      n < 400
        ? '6일 아침에 ' + (400 - n) + '벌이 부족합니다'
        : n === 400
          ? '6일 아침 교체분에 딱 맞습니다'
          : '6일 아침 교체 후 ' + (n - 400) + '벌이 남습니다',
      '5일 오후 창고 ' + (n - 300) + '벌  ·  6일 아침 필요량 100벌',
    ],
  },
  'version-control': {
    label: '한 달 발주 수',
    unit: '건',
    min: 1,
    max: 30,
    step: 1,
    initial: 20,
    note: '두 팀 모두 오발주가 없다고 봅니다. 파일을 찾는 데 건당 18분, 기준 문서 방식은 건당 6분과 매달 고정 2시간입니다. 시간당 2만 원으로 환산합니다.',
    calculate: (n) => [
      compare('기준 문서', '개별 사본', 4000 * n - 40000),
      two('개별 사본 비용', 6000 * n, '기준 문서 비용', 40000 + 2000 * n),
    ],
  },
  checkpoint: {
    label: '2차 점검에 쓰는 합계 시간',
    unit: '시간',
    min: 10,
    max: 60,
    step: 1,
    initial: 15,
    note: '소개서 10건에 참여한 모두의 시간을 더합니다. 1차에서 놓친 오류 1건을 2차에서 찾아내면 재작업이 34시간에서 16시간으로 줄어듭니다.',
    calculate: (n) => [
      compare('두 번 점검하는', '한 번만 보는', 18 - n, hours),
      two('1회 전체 작업', 546, '2회 전체 작업', 528 + n, hours),
    ],
  },
  'bulk-purchasing': {
    label: '100상자 중 공동 발주 수량',
    unit: '상자',
    min: 65,
    max: 90,
    step: 1,
    initial: 80,
    note: '나머지는 반드시 긴급 주문 두 번으로 나눕니다. 80상자부터 공동 물량에 10% 할인이 붙고, 부대비용은 공동 31만 원과 긴급 22만 원입니다.',
    calculate: (n) => {
      const cost = 453 - (n >= 80 ? 0.4 * n : 0);
      return [
        compare('공동과 긴급을 섞는', '각자 주문하는', 420 - cost, man),
        two('공동과 긴급 합계', cost, '개별 주문 합계', 420, man),
      ];
    },
  },
  'installation-service-business': {
    label: '사진 한 장을 보는 시간',
    unit: '분',
    min: 1,
    max: 10,
    step: 1,
    initial: 5,
    note: '사진 여섯 장에서 준비가 안 된 한 집을 걸러냅니다. 다섯 집 설치와 이동에 445분이 걸리며 근무 시간은 480분입니다. 사진도 당일에 확인합니다.',
    calculate: (n) => {
      const total = 445 + 6 * n;
      return [
        (total > 480 ? '4건까지 마쳐 387,500원' : '5건을 마쳐 485,500원') + ' 남습니다',
        '5건을 마치려면 ' +
          total +
          '분  ·  마감까지 ' +
          (total > 480 ? total - 480 + '분 초과' : 480 - total + '분 여유'),
      ];
    },
  },
  'case-mix': {
    label: '복잡한 문의 한 건의 기준 시간',
    unit: '분',
    min: 20,
    max: 70,
    step: 1,
    initial: 60,
    note: '쉬운 문의는 10분입니다. 가팀은 쉬운 문의 1,440건과 복잡한 문의 360건, 나팀은 각각 480건과 600건을 처리했습니다.',
    calculate: (n) => {
      const a = 240 + 6 * n,
        b = 80 + 10 * n;
      return [
        a === b
          ? '두 팀의 환산 업무량이 같습니다'
          : (a > b ? '가팀' : '나팀') +
            '의 환산 업무량이 ' +
            hours(Math.abs(a - b)) +
            ' 더 많습니다',
        two('가팀', a, '나팀', b, hours),
      ];
    },
  },
  'dog-grooming-business': {
    label: '90분 미용 한 건의 추가 요금',
    unit: '원',
    min: 0,
    max: 40000,
    step: 1000,
    initial: 20000,
    note: '일반 미용은 60분, 요금 6만 원, 변동비 6천 원입니다. 털이 엉키면 90분이 걸리고 변동비가 1만 1천 원입니다. 고객은 추가 요금에 동의했습니다.',
    calculate: (n) => {
      const v = (49000 + n) / 90;
      return [
        n === 32000
          ? '분당 남는 돈이 같습니다'
          : '긴 미용에서 분당 ' +
            won(Math.abs(v - 900)) +
            (v > 900 ? ' 더 남습니다' : ' 덜 남습니다'),
        two('일반 미용 1분', 900, '긴 미용 1분', v),
      ];
    },
  },
} satisfies Record<string, BusinessExample>;
