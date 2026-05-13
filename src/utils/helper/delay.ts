export function delay(ms: number) {
  const minuteMs = ms * 60 * 1000; // ubah dari "ms" ke satuan menit
  return new Promise(resolve => setTimeout(resolve, minuteMs));
}
