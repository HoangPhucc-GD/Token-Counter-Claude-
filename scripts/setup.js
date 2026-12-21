#!/usr/bin/env node
// Usage: node setup.js install | remove
// The script is copied out because ${CLAUDE_PLUGIN_ROOT} does not expand in statusLine
// and the plugin folder changes on every update.
const fs = require('fs');
const os = require('os');
const path = require('path');

const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const dir = path.join(claudeDir, 'token-counter');
const script = path.join(dir, 'statusline.js');
const backup = path.join(dir, 'previous-statusline.json');
const settingsFile = path.join(claudeDir, 'settings.json');
const command = `node "${script.replace(/\\/g, '/')}"`;

function readSettings() {
  if (!fs.existsSync(settingsFile)) return {};
  const text = fs.readFileSync(settingsFile, 'utf8').replace(/^\uFEFF/, '');
  return text.trim() ? JSON.parse(text) : {};
}

const writeSettings = (s) => fs.writeFileSync(settingsFile, JSON.stringify(s, null, 2) + '\n');

function install() {
  const settings = readSettings();
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'statusline.js'), script);
  const old = settings.statusLine;
  const replaced = old && old.command !== command;
  if (replaced) fs.writeFileSync(backup, JSON.stringify(old));
  settings.statusLine = { type: 'command', command, refreshInterval: 1 };
  writeSettings(settings);
  return 'Token counter is on. It shows numbers after the next reply.' +
    (replaced ? ' Your previous status line was saved; /token-counter:remove restores it.' : '');
}

function remove() {
  const settings = readSettings();
  let message = 'Token counter was not the active status line; settings unchanged.';
  if (settings.statusLine?.command === command) {
    if (fs.existsSync(backup)) settings.statusLine = JSON.parse(fs.readFileSync(backup, 'utf8'));
    else delete settings.statusLine;
    writeSettings(settings);
    message = 'Token counter removed.';
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return message;
}

const action = { install, remove }[process.argv[2]];
if (!action) {
  console.log('Usage: node setup.js install | remove');
  process.exit(1);
}
try {
  console.log(action());
} catch (error) {
  // Nothing is written when settings.json cannot be parsed.
  console.log(`Token counter failed: ${error.message}`);
  process.exit(1);
}
