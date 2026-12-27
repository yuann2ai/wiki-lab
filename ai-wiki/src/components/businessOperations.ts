import { type BusinessExample, num, won, man, hours, pct, compare, two } from './businessExampleFormat';

export const businessOperations = {
  'pooled-quota': {
    label: '예약팀 발송량',
    unit: '건',
    min: 4000,
    max: 16000,
    step: 200,
    initial: 14000,
    note: '월 2만 건 중 나머지는 안내팀이 보냅니다. 따로 내면 팀당 1만 건까지 5만 원에 초과 건당 10원, 합치면 총 2만 건까지 11만 원입니다.',
    calculate: (n) => {
      const other = 20000 - n;
      const separate = 100000 + Math.abs(n - 10000) * 10;
      return [
        compare('공용', '개별', separate - 110000),
        `안내팀 ${num(other)}건  ·  ${two('개별', separate, '공용', 110000)}`,
      ];
    },
  },
  'rollover-quota': {
    label: '2월 사용량',
    unit: '회',
    min: 20,
    max: 170,
    step: 5,
    initial: 130,
    note: '1월 60회, 3월 90회를 씁니다. 매달 100회에 10만 원, 초과는 회당 2천 원입니다. 이월형은 매달 1만 원 더 내고 전월 잔량을 먼저 씁니다.',
    calculate: (n) => {
      const basic = 300000 + Math.max(0, n - 100) * 2000;
      const carry = 330000 + Math.max(0, n - 140) * 2000;
      const toMarch = Math.min(100, Math.max(0, 140 - n));
      return [
        compare('이월형', '기본형', basic - carry),
        `석 달 합계  ·  ${two('기본형', basic, '이월형', carry)}  ·  3월로 ${toMarch}회 이월`,
      ];
    },
  },
  'revision-rounds': {
    label: '의견 6개를 나눠 받는 횟수',
    unit: '회',
    min: 1,
    max: 6,
    step: 1,
    initial: 6,
    note: '견적은 12만 원입니다. 첫 작업 60분과 의견 6개 반영 60분 외에 매번 검수와 발송에 20분이 듭니다. 인건비는 분당 500원입니다.',
    calculate: (n) => {
      const minutes = 120 + 20 * n;
      const cost = minutes * 500;
      return [
        `인건비를 빼고 ${won(120000 - cost)} 남습니다`,
        `총 ${minutes}분  ·  인건비 ${won(cost)}  ·  2회보다 더 드는 비용 ${won(Math.max(0, cost - 80000))}`,
      ];
    },
  },
  'advance-exchange': {
    label: '먼저 보낸 뒤 회수하지 못한 수량',
    unit: '대',
    min: 0,
    max: 15,
    step: 1,
    initial: 3,
    note: '한 달 100건입니다. 먼저 보내면 건당 보상금 6천 원을 아끼고 2천 원을 더 씁니다. 회수하지 못한 기기는 대당 8만 원을 잃습니다.',
    calculate: (n) => [
      compare('먼저 발송', '회수 후 발송', 400000 - n * 80000),
      two('추가 비용을 뺀 절감액', 400000, '미회수 손실', n * 80000),
    ],
  },
  'returnable-crates': {
    label: '상자 한 개를 쓰는 횟수',
    unit: '회',
    min: 1,
    max: 20,
    step: 1,
    initial: 10,
    note: '상자 하나를 끝까지 돌려 쓰는 경우입니다. 다회용은 구입비 6천 원에 회수와 세척이 매번 400원, 일회용은 한 번에 1천 원입니다.',
    calculate: (n) => {
      const cost = 6000 + 400 * n;
      return [
        compare('다회용', '일회용', 1000 * n - cost),
        `${n}회 합계  ·  ${two('다회용', cost, '일회용', n * 1000)}  ·  다회용 한 번에 약 ${won(cost / n)}`,
      ];
    },
  },
  'travel-zone': {
    label: '고객까지 편도 거리',
    unit: 'km',
    min: 0,
    max: 40,
    step: 1,
    initial: 25,
    note: '부품비를 뺀 수입은 6만 원입니다. 현장 40분, 시속 30km로 왕복하며 이동 중에도 시간당 3만 원을 지급합니다. 운행비는 km당 500원입니다.',
    calculate: (n) => {
      const left = 40000 - 3000 * n;
      return [
        `출장비를 더 받기 전 잔액 ${won(left)}`,
        `왕복 ${4 * n}분  ·  ${two('본전까지 추가', Math.max(0, -left), '편도 10km와 같은 잔액까지 추가', Math.max(0, 10000 - left))}`,
      ];
    },
  },
  'seat-gap': {
    label: '끝자리를 거절하는 첫 팀의 비율',
    unit: '%',
    min: 0,
    max: 100,
    step: 2,
    initial: 40,
    note: '붙은 빈자리 네 개에 2인 팀이 가운데 두 자리를 원합니다. 뒤에 다른 2인 팀이 올 확률은 50%이고 끝자리도 받아들입니다. 한 자리당 1만 원이 남습니다.',
    calculate: (n) => {
      const restricted = (100 - n) * 2 + 50 * 2;
      return [
        compare('끝자리만 허용', '자유 선택', restricted - 200, man),
        `100회 예상 판매량  ·  끝자리만 ${restricted}석  ·  자유 선택 200석`,
      ];
    },
  },
  'cart-lock': {
    label: '늦게 돌아온 손님 1명당 추가 손실',
    unit: '원',
    min: 0,
    max: 40000,
    step: 500,
    initial: 35000,
    note: '마지막 한 개가 남은 상황을 100번 가정합니다. 품절 안내 비용을 뺀 기대액은 3분 잠금 166만 5천 원, 10분 잠금 135만 원입니다. 3분일 때만 늦게 돌아온 10명이 구매 기회를 잃습니다.',
    calculate: (n) => {
      const short = 1665000 - 10 * n;
      return [
        compare('3분 잠금', '10분 잠금', short - 1350000),
        two('3분', short, '10분', 1350000),
      ];
    },
  },
  'gift-address': {
    label: '기한 안에 주소를 입력한 건수',
    unit: '건',
    min: 500,
    max: 800,
    step: 1,
    initial: 680,
    note: '받는 사람이 주소를 적으면 먼저 800건이 결제됩니다. 알림은 800건에 각 100원, 미입력 취소 시 건당 400원이 더 듭니다. 발송하면 건당 5천 원이 남습니다. 기존 방식은 600건을 발송합니다.',
    calculate: (n) => {
      const cancelled = 800 - n;
      const amount = 5000 * n - 80000 - 400 * cancelled;
      return [
        compare('받는 사람 입력', '보내는 사람 입력', amount - 3000000),
        `${cancelled}건 취소  ·  ${two('새 방식', amount, '기존', 3000000)}`,
      ];
    },
  },
  'split-shipping': {
    label: '두 상품을 기다리다 취소하는 주문',
    unit: '건',
    min: 0,
    max: 50,
    step: 1,
    initial: 20,
    note: '100건 중 나눠 보내면 배송 전에 5건이 취소됩니다. 한 번 배송비를 뺀 기여액은 주문당 1만 5천 원, 두 번째 배송비는 완료 건당 3천 원입니다.',
    calculate: (n) => {
      const together = 15000 * (100 - n);
      const split = 95 * 12000;
      return [
        compare('한 번에 배송', '나눠 배송', together - split),
        two('한 번에', together, '나눠서', split),
      ];
    },
  },
  'empty-search': {
    label: '검색 사전 적용 후 결제한 50명 중 반품',
    unit: '명',
    min: 0,
    max: 30,
    step: 1,
    initial: 10,
    note: '검색 결과가 없던 200명 중 원래도 산 20명은 상품을 그대로 씁니다. 새로 만든 용어 사전은 관리비가 5만 원입니다. 완료 건당 6천 원이 남고 반품 건당 4천 원을 잃습니다.',
    calculate: (n) => {
      const revised = 6000 * (50 - n) - 4000 * n - 50000;
      return [
        compare('사전 적용', '기존 검색', revised - 120000),
        `구매 유지 ${50 - n}명  ·  ${two('적용', revised, '기존', 120000)}`,
      ];
    },
  },
  'booking-reminder': {
    label: '미리 취소된 12자리 중 다시 채운 수',
    unit: '석',
    min: 0,
    max: 12,
    step: 1,
    initial: 9,
    note: '문자 발송 전에는 200건 중 170명이 왔습니다. 발송 후에는 원래 불참할 30명 중 8명이 방문하고 12명이 취소합니다. 한 명 방문 시 1만 원이 남고 문자 200건은 총 2만 원입니다.',
    calculate: (n) => [
      `문자 비용을 빼고 ${won((8 + n) * 10000 - 20000)} 더 남습니다`,
      `총 ${178 + n}명 방문  ·  빈자리 ${22 - n}석  ·  취소 후 못 채운 자리 ${12 - n}석`,
    ],
  },
  'parcel-weight': {
    label: '새 상자의 높이',
    unit: 'cm',
    min: 6,
    max: 24,
    step: 1,
    initial: 15,
    note: '가로 40cm, 세로 30cm, 실제 무게 1.8kg입니다. 부피를 5천으로 나눈 값과 실제 무게 중 큰 값을 kg 단위로 올립니다. 첫 2kg은 3천 원, 이후 kg당 500원이고 새 상자는 포장비 500원이 더 듭니다.',
    calculate: (n) => {
      const volume = (40 * 30 * n) / 5000;
      const billed = Math.ceil(Math.max(1.8, volume));
      const cost = 3500 + 500 * (billed - 2);
      return [
        compare('새 상자', '기존 25cm 상자', 5000 - cost),
        `부피 무게 ${num(volume)}kg  ·  청구 ${billed}kg  ·  ${two('새 상자', cost, '기존', 5000)}`,
      ];
    },
  },
  'unique-reach': {
    label: '두 광고를 모두 본 사람',
    unit: '명',
    min: 0,
    max: 600,
    step: 10,
    initial: 300,
    note: '첫 광고는 800명, 두 번째는 600명이 봅니다. 두 번째 광고에서 처음 본 사람만 5% 확률로 주문하고, 건당 1만 원이 남습니다. 추가 광고비는 12만 원입니다.',
    calculate: (n) => {
      const extra = 600 - n;
      return [
        `두 번째 광고의 예상 순효과 ${won(extra * 500 - 120000)}`,
        `총 ${num(800 + extra)}명  ·  새로 본 ${extra}명  ·  추가 주문 기댓값 ${num(extra / 20)}건`,
      ];
    },
  },
  'sales-per-open-day': {
    label: '둘째 달 주말 영업일',
    unit: '일',
    min: 0,
    max: 10,
    step: 1,
    initial: 6,
    note: '첫 달은 28일간 매출 3,600만 원입니다. 둘째 달은 평일 18일에 하루 110만 원, 주말에는 하루 220만 원을 법니다. 매출의 40%에서 월세 900만 원을 뺍니다.',
    calculate: (n) => {
      const sales = 18 * 110 + n * 220;
      return [
        `둘째 달 매출 ${man(sales)}  ·  하루 평균 약 ${man(sales / (18 + n))}`,
        `월세까지 뺀 금액  ·  ${two('첫 달', 540, '둘째 달', sales * 0.4 - 900, man)}`,
      ];
    },
  },
  'lost-slot': {
    label: '취소한 자리를 다시 팔 확률',
    unit: '%',
    min: 0,
    max: 100,
    step: 1,
    initial: 60,
    note: '취소한 손님에게 받은 10만 원을 전액 돌려줍니다. 준비에 쓴 2만 원은 회수할 수 없습니다. 다시 팔면 새 재료 2만 원과 방문 비용 3만 원이 들고 10만 원을 받습니다. 정상 진행 때는 5만 원이 남습니다.',
    calculate: (n) => {
      const expected = -20000 + 50000 * (n / 100);
      return [
        `취소 뒤 예상 손익 ${won(expected)}`,
        `정상 진행보다 ${won(50000 - expected)} 적게 남습니다. 비면 −20,000원, 다시 팔면 30,000원입니다.`,
      ];
    },
  },
  'trim-cost': {
    label: '원물을 손질한 뒤 남는 비율',
    unit: '%',
    min: 50,
    max: 100,
    step: 1,
    initial: 75,
    note: '100접시에 손질한 재료 15kg이 필요합니다. 원물은 손질 인건비까지 kg당 6,900원, 손질품은 kg당 9천 원입니다. 1kg씩 사고 남은 양의 가치는 0원으로 둡니다.',
    calculate: (n) => {
      const kg = Math.ceil(1500 / n);
      const cost = kg * 6900;
      return [
        compare('원물', '손질품', 135000 - cost),
        `원물 ${kg}kg  ·  ${two('직접 손질', cost, '손질품', 135000)}`,
      ];
    },
  },
  'rework-or-scrap': {
    label: '100개 중 수리에 성공한 수량',
    unit: '개',
    min: 0,
    max: 100,
    step: 1,
    initial: 60,
    note: '전부 소재로 팔면 개당 2천 원입니다. 100개 모두 수리를 시도하면 개당 3천 원이 들고 성공한 제품은 8천 원, 실패한 것은 소재로 2천 원을 받습니다. 기존 제작비는 같습니다.',
    calculate: (n) => {
      const recovered = 8000 * n + 2000 * (100 - n) - 300000;
      return [
        compare('수리', '바로 정리', recovered - 200000),
        two('수리비를 뺀 회수액', recovered, '바로 정리', 200000),
      ];
    },
  },
  'common-queue': {
    label: '10명 중 일반 문의를 하는 사람',
    unit: '명',
    min: 0,
    max: 10,
    step: 1,
    initial: 8,
    note: '손님 10명이 동시에 옵니다. 두 직원이 전담할 때는 건당 5분, 한 줄에서 함께 처리할 때는 건당 6분이 걸립니다. 상담을 시작하기까지 기다린 시간을 더합니다.',
    calculate: (n) => {
      const wait = (k: number) => (5 * k * (k - 1)) / 2;
      const separate = wait(n) + wait(10 - n);
      const last = 5 * Math.max(n, 10 - n);
      return [
        `대기 합계  ·  전담 ${separate}분, 공동 120분`,
        `전문 문의 ${10 - n}명  ·  마지막 상담은 전담 ${last}분 뒤, 공동 30분 뒤 끝납니다.`,
      ];
    },
  },
  'setup-sequence': {
    label: '첫 빨강 주문의 지연 비용',
    unit: '원',
    min: 0,
    max: 50000,
    step: 500,
    initial: 20000,
    note: '색을 한 번 바꾸면 7,500원이 듭니다. 흰색을 다 끝내면 전환 1회에 첫 빨강이 늦습니다. 흰색 하나만 먼저 만들면 전환 2회에 지각이 없습니다.',
    calculate: (n) => [
      compare('흰색 먼저 전부', '흰색 하나 먼저', 15000 - (7500 + n)),
      `전환과 지연 비용  ·  ${two('전부', 7500 + n, '하나만', 15000)}  ·  접수순 37,500원`,
    ],
  },
  'sample-inspection': {
    label: '먼저 검사할 수량',
    unit: '세트',
    min: 0,
    max: 100,
    step: 1,
    initial: 10,
    note: '100세트 중 정확히 2세트가 불량입니다. 무작위로 골라 하나라도 찾으면 나머지도 모두 검사합니다. 검사비는 세트당 100원, 놓치면 두 세트 교환비가 총 1만 원입니다.',
    calculate: (n) => {
      const miss = ((100 - n) * (99 - n)) / (100 * 99);
      const cost = 10000 + n * 100 * miss;
      return [
        `둘 다 놓칠 확률 ${pct(100 * miss)}`,
        `예상 총비용 ${won(cost)}  ·  처음부터 전수 검사하면 10,000원입니다.`,
      ];
    },
  },
  'staged-interview': {
    label: '실무 면접 통과 인원',
    unit: '명',
    min: 3,
    max: 20,
    step: 1,
    initial: 8,
    note: '지원자 20명과 30분씩 만납니다. 따로 보면 통과자마다 2차 조율 15분과 팀장 면접 30분이 더 듭니다. 함께 보면 두 면접관 모두가 20명을 만납니다.',
    calculate: (n) => {
      const staged = 600 + 45 * n;
      return [
        `회사 투입 시간  ·  따로 ${num(staged)}분, 함께 1,200분`,
        `따로 볼 때 지원자들의 면접 시간 합계는 ${600 + 30 * n}분, 함께 볼 때는 600분입니다. 대기 시간은 뺐습니다.`,
      ];
    },
  },
  'parallel-work': {
    label: '장소 계약에 걸리는 시간',
    unit: '일',
    min: 1,
    max: 12,
    step: 1,
    initial: 6,
    note: '기획 2일 후 두 사람이 포스터 제작과 장소 계약을 나눠 맡습니다. 포스터는 4일이 걸리고, 두 작업이 다 끝나야 접수 준비 2일을 시작합니다.',
    calculate: (n) => [
      `나란히 하면 ${4 + Math.max(4, n)}일, 차례로 하면 ${8 + n}일`,
      `총 ${8 + n}인일  ·  ${n === 4 ? '두 작업이 같은 날 끝납니다.' : (n > 4 ? '장소 계약' : '포스터 제작') + '이 ' + Math.abs(n - 4) + '일 더 걸립니다.'}`,
    ],
  },
  'duty-fairness': {
    label: '민수가 맡은 붐비는 날',
    unit: '회',
    min: 0,
    max: 4,
    step: 1,
    initial: 4,
    note: '당번은 두 사람 모두 5회입니다. 붐비는 4일은 업무 5시간, 한산한 6일은 2시간입니다. 매번 준비에 1시간씩 더 씁니다.',
    calculate: (n) => {
      const a = 15 + 3 * n;
      const b = 15 + 3 * (4 - n);
      return [
        `준비까지 합한 시간 차이 ${hours(Math.abs(a - b))}`,
        two('민수', a, '수진', b, hours),
      ];
    },
  },
  'rehearsal-room-business': {
    label: '기존 한 팀에 주는 시간 변경 보상',
    unit: '원',
    min: 0,
    max: 25000,
    step: 500,
    initial: 10000,
    note: '두 팀 모두 시간 변경에 동의했습니다. 3시간 한 팀과 1시간 두 팀이 새로 방을 원합니다. 보상 전 추가 기여액은 시간을 모으면 6만 5천 원, 그대로 두면 4만 원입니다.',
    calculate: (n) => {
      const grouped = 65000 - 2 * n;
      return [
        compare('시간 변경', '그대로 두기', grouped - 40000),
        two('보상 후', grouped, '그대로', 40000),
      ];
    },
  },
  'airport-shuttle-business': {
    label: '할인 후 돌아오는 편의 승객',
    unit: '명',
    min: 3,
    max: 10,
    step: 1,
    initial: 6,
    note: '하루 4왕복입니다. 가는 편은 항상 9명, 오는 편은 1만 원에 3명입니다. 오는 편 전원을 6천 원으로 할인합니다. 승객당 1천 원, 왕복당 9만 원이 듭니다.',
    calculate: (n) => {
      const day = 4 * (9 * 9000 + n * 5000 - 90000);
      return [
        compare('할인', '정가 유지', day - 72000),
        `하루 남는 돈  ·  ${two('할인', day, '정가', 72000)}`,
      ];
    },
  },
  'rice-mill-business': {
    label: '더 깎은 백미 1kg의 판매가',
    unit: '원',
    min: 2300,
    max: 3200,
    step: 10,
    initial: 2700,
    note: '벼 1톤에 150만 원입니다. 더 깎으면 백미 650kg, 부산물 150kg이 나옵니다. 부산물은 kg당 500원, 도정비는 23만 원입니다. 기본 방식으로는 10만 원이 남습니다.',
    calculate: (n) => {
      const polished = 650 * n + 150 * 500 - 1500000 - 230000;
      return [
        compare('더 깎기', '기본 도정', polished - 100000),
        two('더 깎은 뒤', polished, '기본', 100000),
      ];
    },
  },
  'parcel-locker-business': {
    label: '입고 한 건당 알림비',
    unit: '원',
    min: 0,
    max: 300,
    step: 1,
    initial: 100,
    note: '40칸에 매일 아침 32건을 넣으려 합니다. 5일간 알림 없이 137건, 당일 수령이 늘어나면 160건을 받습니다. 건당 1천 원이 남고 알림비는 받은 160건 모두에 듭니다.',
    calculate: (n) => {
      const after = 160 * (1000 - n);
      return [
        compare('알림 발송', '알림 생략', after - 137000),
        `5일 합계  ·  ${two('발송', after, '생략', 137000)}`,
      ];
    },
  },
  'custom-cake-business': {
    label: '하루 기본 케이크 주문 수',
    unit: '개',
    min: 0,
    max: 14,
    step: 1,
    initial: 6,
    note: '장식 시간은 360분입니다. 기본은 30분에 2만 원, 사진은 60분에 3만 5천 원이 남습니다. 사진 주문은 6개까지 있고, 추가 확인 시간은 없습니다. 주문을 받기 전에 조합을 정합니다.',
    calculate: (n) => {
      let best = { regular: 0, photo: 0, amount: 0 };
      for (let photo = 0; photo <= 6; photo++) {
        const regular = Math.min(n, (360 - 60 * photo) / 30);
        const amount = regular * 20000 + photo * 35000;
        if (amount > best.amount) best = { regular, photo, amount };
      }
      return [
        `최대 기여액 ${won(best.amount)}`,
        `기본 ${best.regular}개와 사진 ${best.photo}개  ·  미수락 기본 주문 ${n - best.regular}개`,
      ];
    },
  },
  'climbing-gym-business': {
    label: '매달 방문하는 횟수',
    unit: '회',
    min: 1,
    max: 26,
    step: 1,
    initial: 16,
    note: '매달 같은 횟수로 5개월 다닙니다. 10회권은 12만 원이고 남은 횟수는 계속 쓸 수 있습니다. 자유 이용권은 월 15만 원입니다. 지금까지 결제한 금액만 비교합니다.',
    calculate: (n) => {
      const packs = Math.ceil((5 * n) / 10);
      const paid = 120000 * packs;
      return [
        compare('10회권', '자유 이용권', 750000 - paid),
        `${two('10회권 ' + packs + '장', paid, '자유 이용권', 750000)}  ·  남은 횟수 ${10 * packs - 5 * n}회`,
      ];
    },
  },
} satisfies Record<string, BusinessExample>;
