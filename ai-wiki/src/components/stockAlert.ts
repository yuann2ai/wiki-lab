export const profiles = [
  { label: '기준 3개 · 켜짐', limit: 3, notify: true },
  { label: '기준 8개 · 꺼짐', limit: 8, notify: false },
  { label: '설정 없음', limit: 5, notify: false },
] as const;

export const switches = [
  { label: '생략', flag: '' },
  { label: '켜기  --notify', flag: '--notify' },
  { label: '끄기  --no-notify', flag: '--no-notify' },
] as const;

export const examples = [
  { label: '기준과 같음', qty: '3', limit: '', flag: '' },
  { label: '한 개 초과', qty: '4', limit: '', flag: '' },
  { label: '알림 끄기', qty: '2', limit: '', flag: '--no-notify' },
  { label: '기준 0개', qty: '0', limit: '0', flag: '' },
] as const;

export type Inputs = { qty: string; profile: number; limit: string; flag: string };

export function predict({ qty, profile, limit, flag }: Inputs) {
  const ini = profiles[profile];
  const raw = qty.trim();
  const change = limit.trim();
  const stock = Number(raw);
  const threshold = change === '' ? ini.limit : Number(change);
  const validStock = /^\d+$/.test(raw) && stock <= 9999;
  const validLimit = change === '' || (/^\d+$/.test(change) && threshold <= 50);
  const notify = flag === '' ? ini.notify : flag === '--notify';
  const from = profile === 2 ? '기본값' : 'INI';
  const passed = [...(change ? ['--limit', String(threshold)] : []), ...(flag ? [flag] : [])];
  const calls = notify && stock <= threshold ? 1 : 0;

  return {
    validStock, validLimit, stock, threshold, notify, calls,
    args: JSON.stringify(passed).replaceAll(',', ', '),
    limitFrom: change ? '명령줄' : from,
    notifyFrom: flag ? '명령줄' : from,
    percentage: Math.min(100, stock / Math.max(10, stock, threshold) * 100),
    marker: threshold / Math.max(10, stock, threshold) * 100,
    reason: !notify
      ? '알림이 꺼져 있어 재고가 적어도 호출하지 않습니다.'
      : stock === threshold
        ? '재고와 기준이 같습니다. ‘이하’에는 같은 값도 들어갑니다.'
        : stock < threshold
          ? '알림이 켜져 있고 재고가 기준보다 적습니다.'
          : '재고가 기준보다 많아 호출하지 않습니다.',
    assertion: calls ? `send.assert_called_once_with("연필", ${stock})` : 'send.assert_not_called()',
  };
}
