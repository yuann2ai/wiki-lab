import { type BusinessExample, type BusinessComparison, num, won, man, pct, compare, two } from './businessExampleFormat';
import { tradeoffs, tradeoffComparisons } from './businessTradeoffs';

export type { BusinessComparison } from './businessExampleFormat';

export const businessDecisions = {
  ...tradeoffs,
  'api-retry': {
    label: '한 달 동안 다시 보낸 요청',
    unit: '회',
    min: 0,
    max: 5000,
    step: 100,
    initial: 3000,
    note: '주문 1만 건이 모두 성공합니다. A는 요청마다 4원, B는 같은 주문 번호로 몇 번을 보내도 첫 성공에만 5원을 받습니다.',
    calculate: (n) => {
      const calls = 10000 + n;
      const perCall = calls * 4;
      const perOrder = 10000 * 5;
      return [
        compare('호출당 과금', '주문당 과금', perOrder - perCall),
        `총 ${num(calls)}회 호출  ·  ${two('A', perCall, 'B', perOrder)}`,
      ];
    },
  },
  'burst-billing': {
    label: '속도가 높았던 구간 수',
    unit: '개',
    min: 0,
    max: 12,
    step: 1,
    initial: 6,
    note: '한 달 100구간 중 행사 때는 80Mbps, 나머지는 10Mbps입니다. 높은 값 다섯 개를 빼고 남은 최댓값에 1Mbps당 1만 원을 내거나, 정액 40만 원을 냅니다.',
    calculate: (n) => {
      const rate = n > 5 ? 80 : 10;
      return [
        compare('구간 요금제', '정액제', 40 - rate, man),
        `과금 속도 ${rate}Mbps  ·  ${two('구간 요금', rate, '정액', 40, man)}`,
      ];
    },
  },
  'remote-diagnosis': {
    label: '영상으로 해결한 건수',
    unit: '건',
    min: 0,
    max: 100,
    step: 1,
    initial: 30,
    note: '100건을 모두 방문하면 건당 6만 원입니다. 영상 확인은 건당 1만 2천 원이고 해결하지 못하면 방문비와 지연 보상 1만 원이 더 듭니다.',
    calculate: (n) => {
      const visits = 100 - n;
      const cost = 120 + visits * 7;
      return [
        compare('영상 먼저', '즉시 방문', 600 - cost, man),
        `영상 후 방문 ${visits}건  ·  ${two('보상 포함', cost, '즉시 방문', 600, man)}`,
      ];
    },
  },
  'supplied-material': {
    label: '검사를 통과한 원단 길이',
    unit: 'm',
    min: 90,
    max: 110,
    step: 1,
    initial: 105,
    note: '110m 중 부족한 원단은 1m에 1만 원씩 사서 보충합니다. 고객 원단 검사비는 10만 원입니다. 기존 견적 250만 원에서 얼마까지 깎아도 같은 금액이 남을까요?',
    calculate: (n) => {
      const extra = 110 - n;
      const discount = 110 - extra - 10;
      return [
        `남는 돈을 유지하는 할인 한도는 ${man(discount)}입니다`,
        `보충 ${extra}m  ·  견적 ${man(250 - discount)}  ·  100만 원 할인 시 기존 대비 ${man(discount - 100)}`,
      ];
    },
  },
  'pilot-credit': {
    label: '도입비를 빼 줄 때의 본계약',
    unit: '건',
    min: 0,
    max: 20,
    step: 1,
    initial: 7,
    note: '20곳이 시험 도입에 50만 원씩 내고 원가는 40만 원입니다. 본계약 한 건에 300만 원이 더 남습니다. 공제 없이 5건을 따낼 때와 계약마다 50만 원을 빼 줄 때를 비교합니다.',
    calculate: (n) => {
      const trial = 20 * (50 - 40);
      const credit = trial + n * (300 - 50);
      const regular = trial + 5 * 300;
      return [
        compare('도입비 공제', '공제 없음', credit - regular, man),
        `시험 도입을 포함해 남는 돈  ·  ${two('공제', credit, '미공제', regular, man)}`,
      ];
    },
  },
  'display-fee': {
    label: '행사 기간의 총판매량',
    unit: '개',
    min: 800,
    max: 1400,
    step: 1,
    initial: 1100,
    note: '평소 800개를 팔아 개당 2천 원이 남습니다. 행사 때는 매대 값 60만 원을 한 번 내거나, 팔린 모든 상품에 개당 500원을 더 냅니다.',
    calculate: (n) => {
      const gain = (n - 800) * 2000;
      const fixed = gain - 600000;
      const variable = gain - n * 500;
      const best = Math.max(0, fixed, variable);
      const choices = ['행사 생략', '고정비', '판매 수수료'].filter((_, i) => [0, fixed, variable][i] === best);
      return [
        choices.length > 1 ? `${choices.join('와 ')}의 결과가 같습니다` : `가장 많이 남는 선택은 ${choices[0]}입니다`,
        `행사 생략 대비  ·  ${two('고정비', fixed, '판매 수수료', variable)}`,
      ];
    },
  },
  'address-check': {
    label: '확인 창에서 구매를 포기한 사람',
    unit: '명',
    min: 0,
    max: 90,
    step: 1,
    initial: 30,
    note: '원래 1천 명이 사고 40건을 다시 배송했습니다. 확인 창을 넣으면 재배송이 10건으로 줄어듭니다. 주문 한 건에 8천 원이 남고 재배송에는 1만 2천 원이 듭니다.',
    calculate: (n) => {
      const saved = (40 - 10) * 12000;
      const lost = n * 8000;
      return [
        compare('배송지 확인', '기존 결제', saved - lost),
        `주문 ${num(1000 - n)}건  ·  ${two('아낀 배송비', saved, '놓친 금액', lost)}`,
      ];
    },
  },
  'size-guide': {
    label: '치수를 묻자 포기한 주문',
    unit: '건',
    min: 0,
    max: 32,
    step: 1,
    initial: 10,
    note: '100건 중 20건이던 반품을 8건으로 줄입니다. 손님이 옷을 가지면 1만 5천 원이 남고, 반품하면 최종적으로 5천 원을 잃습니다.',
    calculate: (n) => {
      const kept = 100 - n - 8;
      const after = kept * 15000 - 8 * 5000;
      const before = 80 * 15000 - 20 * 5000;
      return [
        compare('치수 안내', '기존 결제', after - before),
        `안내 후 구매 확정 ${kept}건  ·  ${two('안내 후', after, '기존', before)}`,
      ];
    },
  },
  'walk-in-quota': {
    label: '예약 없이 찾아온 손님',
    unit: '명',
    min: 0,
    max: 12,
    step: 1,
    initial: 4,
    note: '20자리를 전부 예약으로 받거나 현장에 5자리를 남겨 둡니다. 예약 손님은 모두 옵니다. 예약 한 명은 1만 2천 원, 현장 한 명은 2만 원이 남습니다.',
    calculate: (n) => {
      const inPerson = Math.min(5, n);
      const mixed = 15 * 12000 + inPerson * 20000;
      const booked = 20 * 12000;
      return [
        compare('현장 몫 확보', '전부 예약', mixed - booked),
        `현장 입장 ${inPerson}명, 거절 ${n - inPerson}명  ·  ${two('혼합', mixed, '예약만', booked)}`,
      ];
    },
  },
  'loyalty-expiry': {
    label: '알림 덕분에 더 산 사람',
    unit: '명',
    min: 0,
    max: 60,
    step: 1,
    initial: 30,
    note: '1천 명에게 건당 60원으로 알립니다. 원래 구매자 중 60명이 새로 적립금을 쓰고, 추가 구매자도 전부 씁니다. 한 건에 1만 2천 원이 남던 주문에서 3천 원씩 빼 줍니다.',
    calculate: (n) => {
      const cost = 60 * 3000 + 1000 * 60;
      const gain = n * (12000 - 3000);
      return [
        compare('알림 발송', '발송 생략', gain - cost),
        two('추가 주문에서 남은 돈', gain, '기존 고객 추가 할인과 문자비', cost),
      ];
    },
  },
  'refill-station': {
    label: '한 달에 새로 생긴 리필 주문',
    unit: '회',
    min: 0,
    max: 60,
    step: 1,
    initial: 12,
    note: '기존 손님이 200번 리필해 한 번에 200원씩 덜 남고 설비에 월 6만 원을 씁니다. 새 리필 한 건은 9천 원에서 내용물 4천 원과 처리비 400원을 뺍니다.',
    calculate: (n) => {
      const cost = 60000 + 200 * 200;
      const gain = 4600 * n;
      return [
        compare('리필 도입', '새 병만 판매', gain - cost),
        two('새 주문에서 남은 돈', gain, '전환에 따른 감소액과 설비비', cost),
      ];
    },
  },
  'menu-photo': {
    label: '사진을 보고 새로 온 손님',
    unit: '명',
    min: 0,
    max: 250,
    step: 1,
    initial: 150,
    note: '원래 A 600건, B 400건입니다. 사진에 20만 원을 썼습니다. B 손님 100명과 새 손님이 모두 A를 고릅니다. A는 3천 원, B는 5천 원이 남습니다. 첫 달만 비교합니다.',
    calculate: (n) => {
      const added = n * 3000;
      const shift = 100 * (5000 - 3000);
      return [
        compare('새 사진', '기존 사진', added - shift - 200000),
        `A 주문 ${num(600 + 100 + n)}건, B 주문 300건  ·  ${two('새 손님 몫', added, '메뉴 이동으로 줄어든 돈', shift)}`,
      ];
    },
  },
  'cutting-plan': {
    label: '길이 2m인 조각의 주문량',
    unit: '개',
    min: 0,
    max: 18,
    step: 1,
    initial: 3,
    note: '4m 조각 여섯 개는 꼭 필요합니다. 원재료는 6m 한 줄에 3만 원입니다. 이을 수 없고 자를 때 길이가 줄지 않는다고 봅니다.',
    calculate: (n) => {
      const length = 4 * 6 + 2 * n;
      const bars = 6 + Math.ceil(Math.max(0, n - 6) / 3);
      return [
        `최소 ${bars}줄이 필요해 ${man(3 * bars)}이 듭니다`,
        `합계 ${length}m  ·  길이만 보면 ${Math.ceil(length / 6)}줄  ·  자르고 남는 길이 ${6 * bars - length}m`,
      ];
    },
  },
  'return-cohort': {
    label: '첫 달 주문 중 다음 달에 반품한 수',
    unit: '건',
    min: 0,
    max: 100,
    step: 1,
    initial: 80,
    note: '1월 주문 1천 건의 최종 반품은 100건입니다. 2월 주문 400건의 반품은 2월과 3월에 20건씩입니다. 1월분이 늦게 들어오면 어떤 비율이 바뀔까요?',
    calculate: (n) => {
      const received = n + 20;
      return [
        two('2월 접수분을 2월 주문으로 나눈 값', received / 4, '2월 주문의 실제 반품률', 10, pct),
        `2월 창고에 들어온 ${received}건 중 ${n}건은 1월 주문입니다.`,
      ];
    },
  },
  'round-trip-speed': {
    label: '돌아올 때 속력',
    unit: 'km/h',
    min: 20,
    max: 80,
    step: 1,
    initial: 30,
    note: '편도 60km입니다. 갈 때는 시속 60km로 달리고 한 번 왕복할 때 상하차에 30분을 씁니다. 8시간 안에 마친 왕복 한 번당 12만 원이 남습니다.',
    calculate: (n) => {
      const minutes = 60 + (60 * 60) / n + 30;
      const trips = Math.floor(480 / minutes);
      const speed = 120 / (1 + 60 / n);
      return [
        `하루 ${trips}회 왕복해 ${man(trips * 12)}이 남습니다`,
        `이동 평균 시속 ${num(speed)}km  ·  상하차 포함 왕복 ${num(minutes)}분  ·  남는 시간 ${num(480 - trips * minutes)}분`,
      ];
    },
  },
  'float-stock': {
    label: '두 지점이 함께 바쁜 날',
    unit: '일',
    min: 0,
    max: 10,
    step: 1,
    initial: 4,
    note: '20일 중 함께 한산한 날도 같은 수만큼 둡니다. 지점마다 60개씩 두던 물건을 합쳐 100개만 유지하면 하루 3만 원을 아낍니다. 배송은 판매당 200원 더 들고 놓친 주문은 개당 3천 원이 줄어듭니다.',
    calculate: (n) => {
      const missed = 20 * n;
      const delivery = (2000 - missed) * 200;
      const lost = missed * 3000;
      return [
        compare('공동 보관', '지점별 보관', 20 * 30000 - delivery - lost),
        `공동 보관 시 놓친 주문 ${missed}개  ·  ${two('추가 배송비', delivery, '놓친 금액', lost)}`,
      ];
    },
  },
  'paid-capacity': {
    label: '빈 시간 중 유료 업무로 채운 시간',
    unit: '시간',
    min: 0,
    max: 40,
    step: 1,
    initial: 0,
    note: '두 사람이 월 320시간 중 200시간을 청구합니다. 내부 업무는 80시간입니다. 시간당 4만 5천 원을 받고 월비용 960만 원은 그대로 둡니다.',
    calculate: (n) => {
      const paid = 200 + n;
      const revenue = paid * 45000;
      return [
        `월 매출에서 비용을 빼면 ${won(revenue - 9600000)}입니다`,
        `청구 ${paid}시간  ·  매출 ${won(revenue)}  ·  청구 시간당 원가 약 ${won(9600000 / paid)}`,
      ];
    },
  },
  'two-sided-fee': {
    label: '양쪽에 수수료를 받을 때 성사 건수',
    unit: '건',
    min: 500,
    max: 1000,
    step: 1,
    initial: 800,
    note: '5만 원 거래에서 판매자에게만 8%를 받으면 1천 건이 성사됩니다. 판매자 6%와 구매자 4%로 나누어 받을 때와 비교합니다. 처리비는 성사 건당 1천 원입니다.',
    calculate: (n) => {
      const single = 1000 * (4000 - 1000);
      const both = n * (5000 - 1000);
      return [
        compare('양쪽 부담', '판매자만 부담', both - single),
        `처리비를 빼고 남는 돈  ·  ${two('양쪽', both, '판매자만', single)}`,
      ];
    },
  },
  'callback': {
    label: '다시 건 전화를 받은 손님',
    unit: '명',
    min: 0,
    max: 30,
    step: 1,
    initial: 20,
    note: '기다리다 끊은 30명에게 한 번씩 겁니다. 발신마다 1분, 연결되면 5분이 더 듭니다. 추가 해결 한 건의 가치는 3천 원이고 여유 120분을 넘기면 분당 800원이 듭니다.',
    calculate: (n) => {
      const minutes = 30 + n * 5;
      const over = Math.max(0, minutes - 120);
      return [
        `다시 걸어 얻는 순가치는 ${won(n * 3000 - over * 800)}입니다`,
        `투입 ${minutes}분  ·  초과 ${over}분  ·  초과 비용 ${won(over * 800)}`,
      ];
    },
  },
  'standard-parts': {
    label: '한 달에 만드는 A 제품',
    unit: '개',
    min: 0,
    max: 10000,
    step: 100,
    initial: 6000,
    note: '월 1만 개 중 나머지는 B입니다. 전용 나사는 A 50원, B 90원에 관리비 월 25만 원입니다. 공용은 개당 85원에 월 10만 원입니다. 최초 시험비는 뺍니다.',
    calculate: (n) => {
      const special = 50 * n + 90 * (10000 - n) + 250000;
      const shared = 85 * 10000 + 100000;
      return [
        compare('공용', '전용', special - shared),
        `B ${num(10000 - n)}개  ·  ${two('전용 월비용', special, '공용 월비용', shared)}`,
      ];
    },
  },
  'error-proofing': {
    label: '틀을 도입한 뒤 월 조립 오류',
    unit: '개',
    min: 0,
    max: 40,
    step: 1,
    initial: 4,
    note: '기존에는 월 40개를 개당 5천 원에 고칩니다. 새 틀은 월 2천 개에 각각 6초를 더 씁니다. 초당 5원으로 시간을 평가해 제작비 60만 원을 언제 회수할지 봅니다.',
    calculate: (n) => {
      const saved = (40 - n) * 5000;
      const benefit = saved - 2000 * 6 * 5;
      return [
        benefit > 0 ? `${num(Math.ceil(600000 / benefit))}개월째에 제작비를 회수합니다` : '이 조건으로는 제작비를 회수할 수 없습니다',
        two('월 수리비 절감', saved, '추가 시간까지 반영한 월 효과', benefit),
      ];
    },
  },
  'stop-the-line': {
    label: '신호가 실제 오류일 확률',
    unit: '%',
    min: 0,
    max: 100,
    step: 1,
    initial: 40,
    note: '종이 인쇄 색상을 지금 점검하면 10분간 분당 4천 원을 놓칩니다. 휴식까지 기다리면 실제 오류일 때만 60장을 장당 2천 원에 다시 만듭니다.',
    calculate: (n) => {
      const pause = 10 * 4000;
      const expected = 60 * 2000 * n / 100;
      return [
        compare('즉시 점검', '휴식 중 점검', expected - pause),
        `신호 한 번당 평균 비용  ·  ${two('즉시', pause, '휴식 중', expected)}`,
      ];
    },
  },
  'reopen-rate': {
    label: '짧게 답한 뒤 다시 접수된 문의',
    unit: '건',
    min: 0,
    max: 60,
    step: 1,
    initial: 30,
    note: '처음 문의 100건은 짧게 답하면 건당 4분이 듭니다. 자세히 답하면 건당 6분이 들고 5건이 다시 열립니다. 다시 열린 건에는 어느 쪽이든 10분을 더 씁니다.',
    calculate: (n) => {
      const brief = 100 * 4 + n * 10;
      const full = 100 * 6 + 5 * 10;
      return [
        compare('짧은 답', '자세한 답', full - brief, (v) => num(v) + '분'),
        `짧은 답 ${100 + n}회 처리에 ${num(brief)}분  ·  자세한 답 105회 처리에 ${full}분`,
      ];
    },
  },
  'spare-machine': {
    label: '한 달에 두 곳이 동시에 고장 난 횟수',
    unit: '회',
    min: 0,
    max: 8,
    step: 1,
    initial: 2,
    note: '세 곳에 한 대씩 두면 월 36만 원입니다. 공동 한 대는 월 12만 원입니다. 단독 고장 9건에 운반 손실이 건당 1만 원씩 들고, 동시 고장 한 쌍마다 7만 원이 더 듭니다.',
    calculate: (n) => {
      const shared = 12 + 9 + 7 * n;
      return [
        compare('공동 한 대', '각자 한 대', 36 - shared, man),
        `고장 총 ${9 + 2 * n}건  ·  ${two('공동 비용', shared, '개별 비용', 36, man)}`,
      ];
    },
  },
  'escape-room-business': {
    label: '보조 인력을 쓸 때의 정리 시간',
    unit: '분',
    min: 4,
    max: 20,
    step: 1,
    initial: 10,
    note: '600분 동안 9팀이 신청합니다. 한 팀이 60분 놀고 매번 20분씩 정리하면 7팀을 받습니다. 팀당 4만 원이 남고 보조 인력은 하루 5만 원입니다. 마지막 정리도 마쳐야 합니다.',
    calculate: (n) => {
      const teams = Math.min(9, Math.floor(600 / (60 + n)));
      const after = teams * 4 - 5;
      return [
        compare('보조 인력 투입', '기존 운영', after - 28, man),
        `보조 인력 투입 시 ${teams}팀, ${600 - teams * (60 + n)}분 남음  ·  ${two('투입', after, '기존', 28, man)}`,
      ];
    },
  },
  'recording-studio-business': {
    label: '외부에 맡기는 편집 한 건의 가격',
    unit: '만 원',
    min: 5,
    max: 20,
    step: 1,
    initial: 9,
    note: '월 20건 중 자체 편집으로 12건을 마칩니다. 한 건에 15만 원이 남습니다. 남은 녹음 시간에 8건을 더 받아 그 편집을 모두 맡겼을 때와 비교합니다.',
    calculate: (n) => {
      const own = 12 * 15;
      const withVendor = own + 8 * (15 - n);
      return [
        compare('외주 병행', '자체 편집만', withVendor - own, man),
        `기존 고정비를 빼기 전  ·  ${two('외주 병행', withVendor, '자체 편집만', own, man)}`,
      ];
    },
  },
  'side-dish-business': {
    label: '마감 할인으로 팔리는 총수량',
    unit: '팩',
    min: 0,
    max: 40,
    step: 1,
    initial: 20,
    note: '남은 40팩을 정가 5천 원으로 두면 12팩이 팔립니다. 전부 3천 원으로 낮출 때와 비교합니다. 폐기비는 팩당 500원이고 이미 쓴 제조비는 비교에서 제외합니다.',
    calculate: (n) => {
      const full = 12 * 5000 - (40 - 12) * 500;
      const reduced = n * 3000 - (40 - n) * 500;
      return [
        compare('마감 할인', '정가 유지', reduced - full),
        `할인 시 ${40 - n}팩 폐기  ·  폐기비를 뺀 금액  ·  ${two('할인', reduced, '정가', full)}`,
      ];
    },
  },
  'umbrella-rental-business': {
    label: '점심에 학교에서 역으로 옮긴 우산',
    unit: '개',
    min: 0,
    max: 50,
    step: 1,
    initial: 30,
    note: '오전 대여 90건 뒤 역에 10개, 학교에 110개가 있습니다. 오후 수요는 각각 60개와 80개입니다. 건당 2천 원이 남습니다. 옮길 때만 기본 2만 원과 개당 300원을 냅니다.',
    calculate: (n) => {
      const trips = 90 + Math.min(60, 10 + n) + Math.min(80, 110 - n);
      const fee = n === 0 ? 0 : 20000 + 300 * n;
      return [
        `옮기지 않을 때와의 차이는 ${won((trips - 180) * 2000 - fee)}입니다`,
        `하루 대여 ${trips}건  ·  ${two('운반비', fee, '운반 후 남은 돈', trips * 2000 - fee)}`,
      ];
    },
  },
  'coffee-roastery-business': {
    label: '강하게 볶을 때 줄어드는 무게 비율',
    unit: '%',
    min: 15,
    max: 30,
    step: 1,
    initial: 20,
    note: '10kg을 볶아 200g씩 팝니다. 중배전은 42봉을 5천 원씩, 강배전은 완성된 봉지만 5,300원씩 팝니다. 포장비는 봉당 500원이고 생두와 가동비는 합쳐 12만 원입니다.',
    calculate: (n) => {
      const grams = 10000 - n * 100;
      const bags = Math.floor(grams / 200);
      const dark = bags * (5300 - 500) - 120000;
      const medium = 42 * (5000 - 500) - 120000;
      return [
        compare('강배전', '중배전', dark - medium),
        `강배전 ${bags}봉, 잔량 ${grams % 200}g  ·  ${two('강배전', dark, '중배전', medium)}`,
      ];
    },
  },
  'event-booth-business': {
    label: '일정이 겹치지 않는 연간 행사',
    unit: '회',
    min: 1,
    max: 16,
    step: 1,
    initial: 7,
    note: '한 해 동안 부스를 매번 만들고 버리면 회당 90만 원입니다. 재사용하면 첫 구입 300만 원, 연 보관 60만 원에 회당 30만 원이 듭니다. 연말에 남는 가치는 0원으로 둡니다.',
    calculate: (n) => {
      const build = 90 * n;
      const reuse = 300 + 60 + 30 * n;
      return [
        compare('재사용', '매번 제작', build - reuse, man),
        two('재사용 총비용', reuse, '일회용 총비용', build, man),
      ];
    },
  },
} satisfies Record<string, BusinessExample>;

export const businessComparisons = {
  ...tradeoffComparisons,
  'api-retry': {
    question: '주문 수가 같아도 더 싼 계약이 바뀔까요?',
    choices: [2400, 2600],
    answer: '재시도 2,500회에서 두 계약은 5만 원으로 같습니다. 100회 덜 부르면 A가 400원 싸고, 100회 더 부르면 B가 400원 쌉니다.',
  },
  'burst-billing': {
    question: '행사 구간이 하나 더 생기면 얼마가 뛸까요?',
    choices: [5, 6],
    answer: '다섯 개까지는 높은 값이 모두 빠집니다. 여섯 번째 값이 남는 순간 구간 요금이 10만 원에서 80만 원으로 뛰어 정액제가 40만 원 저렴해집니다.',
  },
  'remote-diagnosis': {
    question: '방문 한 건을 더 줄이면 보상까지 감당할 수 있을까요?',
    choices: [31, 32],
    answer: '영상으로 한 건 더 해결하면 방문비와 보상 7만 원이 함께 줄어듭니다. 31건일 때는 바로 방문하는 편이 3만 원 싸고, 32건일 때는 영상부터 보는 편이 4만 원 쌉니다.',
  },
  'supplied-material': {
    question: '원단이 1m만 모자라도 100만 원을 깎아 줄 수 있을까요?',
    choices: [109, 110],
    answer: '검사에 이미 10만 원이 듭니다. 보충할 원단이 1m면 할인 한도는 99만 원입니다. 110m 전부를 쓸 수 있어야 100만 원을 깎고도 기존과 같은 돈이 남습니다.',
  },
  'pilot-credit': {
    question: '계약 한 건만 더 따내도 공제한 값을 벌 수 있을까요?',
    choices: [6, 7],
    answer: '공제를 안 할 때보다 계약이 한 건 늘어 6건이 되면 300만 원이 더 남지만 여섯 곳에 총 300만 원을 돌려줍니다. 일곱 번째 계약에서 250만 원이 더 남습니다.',
  },
  'display-fee': {
    question: '매대를 빌리는 편이 더 싸지는 첫 수량은 얼마일까요?',
    choices: [1200, 1201],
    answer: '1,200개에 500원씩 내면 60만 원입니다. 여기서 한 개 더 팔면 판매 수수료만 500원 늘어 고정비가 그만큼 저렴합니다.',
  },
  'address-check': {
    question: '재배송을 30건 줄이면 주문 몇 건까지 놓쳐도 될까요?',
    choices: [45, 46],
    answer: '아낀 36만 원은 주문 45건에서 남을 돈과 같습니다. 46번째 손님이 나가는 순간 확인 창을 넣기 전보다 8천 원 덜 남습니다.',
  },
  'size-guide': {
    question: '반품이 12건 줄었는데 주문 16건이 사라져도 괜찮을까요?',
    choices: [16, 17],
    answer: '반품 대신 옷을 가지면 5천 원 손실이 1만 5천 원 기여로 바뀝니다. 12건의 차이 24만 원이 주문 16건의 몫과 같고, 17건을 놓치면 1만 5천 원이 모자랍니다.',
  },
  'walk-in-quota': {
    question: '다섯 자리를 비워 두고 네 명만 받아도 될까요?',
    choices: [3, 4],
    answer: '예약 다섯 명이 남기는 6만 원은 현장 세 명으로 채울 수 있습니다. 네 명이 오면 한 자리가 비어도 전부 예약으로 찼을 때보다 2만 원 더 남습니다.',
  },
  'loyalty-expiry': {
    question: '추가 주문이 몇 건 들어와야 문자값과 할인액을 메울까요?',
    choices: [26, 27],
    answer: '기존 고객 추가 할인과 발송비가 24만 원입니다. 새로 산 한 명당 9천 원이 남아 26명에서는 6천 원이 부족하고 27명에서는 3천 원이 더 남습니다.',
  },
  'refill-station': {
    question: '리필 설비를 들인 뒤 언제부터 더 남을까요?',
    choices: [21, 22],
    answer: '기존 판매가 리필로 바뀌어 줄어든 4만 원과 설비비 6만 원을 메워야 합니다. 새 리필이 21회면 3,400원이 부족하고 22회면 1,200원이 더 남습니다.',
  },
  'menu-photo': {
    question: 'A 주문이 233건 늘어나면 사진값을 건졌을까요?',
    choices: [133, 134],
    answer: '100건은 원래 B를 사려던 손님입니다. 그만큼 메뉴 이동으로 20만 원이 줄고 사진값도 20만 원입니다. 새 손님 133명으로는 1천 원이 모자라고 134명부터 2천 원 더 남습니다.',
  },
  'cutting-plan': {
    question: '짧은 조각 한 개 때문에 원재료 한 줄을 더 사야 할까요?',
    choices: [6, 7],
    answer: '긴 조각 여섯 개를 자르면 2m씩 여섯 군데가 빕니다. 일곱 번째 짧은 조각부터 새 줄을 사야 해서 3만 원이 더 듭니다.',
  },
  'return-cohort': {
    question: '두 비율이 같아 보이면 계산법도 맞을까요?',
    choices: [20, 80],
    answer: '1월분 20건이 넘어오면 2월 접수도 40건이라 두 비율이 우연히 10%로 같습니다. 80건이 넘어오면 접수 기준만 25%로 뜁니다.',
  },
  'round-trip-speed': {
    question: '시속 1km 차이가 운행 한 번을 바꿀까요?',
    choices: [51, 52],
    answer: '세 번 왕복하려면 한 번에 160분 안에 마쳐야 합니다. 상하차와 가는 길을 빼면 오는 길에 쓸 수 있는 시간은 70분입니다. 시속 52km부터 세 번이 가능합니다.',
  },
  'float-stock': {
    question: '두 지점이 함께 바쁜 날이 하루 늘면 얼마나 달라질까요?',
    choices: [3, 4],
    answer: '함께 바쁜 날과 한산한 날이 한 쌍 늘면 20개를 덜 팔아 6만 원이 줄고 배송비 4천 원을 아낍니다. 공동 보관이 3만 2천 원 유리하던 차이가 2만 4천 원 불리하게 바뀝니다.',
  },
  'paid-capacity': {
    question: '한 시간을 더 청구하면 이번 달 비용을 채울 수 있을까요?',
    choices: [13, 14],
    answer: '원래 모자라는 60만 원을 채우려면 시간당 4만 5천 원으로 13시간을 팔아도 1만 5천 원이 부족합니다. 14시간을 더 팔면 3만 원이 남습니다.',
  },
  'two-sided-fee': {
    question: '거래가 줄어도 양쪽에서 받는 편이 더 나을까요?',
    choices: [750, 751],
    answer: '판매자만 내면 한 건당 3천 원이 남아 1천 건에 300만 원입니다. 양쪽이 내면 한 건당 4천 원이 남아 750건에서 같고 751건부터 4천 원 차이가 납니다.',
  },
  'callback': {
    question: '전화를 더 많이 받으면 순가치도 커질까요?',
    choices: [18, 30],
    answer: '18명이 받으면 여유 120분을 딱 채웁니다. 그 뒤 한 명마다 3천 원의 가치를 얻고 4천 원을 더 써서 30명이 받으면 순가치가 1만 2천 원 줄어듭니다.',
  },
  'standard-parts': {
    question: '제품 구성이 조금 바뀌어도 같은 나사가 쌀까요?',
    choices: [4900, 5100],
    answer: 'A가 5천 개면 두 안의 월비용이 같습니다. A로 100개 옮길 때마다 전용 나사값만 4천 원 줄어듭니다. 4,900개면 공용이, 5,100개면 전용이 4천 원씩 저렴합니다.',
  },
  'error-proofing': {
    question: '오류가 네 개 더 남으면 회수가 몇 달 늦어질까요?',
    choices: [4, 8],
    answer: '틀을 쓰는 시간 가치는 매달 6만 원입니다. 수리비 절감에서 이 값을 빼면 월 효과는 12만 원에서 10만 원으로 줄어듭니다. 60만 원을 회수하는 데 한 달이 더 걸립니다.',
  },
  'stop-the-line': {
    question: '오류 경고를 받고 바로 멈출 기준은 어디일까요?',
    choices: [33, 34],
    answer: '실제 오류라면 재작업에 12만 원이 듭니다. 확률이 33%면 기다리는 쪽이 평균 400원 싸고, 34%면 바로 멈추는 쪽이 평균 800원 쌉니다.',
  },
  'reopen-rate': {
    question: '첫 답에서 아낀 200분은 언제 사라질까요?',
    choices: [25, 26],
    answer: '짧게 답해 다시 열린 문의가 25건이면 자세히 답할 때보다 20건 더 돌아옵니다. 그 20건에 200분을 전부 쓰고 한 건 더 열리면 10분이 더 듭니다.',
  },
  'spare-machine': {
    question: '두 곳이 동시에 멈추는 일이 한 번 더 생긴다면요?',
    choices: [2, 3],
    answer: '공동 예비기로 운반하는 한 곳은 1만 원, 기다리는 다른 곳은 6만 원을 놓칩니다. 두 쌍에서 아꼈던 1만 원은 세 쌍이 되면 6만 원의 추가 부담으로 바뀝니다.',
  },
  'escape-room-business': {
    question: '정리가 1분만 길어져도 아홉 번째 팀을 놓칠까요?',
    choices: [6, 7],
    answer: '정리가 6분이면 아홉 팀이 594분에 끝납니다. 7분이면 603분이 필요해 한 팀을 덜 받고, 기존보다 3만 원 더 남던 돈이 1만 원 덜 남게 됩니다.',
  },
  'recording-studio-business': {
    question: '녹음실을 더 채우고도 남는 돈이 줄 수 있을까요?',
    choices: [15, 16],
    answer: '편집을 맡겨 한 건을 더 받을 때의 기여는 15만 원입니다. 그 전부를 편집에 쓰면 차이가 없고, 16만 원을 주면 여덟 건에서 총 8만 원이 덜 남습니다.',
  },
  'side-dish-business': {
    question: '할인 매출이 정가 매출보다 적어도 더 남을 수 있을까요?',
    choices: [18, 19],
    answer: '19팩을 할인 판매하면 매출은 5만 7천 원으로 3천 원 줄지만, 폐기할 물량도 7팩 줄어 3,500원을 아낍니다. 두 효과를 합치면 500원 더 남습니다.',
  },
  'umbrella-rental-business': {
    question: '학교에서 우산을 더 가져오면 역 매출만큼 더 남을까요?',
    choices: [30, 50],
    answer: '30개를 옮기면 학교에 딱 80개가 남습니다. 20개를 더 옮기면 역에서 늘어난 만큼 학교 대여가 줄어 총대여는 같고 운반비만 6천 원 늘어납니다.',
  },
  'coffee-roastery-business': {
    question: '무게가 100g 더 줄면 몇 봉을 덜 팔까요?',
    choices: [20, 21],
    answer: '8kg이면 40봉이지만 7.9kg이면 39봉만 나옵니다. 한 봉에서 남는 4,800원이 빠져 강배전이 3천 원 유리하던 결과가 1,800원 불리하게 바뀝니다.',
  },
  'event-booth-business': {
    question: '일곱 번째 행사에서 새로 아끼는 돈은 얼마일까요?',
    choices: [6, 7],
    answer: '여섯 번이면 양쪽 모두 540만 원입니다. 다음 한 번은 일회용에 90만 원, 재사용에 30만 원이 들어 재사용 쪽이 60만 원 저렴합니다.',
  },
} satisfies Record<keyof typeof businessDecisions, BusinessComparison>;
