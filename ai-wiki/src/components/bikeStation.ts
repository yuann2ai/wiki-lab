export const actions = ['대여', '반납', '점검 시작', '점검 완료'] as const;
export type Action = (typeof actions)[number];
export type State = '대기' | '대여 중' | '점검 중';

export const sample: readonly Action[] = ['대여', '대여', '반납', '점검 시작', '대여', '점검 완료'];
export const limit = 8;

const destinations: Record<State, Partial<Record<Action, State>>> = {
  '대기': { '대여': '대여 중', '점검 시작': '점검 중' },
  '대여 중': { '반납': '대기' },
  '점검 중': { '점검 완료': '대기' },
};

export const nextAction: Record<State, string> = {
  '대기': '대여하거나 점검을 시작할 수 있습니다.',
  '대여 중': '반납하면 다시 대기 상태가 됩니다.',
  '점검 중': '점검을 완료해야 다시 빌릴 수 있습니다.',
};

export function replay(sequence: readonly Action[]) {
  let state: State = '대기';
  let approved = 0;
  const rows = sequence.map((action, index) => {
    const before: State = state;
    const target = destinations[before][action];
    const ok = target !== undefined;
    if (ok) {
      state = target;
      approved++;
    }
    const number = String(index + 1).padStart(2, '0');
    const level = ok ? 'INFO' : 'WARNING';
    const message = `${level} ${number} ${action} | ${before} → ${state}`;
    return { number, before, action, after: state, ok, message };
  });
  return { state: state as State, approved, denied: rows.length - approved, rows };
}
