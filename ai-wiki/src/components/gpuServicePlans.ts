import type { Plan } from './gpuPlans';

const fixed = (value: number, digits = 2) => new Intl.NumberFormat('ko-KR', { maximumFractionDigits: digits }).format(value);
// Small results keep three significant digits instead of rounding to zero.
const show = (value: number, digits = 2) => value > 0 && value < 1 ?
  new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 3 }).format(value) : fixed(value, digits);

export const vectors: Plan = {
  id: 'vector-gpus',
  title: '벡터 검색 메모리 계산기',
  fields: [
    { name: 'count', label: '벡터 수 (백만 개)', min: 1, max: 100000, step: 1, initial: 100 },
    { name: 'dims', label: '차원 수', min: 1, max: 10000, step: 1, initial: 1024 },
    { name: 'bytes', label: '값 하나의 크기 (바이트)', min: 1, max: 8, step: 1, initial: 4 },
    { name: 'extra', label: '색인 부가 공간 (%)', min: 0, max: 500, step: 1, initial: 50 },
    { name: 'memory', label: 'GPU 메모리 (GB)', min: 1, max: 1000, step: 1, initial: 80 },
  ],
  hint: 'GPU 메모리의 90%까지만 채운다고 계산합니다. 부가 공간은 색인 종류마다 다르니 작은 데이터로 먼저 재 보세요.',
  choices: [
    { label: '값 하나를 1바이트로', set: { bytes: 1 } },
    { label: '512차원', set: { dims: 512 } },
    { label: '부가 공간 0%', set: { extra: 0 } },
  ],
  labels: ['전체 메모리', '필요한 GPU'],
  note: '벡터를 모두 GPU 메모리에 한 벌만 올린다고 가정합니다. 복제본과 검색 중에 쓰는 임시 공간은 따로 더해야 합니다. 값의 크기나 차원을 줄이면 검색 품질을 다시 재야 합니다.',
  calculate({ count, dims, bytes, extra, memory }) {
    // Millions of vectors times bytes gives megabytes; divide by 1000 for GB.
    const raw = count * dims * bytes / 1000;
    const added = raw * extra / 100;
    const total = raw + added;
    const usable = memory * 0.9;
    const gpus = Math.max(1, Math.ceil(total / usable - 1e-9));
    return {
      title: gpus === 1 ? 'GPU 한 장에 들어갑니다' : 'GPU 여러 장에 나눠 올려야 합니다',
      missed: false,
      values: [show(total) + ' GB', fixed(gpus) + '장'],
      bars: [
        { label: '벡터 원본', value: show(raw) + ' GB', amount: raw, highlight: true },
        { label: '색인 부가 공간', value: show(added) + ' GB', amount: added },
      ],
      detail: 'GPU 한 장에 ' + show(usable) + ' GB까지 채웁니다. 나눠 올리면 한 장에 평균 ' + show(total / gpus) + ' GB가 들어갑니다.',
    };
  },
};

export const credit: Plan = {
  id: 'service-credit',
  title: 'SLA 보상 계산기',
  fields: [
    { name: 'fee', label: '월 이용료 (만 원)', min: 0, max: 10000000, step: 1, initial: 1000 },
    { name: 'days', label: '한 달 (일)', min: 28, max: 31, step: 1, initial: 30 },
    { name: 'down', label: '중단 시간 (분)', min: 0, max: 40000, step: 1, initial: 90 },
    { name: 'target', label: '1단계 가용성 기준 (%)', min: 99, max: 99.99, step: 0.01, initial: 99.9 },
    { name: 'rate', label: '1단계 보상률 (%)', min: 0, max: 25, step: 1, initial: 10 },
  ],
  hint: '가용성이 1단계 기준보다 낮으면 1단계 보상률을, 99.0%보다 낮으면 25%를 적용한다고 가정합니다.',
  choices: [
    { label: '중단 40분', set: { down: 40 } },
    { label: '중단 500분', set: { down: 500 } },
    { label: '기준 99.5%', set: { target: 99.5 } },
  ],
  labels: ['가용성', '이용료 보상'],
  note: '기준과 보상률은 가정한 계약 조건입니다. 미리 알린 점검을 중단 시간에서 빼는지, 고객이 따로 신청해야 하는지는 계약서에서 확인하세요. 보상액이 고객의 손해 전체를 뜻하지는 않습니다.',
  calculate({ fee, days, down, target, rate }) {
    const minutes = days * 1440;
    // Compare minutes, not percentages, so a value exactly on the limit is not breached by rounding.
    const first = minutes * (100 - target) / 100;
    const second = minutes / 100;
    const percent = down > second + 1e-9 ? 25 : down > first + 1e-9 ? rate : 0;
    const back = fee * percent / 100;
    return {
      title: percent === 25 && down > second + 1e-9 ? '99.0% 아래로 내려가 25%를 보상합니다' :
        down > first + 1e-9 ? '1단계 기준을 지키지 못했습니다' : '가용성 기준을 지켰습니다',
      missed: down > first + 1e-9,
      values: [fixed((1 - down / minutes) * 100, 3) + '%', show(back) + '만 원'],
      bars: [
        { label: '1단계 기준이 허용하는 중단', value: show(first) + '분', amount: first },
        { label: '실제 중단', value: fixed(down) + '분', amount: down, highlight: true },
      ],
      detail: '한 달은 ' + fixed(minutes) + '분이고 99.0% 기준이 허용하는 중단은 ' + fixed(second) + '분입니다. 보상 뒤 이용료는 ' + show(fee - back) + '만 원입니다.',
    };
  },
};

export const rolling: Plan = {
  id: 'rolling-time',
  title: '순차 업데이트 계산기',
  fields: [
    { name: 'nodes', label: '전체 노드 수', min: 1, max: 10000, step: 1, initial: 128 },
    { name: 'batch', label: '한 번에 바꾸는 노드 수', min: 1, max: 10000, step: 1, initial: 4 },
    { name: 'drain', label: '비우기 (분)', min: 0, max: 10080, step: 1, initial: 10 },
    { name: 'work', label: '업데이트와 확인 (분)', min: 1, max: 1440, step: 1, initial: 35 },
  ],
  hint: '한 묶음이 끝난 뒤 다음 묶음을 시작합니다. 한 번에 바꾸는 수를 늘리면 빨리 끝나지만 그동안 쓸 수 있는 노드가 줄어듭니다.',
  choices: [
    { label: '8대씩', set: { batch: 8 } },
    { label: '업데이트 20분', set: { work: 20 } },
    { label: '노드 130대', set: { nodes: 130 } },
  ],
  labels: ['전체 시간', '업데이트 중 남는 용량'],
  note: '묶음마다 걸리는 시간이 같고 실패한 노드가 없다고 가정합니다. 오래 도는 학습 작업이 있으면 비우기 시간이 훨씬 길어집니다. 실패가 몇 대 나오면 멈출지 시작하기 전에 정하세요.',
  calculate({ nodes, batch, drain, work }) {
    const size = Math.min(nodes, batch);
    const rounds = Math.ceil(nodes / size);
    const last = nodes - (rounds - 1) * size;
    const total = rounds * (drain + work);
    const left = nodes - size;
    const time = (value: number) => value >= 60 ? fixed(value / 60) + '시간' : fixed(value) + '분';
    return {
      title: left === 0 ? '업데이트하는 동안 쓸 수 있는 노드가 없습니다' : fixed(rounds) + '묶음으로 나눠 바꿉니다',
      missed: left === 0,
      values: [time(total), fixed(left / nodes * 100) + '%'],
      bars: [
        { label: '비우기에 쓰는 시간', value: time(rounds * drain), amount: rounds * drain },
        { label: '업데이트와 확인에 쓰는 시간', value: time(rounds * work), amount: rounds * work, highlight: true },
      ],
      detail: '한 묶음에 ' + time(drain + work) + '이 걸리고 남는 노드는 ' + fixed(left) + '대입니다.' + (last < size ? ' 마지막 묶음은 ' + fixed(last) + '대입니다.' : ''),
    };
  },
};
