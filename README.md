# Token Counter

A Claude Code plugin that shows how much of your **5-hour** and **weekly** limits is left, right under the input box.

```
Left: 5h ██████░░ 77% ↻ 02:13:05 | Week ███░░░░░ 41% ↻ 3d 04h 02m
```

## claude.ai in a browser
The counter sits above the chat box. It does not work inside the Claude phone or desktop apps.

- **Phone:** install Tampermonkey (Android: Firefox), then open
  https://raw.githubusercontent.com/Hoangphucc-GD/token-counter/main/web/token-counter.user.js
- **Chrome / Edge:** download this repository, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick the `web` folder.

It reads an undocumented claude.ai endpoint once a minute, so it can stop working at any time.

## Claude Code requirements
- Claude Code (terminal) and Node.js
- A Claude Pro or Max subscription (API-key sessions have no 5-hour/weekly limits to show)

## Install
```
/plugin marketplace add Hoangphucc-GD/token-counter
/plugin install token-counter@hoangphucc-plugins
/reload-plugins
/token-counter:setup
```
Run `/token-counter:remove` before uninstalling the plugin.

## Notes
- Claude Code reports percentages only, not token counts.
- The countdown ticks every second; percentages update after each reply in that session.
- After updating the plugin, run `/token-counter:setup` again.
