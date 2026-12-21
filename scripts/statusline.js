#!/usr/bin/env node
// Status line: % left in the 5-hour and weekly limits, with a live reset countdown.

function countdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const pad = (n) => String(n).padStart(2, '0');
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}

function segment(label, win, now) {
  if (typeof win?.used_percentage !== 'number') return `${label} --`;
  const left = Math.max(0, Math.min(100, Math.round(100 - win.used_percentage)));
  const color = left > 50 ? 32 : left > 20 ? 33 : 31; // green, yellow, red
  const filled = Math.round((left / 100) * 8);
  const bar = '█'.repeat(filled) + '░'.repeat(8 - filled);
  const reset = typeof win.resets_at === 'number' ? ` ↻ ${countdown(win.resets_at - now)}` : '';
  return `${label} \x1b[${color}m${bar} ${left}%\x1b[0m${reset}`;
}

function render(data, now = Date.now() / 1000) {
  const limits = data?.rate_limits;
  if (!limits) return 'Limits: waiting for the first reply (Pro/Max only)';
  return `Left: ${segment('5h', limits.five_hour, now)} | ${segment('Week', limits.seven_day, now)}`;
}

module.exports = { render };

if (require.main === module) {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => {
    let data = null;
    try { data = JSON.parse(input); } catch {}
    console.log(render(data));
  });
}
