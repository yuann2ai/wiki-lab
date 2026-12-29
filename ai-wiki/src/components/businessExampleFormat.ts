// Each lesson varies one assumption. Amounts use won unless expressed in 만 원.
type Format = (value: number) => string;
export type BusinessComparison = {
  question: string;
  choices: [number, number];
  answer: string;
};

export type BusinessExample = {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  note: string;
  calculate: (value: number) => [string, string];
};

export const num: Format = (v) =>
  Number(v.toFixed(3)).toLocaleString('ko-KR', { maximumFractionDigits: 3 }).replace('-', '−');
export const won: Format = (v) => num(Math.round(v)) + '원';
export const man: Format = (v) => num(v) + '만 원';
export const hours: Format = (v) => num(v) + '시간';
export const pct: Format = (v) => num(v) + '%';

export function compare(a: string, b: string, difference: number, format: Format = won) {
  if (Math.abs(difference) < 1e-6) return '두 선택의 차이가 없습니다';
  return (difference > 0 ? a : b) + ' 쪽이 ' + format(Math.abs(difference)) + ' 유리합니다';
}

export function two(a: string, x: number, b: string, y: number, format: Format = won) {
  return a + ' ' + format(x) + '  ·  ' + b + ' ' + format(y);
}
