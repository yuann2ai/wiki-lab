export const endings = [
  { id: 'mixed', label: '예제처럼 섞기' },
  { id: 'lf', label: 'LF' },
  { id: 'crlf', label: 'CRLF' },
  { id: 'cr', label: 'CR' },
] as const;

export const samples = [
  { label: '본문 예제', text: 'INFO 시작\nERROR 재고 부족\nWARN 지연\nERROR 점검', ending: 'mixed' },
  { label: '비슷한 줄', text: ' ERROR 공백\nERROR\nerror 소문자\nERROR 확인', ending: 'lf' },
  { label: '오류 없음', text: 'INFO 입고\nWARN 지연\nINFO 완료', ending: 'crlf' },
  { label: '같은 줄 반복', text: 'ERROR 재고 부족\n'.repeat(20), ending: 'lf' },
] as const;

const bytes = new TextEncoder();
const mixed = ['\r\n', '\r', '\n'];

// A textarea gives us LF even when its original value used CRLF.
export function makeInput(text: string, ending: string) {
  let index = 0;
  const fixed = ending === 'crlf' ? '\r\n' : ending === 'cr' ? '\r' : '\n';
  return text.replace(/\r\n?|\n/g, () => ending === 'mixed' ? mixed[index++ % 3] : fixed);
}

// Match TextIOWrapper(newline=None) and the exact prefix in stream_clean_log.py.
export function selectErrors(input: string) {
  const lines = input.split(/\r\n?|\n/).filter(line => line.startsWith('ERROR '));
  const output = lines.map(line => line + '\n').join('');
  return {
    inputSize: bytes.encode(input).byteLength,
    count: lines.length,
    data: bytes.encode(output),
    preview: lines.map(line => line + '↵').join('\n'),
  };
}

export async function checkGzip(data: Uint8Array<ArrayBuffer>) {
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'));
  const archive = await new Response(stream).blob();
  const restored = archive.stream().pipeThrough(new DecompressionStream('gzip'));
  const result = new Uint8Array(await new Response(restored).arrayBuffer());
  const matches = result.length === data.length && result.every((b, i) => b === data[i]);
  return { size: archive.size, matches };
}
