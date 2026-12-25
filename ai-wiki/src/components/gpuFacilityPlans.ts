import type { Plan } from './gpuPlans';

const fixed = (value: number) => new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(value);

export const current: Plan = {
  id: 'three-phase-current',
  title: '3상 전류 계산기',
  fields: [
    { name: 'power', label: '사용 전력 (kW)', min: 0.1, max: 5000, step: 0.1, initial: 40 },
    { name: 'voltage', label: '선간전압 (V)', min: 100, max: 1000, step: 1, initial: 380 },
    { name: 'factor', label: '역률', min: 0.5, max: 1, step: 0.01, initial: 0.95 },
    { name: 'breaker', label: '차단기 정격 (A)', min: 1, max: 10000, step: 1, initial: 100 },
    { name: 'share', label: '연속 사용 비율 (%)', min: 50, max: 100, step: 1, initial: 80 },
  ],
  hint: '연속 사용 비율은 차단기 정격 가운데 오래 켜 두는 부하에 쓸 몫입니다. 전압이나 역률만 바꿔 전류를 비교해 보세요.',
  choices: [
    { label: '415 V', set: { voltage: 415 } },
    { label: '역률 0.8', set: { factor: 0.8 } },
    { label: '랙 60 kW', set: { power: 60 } },
  ],
  labels: ['한 상의 전류', '사용 한도까지 여유'],
  note: '세 상에 부하가 똑같이 나뉜다고 가정합니다. 연속 사용 비율은 예시이며 지역 규정과 차단기 사양에 따라 달라집니다. 실제 설계와 시공은 전기 기술자가 확인해야 합니다.',
  calculate({ power, voltage, factor, breaker, share }) {
    const amps = power * 1000 / (Math.sqrt(3) * voltage * factor);
    const limit = breaker * share / 100;
    const spare = limit - amps;
    const over = spare < 0;
    return {
      title: over ? '연속 사용 한도를 넘습니다' : '연속 사용 한도 안에 있습니다',
      missed: over,
      values: [fixed(amps) + ' A', over ? fixed(-spare) + ' A 초과' : fixed(spare) + ' A'],
      bars: [
        { label: '한 상의 전류', value: fixed(amps) + ' A', amount: amps, highlight: true },
        { label: '연속 사용 한도', value: fixed(limit) + ' A', amount: limit },
      ],
      detail: '피상 전력은 ' + fixed(power / factor) + ' kVA입니다.' + (over && amps <= breaker ? ' 차단기 정격보다는 작지만 오래 쓰기로 정한 한도를 넘습니다.' : ''),
    };
  },
};

export const subnet: Plan = {
  id: 'subnet-size',
  title: '서브넷 크기 계산기',
  fields: [
    { name: 'servers', label: '서버 수', min: 1, max: 100000, step: 1, initial: 120 },
    { name: 'each', label: '서버당 주소 수', min: 1, max: 64, step: 1, initial: 2 },
    { name: 'growth', label: '늘어날 여유 (%)', min: 0, max: 300, step: 1, initial: 20 },
    { name: 'reserved', label: '따로 남길 주소 수', min: 0, max: 1000, step: 1, initial: 3 },
  ],
  hint: '게이트웨이처럼 서버가 아닌 장비에 줄 주소는 따로 남길 주소에 넣으세요. 여유 비율을 0으로 바꾸면 서브넷이 얼마나 작아지는지 볼 수 있습니다.',
  choices: [
    { label: '여유 없이', set: { growth: 0 } },
    { label: '서버당 주소 8개', set: { each: 8, growth: 20 } },
    { label: '서버 1,000대', set: { servers: 1000, growth: 20 } },
  ],
  labels: ['가장 작은 서브넷', '장비에 줄 수 있는 주소'],
  note: 'IPv4 서브넷 하나에 모두 넣고 네트워크 주소와 브로드캐스트 주소를 뺀 결과입니다. 랙마다 서브넷을 나누면 랙별로 따로 계산해야 합니다.',
  calculate({ servers, each, growth, reserved }) {
    const base = servers * each;
    // Integer arithmetic first, so 288 does not become 289 through rounding error.
    const need = Math.ceil(base * (100 + growth) / 100) + reserved;
    let bits = 2;
    while (2 ** bits - 2 < need) bits++;
    const usable = 2 ** bits - 2;
    return {
      title: '/' + (32 - bits) + ' 서브넷이면 모두 들어갑니다',
      missed: false,
      values: ['/' + (32 - bits), fixed(usable) + '개'],
      bars: [
        { label: '필요한 주소', value: fixed(need) + '개', amount: need, highlight: true },
        { label: '쓸 수 있는 주소', value: fixed(usable) + '개', amount: usable },
      ],
      detail: '필요한 주소를 모두 주고도 ' + fixed(usable - need) + '개가 남습니다.' + (bits > 2 ? ' 한 단계 작은 /' + (33 - bits) + '에는 ' + fixed(2 ** (bits - 1) - 2) + '개만 들어갑니다.' : ''),
    };
  },
};

export const impact: Plan = {
  id: 'incident-impact',
  title: '장애 영향 시간 계산기',
  fields: [
    { name: 'detect', label: '감지까지 (분)', min: 0, max: 1440, step: 1, initial: 12 },
    { name: 'respond', label: '감지 뒤 대응 시작까지 (분)', min: 0, max: 1440, step: 1, initial: 5 },
    { name: 'mitigate', label: '대응 시작 뒤 완화까지 (분)', min: 1, max: 10000, step: 1, initial: 28 },
    { name: 'share', label: '영향받은 요청 (%)', min: 0.1, max: 100, step: 0.1, initial: 40 },
  ],
  hint: '어느 구간을 줄일 때 영향이 가장 많이 줄어드는지 비교해 보세요.',
  choices: [
    { label: '2분 만에 감지', set: { detect: 2 } },
    { label: '10분 만에 완화', set: { mitigate: 10 } },
    { label: '모든 요청에 영향', set: { share: 100 } },
  ],
  labels: ['전체 장애 시간', '전체 중단으로 환산'],
  note: '장애가 이어지는 동안 요청이 고르게 들어오고 영향받은 비율이 일정하다고 가정합니다. 피크 시간의 장애는 같은 시간이라도 영향받은 요청이 더 많습니다.',
  calculate({ detect, respond, mitigate, share }) {
    const total = detect + respond + mitigate;
    const full = total * Math.round(share * 10) / 1000;
    const parts: [string, number][] = [['감지', detect], ['대응 시작', respond], ['완화', mitigate]];
    const longest = Math.max(detect, respond, mitigate);
    const names = parts.filter(part => part[1] === longest).map(part => part[0]);
    return {
      title: names.length > 1 ? names.join('·') + ' 구간이 똑같이 가장 깁니다' : names[0] + ' 구간이 가장 깁니다',
      missed: false,
      values: [fixed(total) + '분', fixed(full) + '분'],
      bars: parts.map(([label, amount]) => ({ label, value: fixed(amount) + '분', amount, highlight: amount === longest })),
      detail: '한 달 30일 동안 99.9%를 목표로 하면 허용 시간은 43.2분입니다. 이 장애는 그 ' + fixed(full / 43.2 * 100) + '%에 해당합니다.',
    };
  },
};
