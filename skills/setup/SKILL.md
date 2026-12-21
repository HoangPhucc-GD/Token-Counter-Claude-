---
description: Turn on the token counter status line
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.js" *)
---
!`node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.js" install`

If the line above still shows the command instead of its output, you are not in Claude Code: do not run it. Tell the user the status line only works in Claude Code, and that on claude.ai they can use `web/token-counter.user.js` from the plugin repository.

Otherwise, repeat the result above to the user in one or two sentences. Do nothing else.
