import { type BusinessExample, type BusinessComparison, num, won, man, pct, compare, two } from './businessExampleFormat';

export const tradeoffs = {
  'storage-meter': {
    label: '500GB가 자정을 넘긴 날',
    unit: '일',
    min: 0,
    max: 30,
    step: 1,
    initial: 6,
    note: '30일 내내 100GB를 둡니다. 평균 용량 1GB당 100원을 내거나, 600GB까지 한 달 1만 5천 원을 냅니다.',
    calculate: (n) => {
      const avg = 100 + 500 * n / 30;
      const bill = Math.round(avg * 100);
      return [compare('평균 요금제', '정액제', 15000 - bill), '하루 평균 ' + num(avg) + 'GB  ·  ' + two('평균', bill, '정액', 15000)];
    },
  },
  'active-users': {
    label: '이번 달 유료 사용자',
    unit: '명',
    min: 0,
    max: 120,
    step: 1,
    initial: 90,
    note: '등록한 120명에게 한 명당 7천 원을 내거나, 그달 한 번이라도 저장한 사람에게만 한 명당 1만 원을 냅니다.',
    calculate: (n) => {
      const active = n * 10000;
      return [compare('전원 계약', '사용자 계약', active - 840000), two('전원', 840000, '사용자', active)];
    },
  },
  'cache-sharing': {
    label: '사본에서 바로 보낸 비율',
    unit: '%',
    min: 0,
    max: 100,
    step: 1,
    initial: 80,
    note: '한 달 1GB씩 1천 회 봅니다. 직접 보내면 10만 원입니다. 사본 운영비와 최종 전달료는 합쳐 6만 원이고 원본을 읽을 때마다 100원을 더 냅니다.',
    calculate: (n) => {
      const misses = 1000 - n * 10;
      const cost = 60000 + 100 * misses;
      return [compare('사본 이용', '직접 전달', 100000 - cost), '원본 ' + num(misses) + '회  ·  ' + two('사본 총액', cost, '직접', 100000)];
    },
  },
  'weekend-clock': {
    label: '연속 대응으로 주문을 지킨 사건',
    unit: '건',
    min: 0,
    max: 10,
    step: 1,
    initial: 3,
    note: '한 달에 영업시간 계약은 10만 원, 연속 시간 계약은 30만 원입니다. 연속 대응 덕에 실제로 지킨 사건 한 건당 5만 원이 남습니다.',
    calculate: (n) => {
      const saved = n * 5;
      return [compare('연속 시간', '영업시간', saved - 20, man), two('지킨 금액', saved, '추가 비용', 20, man)];
    },
  },
  'usage-floor': {
    label: '이번 달 변환한 사진',
    unit: '건',
    min: 0,
    max: 2000,
    step: 1,
    initial: 600,
    note: '한 건당 100원입니다. 최소 방식은 10만 원과 사용액 중 큰 금액을 내고, 기본료 합산은 10만 원과 사용액을 더합니다.',
    calculate: (n) => {
      const charge = n * 100;
      const floor = Math.max(100000, charge);
      const base = 100000 + charge;
      return [two('최소 방식', floor, '기본료 합산', base), '차이 ' + won(base - floor) + '  ·  최소 방식에서 추가 요금 없이 ' + num(Math.max(0, 1000 - n)) + '건 더 가능'];
    },
  },
  'forecast-lock': {
    label: '예고 여덟 번 중 전량 확정된 횟수',
    unit: '번',
    min: 0,
    max: 8,
    step: 1,
    initial: 6,
    note: '미정인 400개 전부를 매번 미리 만듭니다. 확정되면 120만 원을 아끼고 무산되면 200만 원을 잃습니다. 여덟 번 합계로 비교합니다.',
    calculate: (n) => {
      const saved = 120 * n;
      const lost = 200 * (8 - n);
      return [compare('미리 생산', '확정 뒤 생산', saved - lost, man), two('절약', saved, '손실', lost, man)];
    },
  },
  'video-preview': {
    label: '자동 재생 집단의 구매',
    unit: '건',
    min: 180,
    max: 240,
    step: 1,
    initial: 215,
    note: '각 1만 명이 방문합니다. 눌러서 보는 쪽은 200건 구매합니다. 주문당 2만 원이 남고 자동 재생의 첫 달 추가 비용은 31만 원입니다.',
    calculate: (n) => {
      const result = n * 2 - 35;
      return [compare('자동 재생', '눌러서 재생', result - 396, man), two('자동', result, '눌러서', 396, man) + '  ·  자동 쪽 구매율 ' + pct(n / 100)];
    },
  },
  'color-delay': {
    label: '빨강을 원하는 손님',
    unit: '명',
    min: 0,
    max: 100,
    step: 1,
    initial: 70,
    note: '전체 100명 중 나머지는 파랑을 고릅니다. 미리 50권씩 만들거나 현장에서 100권에 색을 붙입니다. 판매가 5천 원, 공통 준비비 30만 원, 현장 작업비 8만 원입니다.',
    calculate: (n) => {
      const sold = Math.min(50, n) + Math.min(50, 100 - n);
      const preset = sold * 5000 - 300000;
      return [compare('미리 완성', '주문 뒤 완성', preset - 120000), '미리 ' + sold + '권 판매  ·  ' + two('미리', preset, '주문 뒤', 120000)];
    },
  },
  'last-unit': {
    label: '매장 판매 뒤에 결제돼 취소한 건수',
    unit: '건',
    min: 0,
    max: 35,
    step: 1,
    initial: 10,
    note: '매장만 열면 55만 원입니다. 둘 다 열면 매장 35개와 온라인 50개로 총 75만 원이 남고, 뒤늦은 취소 한 건당 1만 원을 씁니다.',
    calculate: (n) => {
      const both = 75 - n;
      return [compare('온라인도 열기', '매장만 운영', both - 55, man), two('두 경로', both, '매장만', 55, man)];
    },
  },
  'delivery-window': {
    label: '시간 지정 배송을 고른 주문',
    unit: '건',
    min: 110,
    max: 200,
    step: 1,
    initial: 151,
    note: '기존 120건에서 배송 후 60만 원이 남습니다. 시간 지정은 주문당 1만 원에서 다섯 건마다 배차비 3만 원을 냅니다. 마지막 차만 덜 찰 수 있습니다.',
    calculate: (n) => {
      const trips = Math.ceil(n / 5);
      const net = n - trips * 3;
      return [compare('시간 지정', '기존 방식', net - 60, man), '배차 ' + trips + '회  ·  ' + two('배송비', trips * 3, '배송 후 잔액', net, man)];
    },
  },
  'open-date': {
    label: '자유권 30명 중 토요일을 고른 사람',
    unit: '명',
    min: 0,
    max: 30,
    step: 1,
    initial: 18,
    note: '자유권의 추가 효과가 최대 21만 원입니다. 토요일은 원래 만석이라 자유권 한 사람마다 일반권으로 남길 1만 2천 원이 줄어듭니다.',
    calculate: (n) => {
      const after = (20 + 100 - n) * 12000 + 30 * 15000;
      return [compare('자유권 도입', '일반권만 판매', after - 1680000), '금요일 ' + (50 - n) + '명  ·  토요일 일반권 ' + (100 - n) + '장  ·  총잔액 ' + won(after)];
    },
  },
  'addon-timing': {
    label: '나중에 제안해서 함께 팔린 지갑',
    unit: '개',
    min: 0,
    max: 60,
    step: 1,
    initial: 22,
    note: '첫 화면은 도장과 지갑으로 200만 원이 남습니다. 나중에 제안하면 도장 220개에서 176만 원, 지갑 하나마다 1만 원이 더 남습니다. 할인 전 가격입니다.',
    calculate: (n) => {
      const net = 176 + n;
      return [compare('나중 제안', '처음 제안', net - 200, man), '동반 구매율 ' + pct(n / 220 * 100) + '  ·  ' + two('나중', net, '처음', 200, man)];
    },
  },
  'peak-overlap': {
    label: '8시에서 10시로 늦출 오븐',
    unit: '대',
    min: 0,
    max: 6,
    step: 1,
    initial: 5,
    note: '매일 같은 일정입니다. 한 대에 1kW씩 옮깁니다. 최고치 1kW당 월 2천 원에, 한 대라도 옮기면 조정비 8천 원이 한 번 붙습니다.',
    calculate: (n) => {
      const peak = Math.max(18 - n, 5 + n, 10);
      const cost = peak * 2000 + (n ? 8000 : 0);
      return [compare('조정한 일정', '8시 집중', 36000 - cost), '최고 ' + peak + 'kW  ·  ' + two('이번 총액', cost, '기존', 36000)];
    },
  },
  'occupied-minutes': {
    label: '추가 손님 여섯 명의 1인당 이용 시간',
    unit: '분',
    min: 0,
    max: 60,
    step: 5,
    initial: 30,
    note: '책상 열 개를 240분 엽니다. 원래 쓴 1,200자리분에 12시 반부터 빈 여섯 자리의 추가 예약만 더합니다. 목표는 60%입니다.',
    calculate: (n) => {
      const used = 1200 + 6 * n;
      const gap = used - 1440;
      return ['하루 이용률 ' + pct(used / 24), num(used) + '자리분 사용  ·  ' + (gap === 0 ? '목표와 같습니다' : '목표보다 ' + num(Math.abs(gap)) + '자리분 ' + (gap < 0 ? '부족합니다' : '많습니다'))];
    },
  },
  'fourteen-days': {
    label: '첫 출금 전에 미리 둔 잔액',
    unit: '만 원',
    min: 0,
    max: 60,
    step: 1,
    initial: 20,
    note: '1월 3일부터 14일마다 30만 원을 냅니다. 매달 1일 출금 전에 65만 원씩 넣습니다. 1월과 8월은 세 번, 나머지 달은 두 번 출금됩니다.',
    calculate: (n) => {
      let balance = n;
      let lowest = n;
      for (let month = 1; month <= 12; month++) {
        balance += 65 - (month === 1 || month === 8 ? 90 : 60);
        lowest = Math.min(lowest, balance);
      }
      return [lowest < 0 ? '처음에 ' + man(-lowest) + ' 더 필요합니다' : '열두 달 출금액을 모두 감당합니다', '계획상 최저 잔액 ' + man(lowest) + '  ·  연간 지출 780만 원'];
    },
  },
  'settlement-hold': {
    label: '이번에 풀린 전월 보류액',
    unit: '만 원',
    min: 0,
    max: 150,
    step: 1,
    initial: 60,
    note: '환불 뒤 900만 원에서 수수료 27만 원과 새 보류액 90만 원을 뺍니다. 전월분이 더 들어오면 외주비 850만 원을 내려고 합니다. 다른 잔액은 없습니다.',
    calculate: (n) => {
      const bank = 900 - 27 - 90 + n;
      const balance = bank - 850;
      return ['입금 ' + man(bank), balance === 0 ? '외주비를 내면 정확히 0원입니다' : '외주비 기준 ' + man(Math.abs(balance)) + (balance < 0 ? ' 부족합니다' : ' 남습니다')];
    },
  },
  'gross-up': {
    label: '고객이 한 번에 결제하는 금액',
    unit: '원',
    min: 103900,
    max: 104300,
    step: 1,
    initial: 104000,
    note: '결제액의 3%를 원 단위로 올리고 1천 원을 더 뺍니다. 10만 원을 받을 수 있는 가장 작은 가격을 찾아보세요.',
    calculate: (n) => {
      const fee = Math.ceil(n * 3 / 100) + 1000;
      const net = n - fee;
      const gap = net - 100000;
      return ['입금 ' + won(net), '총수수료 ' + won(fee) + '  ·  ' + (gap === 0 ? '목표와 같습니다' : '목표보다 ' + won(Math.abs(gap)) + (gap < 0 ? ' 부족합니다' : ' 많습니다'))];
    },
  },
  'downtime-cost': {
    label: '오후 기존 주문을 빼고 남은 여유',
    unit: '건',
    min: 0,
    max: 100,
    step: 1,
    initial: 40,
    note: '평소 100건 중 20건은 전화로 받고 60건은 오후에 다시 옵니다. 놓친 한 건당 1만 원에 별도 대응비 10만 원을 더해 손실을 셉니다.',
    calculate: (n) => {
      const recovered = Math.min(n, 60);
      const lost = 100 - 20 - recovered;
      return ['하루 직접 손실 ' + man(lost + 10), '살린 복귀분 ' + recovered + '건  ·  못 받은 주문 ' + lost + '건  ·  대응비 10만 원 포함'];
    },
  },
  'deadline-order': {
    label: 'A 주문이 한 시간 늦을 때 보상',
    unit: '만 원',
    min: 1,
    max: 6,
    step: 1,
    initial: 3,
    note: '접수 순서는 B와 C에 총 5만 원을 냅니다. 마감 순서는 A가 두 시간, C가 한 시간 늦고 C의 보상은 1만 원입니다.',
    calculate: (n) => {
      const penalty = 2 * n + 1;
      return [compare('접수 순서', '마감 순서', penalty - 5, man), two('접수 순서 보상', 5, '마감 순서 보상', penalty, man)];
    },
  },
  'stock-count': {
    label: '영업 전 점검 시간',
    unit: '분',
    min: 20,
    max: 110,
    step: 1,
    initial: 60,
    note: '가방은 40분에 평균 6만 원, 모자는 30분에 4만 2천 원, 장갑은 30분에 3만 9천 원을 지킵니다. 완전히 끝낼 수 있는 구역만 비교합니다.',
    calculate: (n) => {
      const zones = [['가방', 40, 60000], ['모자', 30, 42000], ['장갑', 30, 39000]] as const;
      let best = { names: '마칠 수 있는 구역 없음', time: 0, saved: 0 };
      for (let mask = 1; mask < 2 ** zones.length; mask++) {
        const selected = zones.filter((_, i) => mask & (1 << i));
        const time = selected.reduce((sum, [, minutes]) => sum + minutes, 0);
        const saved = selected.reduce((sum, [, , value]) => sum + value, 0);
        if (time <= n && saved > best.saved) {
          best = { names: selected.map(([name]) => name).join(' · '), time, saved };
        }
      }
      return [best.names + '  ·  평균 ' + won(best.saved) + ' 절감', '점검 ' + best.time + '분  ·  남는 시간 ' + (n - best.time) + '분'];
    },
  },
  'review-order': {
    label: '전체에서 겉모양 검사로 보류될 수량',
    unit: '개',
    min: 5,
    max: 200,
    step: 1,
    initial: 100,
    note: '상자 1천 개 중 라벨에서 20개가 걸립니다. 라벨은 100원, 겉모양은 400원입니다. 첫 검사에서 걸린 물건은 곧장 재작업으로 보냅니다.',
    calculate: (n) => {
      const label = 1000 * 100 + 980 * 400;
      const appearance = 1000 * 400 + (1000 - n) * 100;
      return [compare('라벨 먼저', '겉모양 먼저', appearance - label), two('라벨 먼저', label, '겉모양 먼저', appearance)];
    },
  },
  'repair-window': {
    label: '두 작업이 실제로 겹치는 시간',
    unit: '분',
    min: 0,
    max: 40,
    step: 1,
    initial: 40,
    note: '한 명이 한날에 차례로 하면 120분에 24만 원을 놓칩니다. 두 사람이 함께하는 시간만큼 중단이 짧아집니다. 분당 2천 원, 추가 섭외비 6만 원입니다.',
    calculate: (n) => {
      const cost = (120 - n) * 2000 + 60000;
      return [compare('두 사람', '한 사람', 240000 - cost), '중단 ' + (120 - n) + '분  ·  ' + two('두 사람 총부담', cost, '한 사람', 240000)];
    },
  },
  'transfer-batch': {
    label: '모든 검사를 마쳐야 할 시간',
    unit: '분',
    min: 35,
    max: 65,
    step: 1,
    initial: 45,
    note: '12개를 같은 크기로 나누는 여섯 가지 안 중 운반비와 지연 비용의 합이 가장 작은 것을 찾습니다. 운반 한 번 800원, 지연 1분에 2천 원입니다.',
    calculate: (n) => {
      const plans = [1, 2, 3, 4, 6, 12].map(size => {
        const finish = size * 2 + 1 + 12 * 3;
        const trips = 12 / size;
        return { size, finish, trips, cost: trips * 800 + Math.max(0, finish - n) * 2000 };
      });
      const best = plans.reduce((a, b) => a.cost <= b.cost ? a : b);
      return [best.size + '개씩 넘기면 ' + won(best.cost) + '에 끝낼 수 있습니다', '운반 ' + best.trips + '회  ·  ' + best.finish + '분에 완료  ·  지연 ' + Math.max(0, best.finish - n) + '분'];
    },
  },
  'skill-routing': {
    label: '주소를 고쳐야 하는 주문',
    unit: '건',
    min: 6,
    max: 18,
    step: 1,
    initial: 8,
    note: '민지는 60분에 주소 6건을 처리합니다. 현수는 15분마다 도면 하나 또는 주소 세 건을 마칩니다. 도면은 네 건까지 있고 한 건에 2만 5천 원, 주소는 1만 원을 지킵니다.',
    calculate: (n) => {
      const options = [0, 1, 2, 3, 4].map(drawings => {
        const addresses = Math.min(n - 6, (4 - drawings) * 3);
        const amount = (6 + addresses) * 10000 + drawings * 25000;
        return { addresses, drawings, amount };
      });
      const plan = options.reduce((a, b) => a.amount > b.amount ? a : b);
      return ['팀이 지킬 수 있는 금액 ' + won(plan.amount), '민지 주소 6건  ·  현수 주소 ' + plan.addresses + '건과 도면 ' + plan.drawings + '건'];
    },
  },
  'cold-storage-business': {
    label: '장기 계약 대신 받을 하루 일반 주문',
    unit: '칸',
    min: 0,
    max: 60,
    step: 1,
    initial: 37,
    note: '60칸 구역만 비교합니다. 장기 고객은 35칸을 쓰고 45칸 값을 냅니다. 한 칸당 하루 200원을 빼면 장기는 총 2만 9천 원, 일반은 칸당 800원이 남습니다.',
    calculate: (n) => {
      const shared = n * 800;
      return [compare('일반 주문', '장기 계약', shared - 29000), two('일반 잔액', shared, '장기 잔액', 29000)];
    },
  },
  'freight-broker-business': {
    label: '11건 중 돌아오는 차를 잡은 횟수',
    unit: '건',
    min: 0,
    max: 11,
    step: 1,
    initial: 7,
    note: '바로 배차하면 매번 5만 원이 남습니다. 차를 찾아보면 추가 수배비까지 빼고 연결 한 건에 10만 원이 남으며 실패 한 건에는 1만 원을 잃습니다.',
    calculate: (n) => {
      const net = n * 10 - (11 - n);
      return [compare('돌아오는 차 수배', '바로 확정', net - 55, man), '대체 차 ' + (11 - n) + '건  ·  ' + two('수배 후', net, '바로 확정', 55, man)];
    },
  },
  'museum-business': {
    label: '긴 관람 120명 중 수신기를 빌린 인원',
    unit: '명',
    min: 0,
    max: 120,
    step: 1,
    initial: 99,
    note: '일반 일정은 210명, 긴 일정은 120명이 오고 한 명당 1만 원이 남습니다. 긴 일정에서 수신기 한 대가 9천 원을 더 남깁니다.',
    calculate: (n) => {
      const extra = n * 9000;
      const net = 1200000 + extra;
      return [compare('긴 관람', '일반 관람', net - 2100000), two('대여 몫', extra, '긴 일정 합계', net)];
    },
  },
  'suit-rental-business': {
    label: '네 주 중 촬영과 겹치는 주',
    unit: '주',
    min: 1,
    max: 4,
    step: 1,
    initial: 2,
    note: '한 주에 촬영 한 건씩 더 받으면 매번 7만 원이 남습니다. 촬영 때마다 4만 원씩 급행비를 내거나, 네 주 동안 한 벌을 15만 원에 더 빌립니다.',
    calculate: (n) => {
      const rush = 3 * n;
      const spare = 7 * n - 15;
      return [compare('급행 손질', '추가 대여', rush - spare, man), two('급행 효과', rush, '추가 대여 효과', spare, man)];
    },
  },
  'print-farm-business': {
    label: '큰 판 100번 중 실패한 횟수',
    unit: '판',
    min: 0,
    max: 90,
    step: 1,
    initial: 25,
    note: '열두 개를 한 판에 놓으면 시도마다 1만 8천 원입니다. 통과 한 판에 주문 한 건이 끝납니다. 네 개씩 나누면 실패 없이 한 주문에 3만 원입니다.',
    calculate: (n) => {
      const completed = 100 - n;
      const mean = 1800000 / completed;
      return [compare('큰 판', '네 개씩', 30000 - mean), '완료 ' + completed + '건  ·  ' + two('큰 판 평균', mean, '네 개씩', 30000)];
    },
  },
  'portrait-studio-business': {
    label: '토요일 오전 신청 인원',
    unit: '명',
    min: 0,
    max: 16,
    step: 1,
    initial: 10,
    note: '촬영과 사진 선택에 각각 10분이 듭니다. 120분 동안 혼자는 최대 6명, 둘은 최대 11명입니다. 한 명당 2만 원이 남고 보조 인력은 총 6만 원입니다.',
    calculate: (n) => {
      const solo = Math.min(n, 6);
      const pair = Math.min(n, 11);
      return [compare('둘이 운영', '혼자 운영', 2 * (pair - solo) - 6, man), two('혼자 ' + solo + '명', 2 * solo, '둘이 ' + pair + '명', 2 * pair - 6, man)];
    },
  },
} satisfies Record<string, BusinessExample>;

export const tradeoffComparisons = {
  'storage-meter': {
    question: '삭제가 하루 늦어지면 정액으로 바꿀 만할까요?',
    choices: [3, 4],
    answer: '사흘이면 평균 150GB로 둘 다 1만 5천 원입니다. 나흘이면 평균 요금이 16,667원이 되어 정액이 1,667원 쌉니다.',
  },
  'active-users': {
    question: '사용자가 한 명 늘면 어떤 계약이 저렴할까요?',
    choices: [84, 85],
    answer: '84명이면 양쪽이 84만 원으로 같습니다. 85명이 되면 사용자 계약에 1만 원이 더 붙습니다.',
  },
  'cache-sharing': {
    question: '적중률이 1%포인트 더 오르면 몇 번을 덜 읽을까요?',
    choices: [60, 61],
    answer: '60%에서는 400번을 읽어 10만 원으로 같습니다. 61%에서는 원본 읽기가 10번 줄어 사본 이용이 1천 원 쌉니다.',
  },
  'weekend-clock': {
    question: '주말 문의 중 다섯 건에서만 주문을 지켰다면요?',
    choices: [4, 5],
    answer: '월 네 건이면 지킨 20만 원과 더 낸 돈이 같습니다. 다섯 건이면 연속 시간 계약이 5만 원 앞섭니다.',
  },
  'usage-floor': {
    question: '1,001번째 사진 한 장은 어느 쪽에 돈이 붙을까요?',
    choices: [1000, 1001],
    answer: '두 방식 모두 100원씩 늘어납니다. 1,000건까지는 최소 방식에만 남는 수량이 있었고 이제 다 썼습니다.',
  },
  'forecast-lock': {
    question: '여덟 번 중 한 번 더 확정되면 절약액만 늘어날까요?',
    choices: [5, 6],
    answer: '다섯 번이면 절약과 손실이 각각 600만 원입니다. 여섯 번이면 손실도 200만 원 줄어 미리 생산한 쪽이 320만 원 앞섭니다.',
  },
  'video-preview': {
    question: '영상을 같은 횟수만큼 틀고 한 건 더 팔면 어떻게 될까요?',
    choices: [215, 216],
    answer: '215건이면 추가로 번 30만 원이 비용보다 1만 원 모자랍니다. 216건이면 32만 원이 생겨 1만 원 더 남습니다.',
  },
  'color-delay': {
    question: '빨강을 찾는 사람이 한 명 늘면 어떤 방식이 유리할까요?',
    choices: [66, 67],
    answer: '66명이면 16권을 더 팔아 현장 작업비와 같습니다. 67명부터는 17권 이상을 더 팔아 주문 뒤 완성이 유리합니다.',
  },
  'last-unit': {
    question: '한 개도 덜 보내지 않았는데 손해로 바뀔 수 있을까요?',
    choices: [20, 21],
    answer: '20건을 취소하면 55만 원으로 같습니다. 발송은 50개 그대로여도 21건째 보상까지 내면 매장만 열 때보다 1만 원 적습니다.',
  },
  'delivery-window': {
    question: '주문 한 건을 더 받았는데 왜 2만 원이 줄까요?',
    choices: [150, 151],
    answer: '150건이면 배차 30회로 60만 원이 남습니다. 151건에서는 1만 원이 더 들어오고 새 배차에 3만 원이 나가 58만 원이 남습니다.',
  },
  'open-date': {
    question: '토요일 총원은 100명 그대로인데도 결과가 달라질까요?',
    choices: [17, 18],
    answer: '자유권 17명이 토요일을 고르면 6천 원이 더 남습니다. 한 명이 더 옮기면 일반권 한 장의 몫이 빠져 6천 원이 모자랍니다.',
  },
  'addon-timing': {
    question: '지갑이 처음의 40개만큼 팔려야 유리할까요?',
    choices: [24, 25],
    answer: '도장이 더 많이 팔려 나중 제안은 지갑 24개만 함께 팔아도 200만 원으로 같습니다. 25개면 1만 원 더 남습니다.',
  },
  'peak-overlap': {
    question: '네 대를 늦출 때와 다섯 대를 늦출 때의 차이는 얼마일까요?',
    choices: [4, 5],
    answer: '네 대를 옮기면 사용료 2만 8천 원에 조정비를 더해 원래와 같습니다. 다섯 대면 조정비까지 내고도 2천 원 덜 냅니다.',
  },
  'occupied-minutes': {
    question: '다섯 분씩 더 머무르면 60%에 닿을까요?',
    choices: [35, 40],
    answer: '35분씩이면 합계 1,410자리분으로 30자리분이 부족합니다. 여섯 명이 각 5분씩 더 머물면 1,440자리분이 되어 60%에 닿습니다.',
  },
  'fourteen-days': {
    question: '1년치 총액을 넣어도 첫 달은 모자랄까요?',
    choices: [24, 25],
    answer: '시작할 때 24만 원을 두면 1월 말에 1만 원이 모자랍니다. 25만 원을 두면 1월 말 0원으로 버티고 연말에 25만 원이 다시 남습니다.',
  },
  'settlement-hold': {
    question: '전월 보류액이 얼마나 풀려야 지급일을 맞출까요?',
    choices: [66, 67],
    answer: '66만 원이 풀리면 입금은 849만 원으로 1만 원 모자랍니다. 67만 원이 풀리면 외주비를 전부 낼 수 있습니다.',
  },
  'gross-up': {
    question: '판매가를 1원 바꾸면 수수료도 오를까요?',
    choices: [104123, 104124],
    answer: '두 가격 모두 총수수료가 4,124원입니다. 104,123원이면 입금액이 99,999원이고 104,124원이면 정확히 10만 원입니다.',
  },
  'downtime-cost': {
    question: '오후에 한 건을 더 만들 수 있으면 손실이 더 줄까요?',
    choices: [60, 61],
    answer: '돌아온 손님은 60명이라 60건부터 추가 여유를 써도 손실은 같습니다. 돌아오지 않은 20건과 대응비 10만 원이 남습니다.',
  },
  'deadline-order': {
    question: '보상 단가를 1만 원 올리면 두 순서의 차이가 얼마일까요?',
    choices: [2, 3],
    answer: '2만 원이면 각 5만 원입니다. 3만 원이면 마감 순서로 할 때 두 시간 늦은 A의 보상만 2만 원 늘어납니다.',
  },
  'stock-count': {
    question: '1분 더 있으면 어떤 구역이 바뀔까요?',
    choices: [69, 70],
    answer: '69분은 모자와 장갑으로 8만 1천 원입니다. 70분이 되면 장갑 대신 가방을 넣어 평균 2만 1천 원을 더 지킵니다.',
  },
  'review-order': {
    question: '겉모양에서 한 개 더 걸리면 어떤 검사 비용이 줄까요?',
    choices: [80, 81],
    answer: '80개면 두 안이 49만 2천 원으로 같습니다. 81개면 겉모양부터 볼 때 뒤의 라벨 검사가 한 번 줄어 100원을 아낍니다.',
  },
  'repair-window': {
    question: '몇 분을 겹쳐야 두 번째 사람을 부른 보람이 있을까요?',
    choices: [30, 31],
    answer: '30분이면 중단을 줄인 값이 추가비 6만 원과 같습니다. 31분을 겹치면 그보다 2천 원 더 아낍니다.',
  },
  'transfer-batch': {
    question: '마감이 1분 늦춰지면 운반 한 번을 아낄까요?',
    choices: [48, 49],
    answer: '48분에는 네 개씩 세 번 운반해 2,400원입니다. 49분에는 여섯 개씩 두 번 운반해도 제시간에 끝나 1,600원입니다.',
  },
  'skill-routing': {
    question: '주소 주문이 한 건 더 오면 도면을 몇 건 맡길까요?',
    choices: [8, 9],
    answer: '여덟 건이면 현수가 도면 네 건을 맡아 팀이 16만 원을 지킵니다. 아홉 건이면 주소 세 건과 도면 세 건을 맡아 16만 5천 원을 지킵니다.',
  },
  'cold-storage-business': {
    question: '매일 일반 주문을 한 칸 더 받을 수 있다면요?',
    choices: [36, 37],
    answer: '36칸이면 일반이 200원 모자랍니다. 37칸이면 2만 9,600원이 남아 장기 계약보다 600원 많습니다.',
  },
  'freight-broker-business': {
    question: '한 번 더 연결하면 수배한 쪽이 얼마만큼 앞설까요?',
    choices: [6, 7],
    answer: '6건이면 둘 다 55만 원입니다. 7건이면 대체 차 한 건이 줄며 수배한 쪽이 66만 원으로 11만 원 앞섭니다.',
  },
  'museum-business': {
    question: '수신기를 100명이 빌리면 관객 90명의 차이를 채울까요?',
    choices: [99, 100],
    answer: '99명이 빌리면 9천 원 부족합니다. 100명이 빌리면 대여에서 90만 원이 생겨 두 일정 모두 210만 원이 남습니다.',
  },
  'suit-rental-business': {
    question: '셋째 주부터 한 벌을 더 빌려야 할까요?',
    choices: [3, 4],
    answer: '세 주에는 급행 손질이 3만 원 유리합니다. 네 주 모두 겹쳐야 급행비 16만 원이 대여료보다 1만 원 커집니다.',
  },
  'print-farm-business': {
    question: '같은 돈을 쓰고 한 판 덜 통과하면 평균이 얼마일까요?',
    choices: [40, 41],
    answer: '40판 실패하면 주문당 3만 원으로 같습니다. 41판 실패하면 180만 원을 59건에 나눠 큰 판의 평균 원가가 약 30,508원이 됩니다.',
  },
  'portrait-studio-business': {
    question: '열 번째 예약이 어느 쪽 결과를 바꿀까요?',
    choices: [9, 10],
    answer: '아홉 명에서 두 안이 12만 원으로 같습니다. 열 번째 예약은 둘이 일할 때만 받을 수 있어 2만 원이 더 남습니다.',
  },
} satisfies Record<keyof typeof tradeoffs, BusinessComparison>;
