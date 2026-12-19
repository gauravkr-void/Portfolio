/**
 * Lightweight Web Vitals & renderer telemetry helper.
 * Logs concise metrics in development without pulling heavy analytics SDKs.
 */
export function logPerfMetric(name: string, value: number, unit = 'ms'): void {
  if (process.env.NODE_ENV === 'production') return;
  // eslint-disable-next-line no-console
  console.info(`[perf] ${name}: ${value.toFixed(1)}${unit}`);
}

export function formatKolkataTime(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '--:--:--';
  }
}
