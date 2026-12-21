// ==UserScript==
// @name         Claude Token Counter
// @namespace    https://github.com/Hoangphucc-GD/token-counter
// @version      1.1.0
// @description  Shows how much of your 5-hour and weekly Claude limits is left, above the chat box
// @author       Hoangphucc-GD
// @match        https://claude.ai/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
// Also used as the content script of the browser extension (manifest.json).
// Reads claude.ai's undocumented usage endpoint; sends nothing anywhere else.
(() => {
  const REFRESH_MS = 60000;
  let usage = null;
  let problem = '';

  const box = document.createElement('div');
  box.id = 'token-counter';
  box.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;display:none;' +
    'transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:12px;' +
    'background:rgba(25,25,25,.88);color:#eee;font:12px/18px system-ui,sans-serif';
  document.body.appendChild(box);

  async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function orgId() {
    const cookie = document.cookie.match(/(?:^|; )lastActiveOrg=([^;]+)/);
    if (cookie) return decodeURIComponent(cookie[1]);
    return (await getJson('/api/organizations'))[0].uuid;
  }

  // The response has a newer "limits" list and older top-level keys; accept either.
  function pick(data, kind, key) {
    const item = data.limits?.find((limit) => limit.kind === kind);
    const used = item ? item.percent : data[key]?.utilization;
    if (typeof used !== 'number') return null;
    return { used, resetsAt: Date.parse(item ? item.resets_at : data[key].resets_at) };
  }

  async function refresh() {
    if (document.hidden) return;
    try {
      const data = await getJson(`/api/organizations/${await orgId()}/usage`);
      usage = { five: pick(data, 'session', 'five_hour'), week: pick(data, 'weekly_all', 'seven_day') };
      problem = '';
    } catch (error) {
      problem = error.message;
      console.warn('[Token Counter]', error);
    }
    draw();
  }

  function countdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const pad = (n) => String(n).padStart(2, '0');
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    return d ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
  }

  function segment(label, win) {
    const span = document.createElement('span');
    if (!win) {
      span.textContent = `${label} --`;
      return span;
    }
    const left = Math.max(0, Math.min(100, Math.round(100 - win.used)));
    const strong = document.createElement('b');
    strong.textContent = `${left}%`;
    strong.style.color = left > 50 ? '#6ee787' : left > 20 ? '#f2cc60' : '#ff7b72';
    const reset = Number.isNaN(win.resetsAt) ? '' : ` ↻ ${countdown(win.resetsAt - Date.now())}`;
    span.append(`${label} `, strong, reset);
    return span;
  }

  function draw() {
    // Sit just above the chat box; hidden on pages without one.
    const input = document.querySelector('[data-testid="chat-input"], div[contenteditable="true"]');
    if (!input || (!usage && !problem)) {
      box.style.display = 'none';
      return;
    }
    const rect = (input.closest('fieldset') || input).getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = `${rect.left + rect.width / 2}px`;
    box.style.bottom = `${window.innerHeight - rect.top + 6}px`;
    if (usage) {
      box.replaceChildren('Left: ', segment('5h', usage.five), ' · ', segment('Week', usage.week));
      if (problem) box.append(' (old data)');
    } else {
      box.textContent = `Token Counter: cannot read usage (${problem})`;
    }
  }

  refresh();
  setInterval(refresh, REFRESH_MS);
  setInterval(draw, 1000);
  document.addEventListener('visibilitychange', refresh);
})();
