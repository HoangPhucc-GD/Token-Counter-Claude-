---
description: Turn off the token counter and restore the previous status line
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.js" *)
---
!`node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.js" remove`

Repeat the result above to the user in one or two sentences. Do nothing else.
