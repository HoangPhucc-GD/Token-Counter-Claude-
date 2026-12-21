// Run: node test.js
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { render } = require('./scripts/statusline');

const plain = (s) => s.replace(/\x1b\[\d+m/g, '');
const now = 1000000;
assert.strictEqual(
  plain(render({ rate_limits: {
    five_hour: { used_percentage: 23.5, resets_at: now + 7985 },
    seven_day: { used_percentage: 100, resets_at: now + 273720 },
  } }, now)),
  'Left: 5h ██████░░ 77% ↻ 02:13:05 | Week ░░░░░░░░ 0% ↻ 3d 04h 02m'
);
assert.match(render(null), /waiting/);
assert.match(plain(render({ rate_limits: {} }, now)), /5h -- \| Week --/);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-'));
const run = (action) => execFileSync('node', [path.join(__dirname, 'scripts/setup.js'), action],
  { env: { ...process.env, CLAUDE_CONFIG_DIR: tmp }, encoding: 'utf8' });
const file = path.join(tmp, 'settings.json');
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const original = { model: 'x', statusLine: { type: 'command', command: 'old' } };
fs.writeFileSync(file, JSON.stringify(original));
run('install');
run('install'); // running twice must keep the original backup
assert.strictEqual(read().statusLine.refreshInterval, 1);
const out = execSyncLine(read().statusLine.command);
assert.match(out, /waiting/);
run('remove');
assert.deepStrictEqual(read(), original);

fs.writeFileSync(file, '{ broken');
assert.throws(() => run('install'));
assert.strictEqual(fs.readFileSync(file, 'utf8'), '{ broken');
fs.rmSync(tmp, { recursive: true, force: true });
console.log('All tests passed');

function execSyncLine(cmd) {
  return require('child_process').execSync(cmd, { input: '{}', encoding: 'utf8' });
}
