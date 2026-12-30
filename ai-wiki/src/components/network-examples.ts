type Band = { size: number; color: 'primary' | 'secondary' | 'empty' | 'striped' };
type Strip = { label: string; parts: Band[] };
const band = (size: number, color: Band['color'] = 'primary'): Band => ({ size, color });
type Choice = { label: string; strips: Strip[]; result: string };
type Example = { title: string; prompt: string; scale: number; unit: string; choices: Choice[] };

const fragments: Example = {
  title: '어느 부분이 아직 비어 있을까요?',
  prompt: '끝 100바이트, 앞 800바이트, 중간 800바이트 순으로 받습니다. 도착한 조각 수를 바꿔 보세요.',
  scale: 1700,
  unit: '바이트',
  choices: [
    { label: '1개', strips: [{ label: '100바이트 수신', parts: [band(1600, 'empty'), band(100)] }],
      result: '끝 조각으로 전체 길이를 알았습니다. 0번부터 1599번까지 비어 있습니다.' },
    { label: '2개', strips: [{ label: '900바이트 수신', parts: [band(800), band(800, 'empty'), band(100)] }],
      result: '앞과 뒤가 채워졌지만 800번부터 1599번까지 비어 있습니다.' },
    { label: '3개', strips: [{ label: '1700바이트 수신', parts: [band(1700)] }],
      result: '마지막 빈칸까지 채웠습니다. 이제 상위 프로토콜로 넘길 수 있습니다.' },
  ],
};

const captions: Example = {
  title: '자막 몇 개를 보여 줄 수 있을까요?',
  prompt: '길이 필드를 포함해 첫 자막은 5바이트, 둘째 자막은 6바이트입니다. 처음부터 받은 양을 골라 보세요.',
  scale: 11,
  unit: '바이트',
  choices: [4, 9, 11].map(received => {
    const first = Math.min(received, 5);
    const second = received - first;
    return {
      label: received + '바이트',
      strips: [{ label: `첫 자막 ${first}바이트 · 둘째 자막 ${second}바이트`, parts: [band(first), band(second, 'secondary')] }],
      result: first < 5
        ? '첫 자막의 본문이 1바이트 부족해 아직 한 건도 완성되지 않았습니다.'
        : second < 6
          ? '첫 자막만 완성됐습니다. 둘째 자막은 길이 필드 2바이트와 본문 2바이트가 왔고 본문 2바이트가 더 필요합니다.'
          : '두 자막을 모두 받았습니다. 남은 바이트는 없습니다.',
    };
  }),
};

const playback: Example = {
  title: '다음 영상이 올 때까지 멈출까요?',
  prompt: '남은 영상은 3초입니다. 다음 4초짜리 조각은 16메가비트이며, 다 받으면 바로 이어서 재생할 수 있습니다. 요청 대기 시간은 빼고 받는 속도만 바꿔 보세요.',
  scale: 8,
  unit: '초',
  choices: [8, 4, 2].map(rate => {
    const download = 16 / rate;
    const played = Math.min(3, download);
    const stalled = download - played;
    const ready = 3 - played + 4;
    return {
      label: rate + ' Mbps',
      strips: [
        { label: `새 조각 받기 ${download}초`, parts: [band(download)] },
        { label: `받는 동안 재생 ${played}초 · 멈춤 ${stalled}초`, parts: [band(played, 'secondary'), band(stalled, 'striped')] },
      ],
      result: stalled
        ? `남은 영상을 다 보고 ${stalled}초를 기다립니다. 새 조각이 도착하면 ${ready}초를 재생할 수 있습니다.`
        : `영상이 ${3 - played}초 남았을 때 새 조각이 도착합니다. 멈추지 않고 ${ready}초를 더 볼 수 있습니다.`,
    };
  }),
};

const racks: Example = {
  title: '점검 중에도 여유가 충분할까요?',
  prompt: '각 랙은 스파인 네 대에 100 Gb/s 회선을 한 가닥씩 연결합니다. 점검할 스파인 수를 고르세요. 20%를 남기기 위해 줄여야 할 수요를 줄무늬로 표시합니다.',
  scale: 400,
  unit: ' Gb/s',
  choices: [0, 1, 2].map(offline => {
    const capacity = (4 - offline) * 100;
    const limit = capacity * 0.8;
    return {
      label: offline + '대',
      strips: [270, 180].map((demand, i) => ({
        label: `${i === 0 ? 'A' : 'B'} 수요 ${demand} Gb/s · 기준 초과 ${Math.max(0, demand - limit)} Gb/s`,
        parts: [band(Math.min(limit, demand)), band(Math.max(0, demand - limit), 'striped')],
      })),
      result: `랙마다 ${capacity} Gb/s 중 ${limit} Gb/s까지 쓸 수 있습니다. ` +
        (limit >= 270 ? '두 랙 모두 기준을 지킵니다.' : limit >= 180
          ? 'A 랙의 수요를 줄이거나 다른 랙으로 옮겨야 합니다.'
          : '두 랙 모두 기준을 넘고, A 랙의 수요는 물리 용량도 넘습니다.'),
    };
  }),
};

const clocks: Example = {
  title: '시계가 맞아도 시간 차이가 보일까요?',
  prompt: '두 시계는 정확히 맞고 서버 처리 시간은 0입니다. 이번에는 왕복 시간을 60ms로 고정하고 서버로 가는 시간을 바꿔 보세요.',
  scale: 60,
  unit: 'ms',
  choices: [10, 30, 50].map(outbound => {
    const inbound = 60 - outbound;
    const offset = (outbound - inbound) / 2;
    return {
      label: outbound + 'ms',
      strips: [{ label: `갈 때 ${outbound}ms · 올 때 ${inbound}ms`, parts: [band(outbound), band(inbound, 'secondary')] }],
      result: offset === 0 ? '두 방향의 지연이 같아 추정한 시각 차이도 0ms입니다.'
        : `서버 시계가 ${Math.abs(offset)}ms ${offset > 0 ? '앞선' : '뒤처진'} 것처럼 보입니다. 두 방향 지연 차이의 절반만큼 오차가 납니다.`,
    };
  }),
};

export const examples = { fragments, captions, playback, racks, clocks };
