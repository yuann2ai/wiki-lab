export type Pair = [number[], number[]];
export const labels = ['기본', '반대 부호', '경계값', '무음'];
export const channelNames = ['왼쪽', '오른쪽'] as const;
const limit = (v: number) => Math.max(-32768, Math.min(32767, v));

export function preset(i: number): { channels: Pair; gain: number } {
  const left = [0, 12000, 12000, 0, 0, -12000, -12000, 0];
  const right = [0, 12000, 0, 0, 0, 0, 0, 0];
  if (i === 1) return { channels: [left, left.map(x => -x)], gain: 1 };
  if (i === 2) {
    left[1] = -16384;
    right[1] = 16384;
    return { channels: [left, right], gain: 2 };
  }
  if (i === 3) return { channels: [left.fill(0), right.fill(0)], gain: 1 };
  return { channels: [left, right], gain: 1 };
}

export function sample(text: string): number | null {
  const clean = text.trim().replace(/^−/, '-');
  if (!/^[+-]?\d+$/.test(clean)) return null;
  const n = Number(clean);
  return Number.isInteger(n) && limit(n) === n ? n : null;
}

function measure(values: number[]) {
  const peak = Math.max(...values.map(Math.abs));
  const rms = Math.sqrt(values.reduce((sum, x) => sum + x * x, 0) / values.length);
  return { peak, rms, db: peak ? 20 * Math.log10(peak / 32768) : null };
}

// Fixed-size PCM example. The header below describes this file only.
function encode(channels: Pair): Uint8Array {
  const bytes = new Uint8Array(76);
  const view = new DataView(bytes.buffer);
  const tag = (at: number, value: string) => bytes.set(new TextEncoder().encode(value), at);
  const word = (at: number, n: number) => view.setUint16(at, n, true);
  const size = (at: number, n: number) => view.setUint32(at, n, true);
  tag(0, 'RIFF');
  size(4, bytes.length - 8);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  size(16, 16);
  word(20, 1);
  word(22, 2);
  size(24, 8000);
  size(28, 32000);
  word(32, 4);
  word(34, 16);
  tag(36, 'data');
  size(40, bytes.length - 44);
  for (let i = 0; i < 8; i++) {
    view.setInt16(44 + i * 4, channels[0][i], true);
    view.setInt16(46 + i * 4, channels[1][i], true);
  }
  return bytes;
}

// Read the header and all sixteen signed samples back before enabling save.
export function matches(bytes: Uint8Array, expected: Pair) {
  if (bytes.byteLength !== 76 || expected.length !== 2 || expected.some(row => row.length !== 8)) return false;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  const size = (at: number) => v.getUint32(at, true);
  const word = (at: number) => v.getUint16(at, true);
  if (tag(0) !== 'RIFF' || size(4) !== 68 || tag(8) !== 'WAVE' ||
      tag(12) !== 'fmt ' || size(16) !== 16 || word(20) !== 1 ||
      word(22) !== 2 || size(24) !== 8000 || size(28) !== 32000 ||
      word(32) !== 4 || word(34) !== 16 || tag(36) !== 'data' || size(40) !== 32) return false;
  for (let offset = 0; offset < size(40); offset += 2) {
    const channel = (offset / 2) % 2;
    const frame = Math.floor(offset / word(32));
    if (v.getInt16(44 + offset, true) !== expected[channel][frame]) return false;
  }
  return true;
}

export function calculate(channels: Pair, gain: number) {
  if (!Number.isInteger(gain) || gain < 1 || gain > 4 || channels.length !== 2 ||
      channels.some(row => row.length !== 8 || row.some(v => !Number.isInteger(v) || v !== limit(v)))) {
    throw new RangeError('좌우 여덟 쌍의 16비트 정수와 1부터 4까지의 정수 배율이 필요합니다.');
  }
  const tracks = channels.map(row => {
    const scaled = row.map(x => x * gain);
    const values = scaled.map(limit);
    const clipped = values.map((x, i) => x !== scaled[i]);
    return { values, clipped, ...measure(values) };
  });
  const pair: Pair = [tracks[0].values, tracks[1].values];
  const clipped = tracks.reduce((count, t) => count + t.clipped.filter(Boolean).length, 0);
  const bytes = encode(pair);
  // Round half-integers to the nearest even integer, just as Python round() does.
  const mono = pair[0].map((x, i) => {
    const sum = x + pair[1][i];
    const lower = Math.floor(sum / 2);
    return sum % 2 && lower % 2 ? lower + 1 : lower;
  });
  return { tracks, clipped, bytes, verified: matches(bytes, pair), mono };
}

export function y(value: number) {
  return 32 - 24 * value / 32768;
}

export function path(values: number[]) {
  return values.map((v, i) => (i * 40 + 20) + ',' + y(v)).join(' ');
}

export function dbText(db: number | null) {
  return db === null ? '무음' : db.toFixed(4) + ' dBFS';
}
