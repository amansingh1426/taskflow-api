import { performance } from 'node:perf_hooks';

const samples = [];
for (let i = 0; i < 55; i++) {
  const start = performance.now();
  const response = await fetch('http://localhost:3000/health', { signal: AbortSignal.timeout(5000) });
  if (!response.ok || (await response.json()).status !== 'ok') throw Error('Unhealthy API');
  if (i >= 5) samples.push(performance.now() - start);
}
samples.sort((a, b) => a - b);
console.log({ requests: samples.length, medianMs: (samples[24] + samples[25]) / 2, p95Ms: samples[47] });
