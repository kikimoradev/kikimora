# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.36.0] - 2026-12-24

### Changed

- The Docker images pin Claude Code 2.1.358 instead of 2.1.357, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.88. The only change Claude Code names in 2.1.358 concerns auto mode in Git Bash on Windows, where an `rm` whose target is not written out is checked instead of asked about or refused; kikimora sessions run with `--permission-mode bypassPermissions`, not in auto mode. A comparison of both versions found no change in what kikimora relies on: `opus`, `sonnet`, `haiku` and `fable` mean the same models as with 2.1.357, and the settings and commands of kikimora stay the same.

## [0.35.0] - 2026-12-23

### Changed

- The Docker images pin Claude Code 2.1.357 instead of 2.1.355, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.88. Claude Code describes 2.1.356 and 2.1.357 only as bug fixes and reliability improvements, and a comparison of both versions found no change in what kikimora relies on: `opus`, `sonnet`, `haiku` and `fable` mean the same models as with 2.1.355, and the settings and commands of kikimora stay the same.

## [0.34.0] - 2026-12-22

### Changed

- The Docker images pin Claude Code 2.1.355 instead of 2.1.353, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.88. With this Claude Code, `opus` means Opus 5.6 (`claude-opus-5-6`) and `sonnet` means Sonnet 5.6 (`claude-sonnet-5-6`) on most plans and providers, so the default executor and summarizer, and every agent set to those aliases, run on the new models; `haiku` and `fable` stay on theirs. Settings do not change, and `kikimora sessions`, the `session.init` event and the cost of a session name the new model ID. The price per token is the same as for 5.5: 4 and 20 USD per million input and output tokens for Opus, 2 and 10 USD for Sonnet, with a 1M context window. To stay on 5.5 for one agent, put the full model ID (`claude-opus-5-5`, `claude-sonnet-5-5`) in `executor.model`, `summarizer.model` or `monitor.model` of `.kikimora/settings.json` or through `kikimora settings patch`, since the file takes any non-empty text while `/model` takes only the aliases; a supervisor that writes the settings itself, such as Kikimora Cloud, takes the same ID in the settings of the agent (`kcloud agents set`). For the whole worker, `ANTHROPIC_DEFAULT_OPUS_MODEL=claude-opus-5-5` and `ANTHROPIC_DEFAULT_SONNET_MODEL=claude-sonnet-5-5` in its environment move the aliases of every agent. 5.5 stays on its own on Enterprise plans until an admin turns the 5.6 models on, in an organization with zero data retention that is not confirmed for Opus 5.6 (the new default Opus requires data retention), behind the Claude apps gateway until an admin lists the 5.6 models under `models`, in Amazon Bedrock regions without a 5.6 profile (the EU, Japan and Australia) and on the Bedrock Mantle endpoint. On Bedrock, Google Cloud's Agent Platform (Vertex) and Microsoft Foundry, requests fail or hang without quota for the 5.6 models, so set both `ANTHROPIC_DEFAULT_*_MODEL` variables; on Foundry the default model is Sonnet 5.6, which you deploy or replace with the variable, and on Bedrock `sonnet` moves to Sonnet 5.6 in most regions, which turns the to-do list off unless `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` is set. Behind a gateway that refuses a 5.6 model, a session moves to 5.5 instead of failing, while `kikimora sessions` still shows the model of the alias. The 5.6 models start at `medium` effort in Claude Code, but kikimora passes `--effort` from the settings of the agent to every session, so the effort you set applies as before. A task suspended by a usage limit before the worker was updated resumes on the new model of its alias: a conversation started on Opus 5.5 goes on on Opus 5.6. Breaking for `sonnet`: Sonnet 5.6 returns an error when `CLAUDE_CODE_EXTRA_BODY` in the environment of the worker sets thinking to `disabled` or `between_tools`; drop that setting or pin Sonnet 5.5. An `mcp_tool` hook now retries, so it may run twice, instead of blocking the action when its server restarts or its connection keeps dropping, and `"onFailure": "block"` blocks when the retry fails; a failed tool call stays an error when a managed `PostToolUse` hook rewrites its output. In the environment of the worker, `NODE_OPTIONS=--use-system-ca` keeps the built-in certificates unless `CLAUDE_CODE_CERT_STORE=system` is set; plugins installed from npm need npm 7 or later; with `forceLoginOrgUUID` and `forceRemoteSettingsRefresh` some sessions with a login from another organization no longer start (run `claude auth logout`, then `claude auth login`); with OpenTelemetry turned on, `OTEL_LOG_ASSISTANT_RESPONSES=0` also leaves `response.model_output` off request spans; and Bedrock requests with betas off wait up to 15 minutes and retry less (`CLAUDE_STREAM_IDLE_TIMEOUT_MS=300000` undoes it). Fixes an agent may notice: `claude -p` no longer exits 1 with "No messages returned from query" when a usage-limit update arrives after the result (kikimora counted such a finished session as failed with the reason `exit`); it no longer exits before a background subagent reports back, no longer stops background subagents after 10 minutes while a scheduled wakeup keeps the run open, and prints its reply when SIGTERM stops it while it waits for background work; `--json-schema` no longer reports success when the content filter stopped the reply (a regression of 2.1.353); fewer prompt cache misses after a restart in `claude -p`; when a task asks for more subagents than can run at once, the rest start as others finish instead of Claude stopping to ask; a background subagent with its own worktree no longer edits the main checkout after it resumes from a usage limit, and worktrees of finished agents are no longer left behind; `grep` in the Bash tool no longer hides lines with filters such as `grep -vE '(^#|^\s*$)'`; behind some gateways later messages no longer fail after a command printed NUL bytes (`find -print0`); messages no longer fail with "does not support image input" after an image reached a model that takes none, and a damaged PNG no longer causes an API error; `SessionStart` hooks are no longer skipped when the config folder is read-only; and `mcp_tool` hooks are no longer skipped just after their MCP server's session expired.

## [0.33.0] - 2026-12-21

### Changed

- The Docker images pin Claude Code 2.1.353 instead of 2.1.351, and the `-browser` image `@playwright/mcp` 0.0.88 instead of 0.0.87, as the `dev.kikimora.claude-code.version` and `dev.kikimora.playwright-mcp.version` labels name them; Chromium stays the same. Behind a gateway with `ANTHROPIC_AUTH_TOKEN` and a custom `ANTHROPIC_BASE_URL`, Claude Code no longer sends a Console key saved by `/login` as `x-api-key`; only `ANTHROPIC_API_KEY`, `apiKeyHelper` or a custom header sets it. A worker that takes its credential from the environment sends the same headers as before; when the gateway answers 401, the agents stop in `authBlocked` with the reason `Not logged in · Please run /login`, so set `ANTHROPIC_API_KEY` in the environment of the worker and run `kikimora resume`. Behind a gateway that refuses the newest model, a session on the default model, `opus` or `sonnet` moves to the previous model instead of failing every turn; `kikimora sessions` and the `session.init` event still show the model the alias points to, while the `system/model_fallback` line in the `.jsonl` of the session and its cost name the model used. A `find` command that combines `-prune` with `-delete` is refused and deletes nothing (before, it also deleted files in the pruned folder); use `-exec rm {} +` instead of `-delete`. Pro, Max and Ultra sessions behind a proxy or with a custom CA or TLS settings send some requests to paths under `/v1/messages/`, and all paid subscriptions will from January 5, 2027 or later, so proxy rules should allow the `/v1/messages` prefix. An MCP server in `mcpServers` that offers skills now makes them available to sessions. `disableAllHooks`, `disableSkillShellExecution` and `"skipWebFetchPreflight": false` in user settings win over a project's `.claude/settings.json`, but not over `settings.local.json`, and an `mcp_tool` hook blocks the action it guards in some cases when its server's connection is lost, unless the hook sets `"onFailure": "continue"`. When the plan of an account has ended or a payment is past due, the `authBlocked` reason is Claude Code's new text (`Claude Code can't use your Claude subscription, usually because your plan has ended or a payment is past due …`) instead of a text about the organization disabling access; the 403 status and the stop of the agents stay the same. In the browser each tab keeps at most 1,000 network requests and 1,000 recent events: `browser_network_requests` with `all: true` returns only the kept requests of earlier navigations, without `all` only those of the current navigation, also after `browser_navigate_back`, and `browser_network_request` reports an error for a request that was dropped; after a tab crashes, its replacement stays in the same isolated context with its cookies and local storage; tools that save files refuse dangling symlinks whose target is outside the allowed folders; page snapshots name an element by its `aria-label` when `aria-labelledby` gives only whitespace and quote values that look like regular expressions; the tools and flags stay the same. Fixes an agent may notice: a headless session no longer loses its earlier conversation on resume; a `claude -p` result holds the whole last answer instead of only its end, and is not empty when the reply ends in thinking or moved to a fallback model partway through; background subagents resume after their command finishes without waiting for the end of the first turn; tool calls after a short `sleep` or `browser_wait_for` no longer run before the wait ends; subagents no longer start in an empty folder after the starting folder is renamed (a regression of 2.1.348); HTTP MCP servers reconnect after errors such as "Invalid session ID", calls no longer fail with "transport dropped mid-call" when only the notification stream dropped, and a call no longer runs twice after the server rejected another request's credentials; transcripts of very long sessions no longer grow by gigabytes; removing a worktree no longer deletes the files of a disk or folder mounted inside it (Linux); `claude setup-token` no longer breaks its token in a narrow terminal; one tool call with very deeply nested input no longer makes every later message fail; and idle compaction no longer repeats after every pause.

## [0.32.0] - 2026-12-17

### Changed

- The Docker images pin Claude Code 2.1.351 instead of 2.1.348, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.87. The default limit on subagents running at once in one session rises from 20 to 64, or 32 on a machine with 4 GB of memory or less, and a memory limit of the container (`docker run --memory`) counts like the memory of the machine; `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` in the environment of the worker sets another value. A session that spreads its work over many subagents may use more memory at once and reach a usage limit sooner. Commands with a long `sleep` now run instead of being refused, and move to the background at their timeout (120 seconds by default) or when a message arrives; a `PostToolUse` hook gets little or no output from such a command, and `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` avoids this but turns off all background tasks. When a background command reaches its two-hour limit or is stopped because memory runs low, Claude can keep waiting or resume it, so a session may run longer; `executor.sessionTimeoutMs` still ends it at its own time. At startup Claude Code no longer downloads a plugin from your own `enabledPlugins` when only the project declares its marketplace or the project sets custom environment variables; install it with `claude plugin install`. With OpenTelemetry turned on in the environment of the worker, each try of a request has its own `api_request` event with its own `cost_usd`, so add up every event for a total, and events and metrics also cover stopped and retried replies and background requests. In your own `claude` runs outside kikimora sessions, `git status`, `diff` and `log` ask first, except in auto mode, when you trust only a folder inside the repository; kikimora sessions run with `--permission-mode bypassPermissions` and are not affected. Fixes an agent may notice: a session resumed after Claude Code was killed in the middle of a reply no longer runs a command or edit again, as Claude is told it may have run already; a skill with `context: fork` returns its last text in `claude -p` instead of "Skill execution completed"; an MCP server no longer loses all its tools when one tool is malformed, also with an API key; on Linux programs no longer stop with "No space left on device" because Claude Code used up the file watches, `pgrep -f X` loops end and `kill $(pgrep -f X)` no longer ends Claude Code; written unicode escapes such as `\u00e9` stay as written in files, edits and commands; Bash commands over 10,000 characters are no longer blocked because a quoted heredoc mentions a command in `deny` or `ask` rules (a regression of 2.1.347); subagents no longer lose a very large starting prompt to compaction, can stop the background agents they started and no longer mix up facts between pages fetched at the same time; skills and agents load from trusted folders in `permissions.additionalDirectories` of `.claude/settings.local.json`; and in `claude -p` tool calls that a `PreToolUse` hook deferred are no longer lost.

### Fixed

- Agents stop in `authBlocked` when the organization of a Claude account refuses Claude Code. Claude Code ends such a session with status 403 and its own text without `API Error`, such as `Your organization has disabled Claude subscription access for Claude Code …` or, from Claude Code 2.1.351 for Team and Enterprise members with no seat that includes Claude Code, an ended plan or a payment past due, `Claude Code can't use your Claude subscription …`, and kikimora took it for an ordinary error: every task failed at its first attempt and the monitor cycle failed at every interval. kikimora now reads the status from the `result` line (with a Claude Code that reports `api_error_status`), tasks stay in the queue, the reason is the text of Claude Code, and `kikimora resume` continues once the cause is removed.

## [0.31.0] - 2026-12-16

### Changed

- A session resumed after a usage limit continues on the credential the worker has when it resumes, as before, also when a conversation started on a Claude plan continues on a Console API key: Claude Code now stops `claude -p` before such a conversation goes on, so kikimora passes a resumed session `--allow-account-switch` (with Claude Code 2.1.341 or later, the npm package with its own Claude Code included) next to `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1`. `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=0` in the environment of the worker keeps Claude Code's check and leaves the flag out. The history of such a conversation goes to the organization of the key, and its usage is billed to the Console account.
- The Docker images pin Claude Code 2.1.348 instead of 2.1.347, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.87. This fixes a regression of Claude Code 2.1.347 (the 0.30.0 images): behind a gateway or cloud proxy that refuses a new beta header with a 403 naming it, every message failed and kikimora stopped the agents in `authBlocked` with the reason `API Error: 403 …`; Claude Code now goes on without that header. It also fixes two other regressions of 2.1.347: some HTTP MCP servers (`type: "http"` in `mcpServers`) losing their tools after a short network loss, and resumed sessions with a non-Claude model behind a gateway failing with a 400 at every message. kikimora passes the prompt over stdin, so a `!` shell line of a skill or custom command that uses its arguments is no longer run before the session when the arguments are more than one plain word; Claude gets its text with a note and can run it itself. This affects a project whose prompt starts with such a command; `!` lines that use no arguments work as before. A damaged `~/.claude.json` still ends `claude -p` with an error; with `CLAUDE_CODE_RESTORE_CONFIG_FROM_BACKUP=1` in the environment of the worker, Claude Code restores it from its newest good backup and goes on, losing the changes since that backup. When a hook managed by the organization couldn't run, timed out or returned invalid JSON, `claude -p` goes on and prints a warning on stderr, which kikimora logs as `session.stderr`. Claude Code's auto memory no longer presents `MEMORY.md` to Claude as instructions it must follow exactly; strict rules belong in `CLAUDE.md`. Signing out in a container that mounts the host's `.credentials.json` now also signs out the host and erases its saved plugin secrets. With OpenTelemetry turned on in the environment of the worker and a Claude sign-in, cost, token and API request data name third-party plugins and their skills; `OTEL_LOG_TOOL_DETAILS=0` keeps those names out. `/code-review` on Opus 5.5 and Fable below max effort looks for missed bugs and hides minor findings; `--include-nits` or `--include-pre-existing` shows them. In your own `claude -p` runs outside kikimora sessions, when a permission rule allows a program but not through `xargs`, Claude runs the program directly; kikimora sessions run with `--permission-mode bypassPermissions` and are not affected. Fixes an agent may notice: the usage limit message no longer repeats each time a background command or another notice wakes Claude at the limit; reopening a session no longer restarts a background command, agent or MCP call that was stopped; on Linux `pkill -f` no longer ends the Bash command that ran it; stopping a hook or shell command no longer ends an unrelated process that got the same process ID; Bash commands no longer start in the wrong folder when a shell startup file changes directory; Claude Code no longer signs the GitHub CLI (`gh` 2.103 and later) out by stopping a `gh` call while it renews its token; `~/.claude.json` is saved when the file is writable but its folder is read-only; `CLAUDE_CODE_MAX_TOOL_USE_CONCURRENCY` limits concurrent tool calls again; and a session resumed right after a compaction no longer overwrites its earlier file backups.

## [0.30.0] - 2026-12-15

### Changed

- The Docker images pin Claude Code 2.1.347 instead of 2.1.346, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.87. Claude Code now refuses to `rm` the home folder, a folder that contains it, the whole disk or a top-level system folder, even when a script runs `rm`: every Bash command of a session gets a `rm-guard` folder of the Claude Code config folder first on its `PATH`, whose `rm` checks the paths and then runs the real `rm`, so removing files and folders of the project works as before; if Bazel 8 or earlier rebuilds as you and the agent take turns, set `--action_env=PATH=<your PATH>` and `--host_action_env=PATH=<your PATH>` in its config. Claude Code no longer tells you to run `/login` when a firewall, proxy or organization policy refuses a request (403); kikimora stops the agents in `authBlocked` on a 401 or 403 answer as before, and the reason it shows is now `API Error: 403 …`. TLS now refuses trusted root and intermediate certificates that are not marked as a certificate authority, or that are limited to another use: behind a company proxy with its own CA, reissue them and remove old copies. When the environment of the worker sets `CLAUDE_CONFIG_DIR`, the instructions and rules in the user's `~/.claude` stop loading into sessions; to keep them, add `@~/.claude/CLAUDE.md` to the `CLAUDE.md` of that folder and link its `rules` to `~/.claude/rules`; the image does not set this variable. In skills and commands `$N` is now one digit (use `$ARGUMENTS[10]` for later arguments), and a `$N` after one or two capitals, such as `ID$1`, stays as written. Plugins of the account from the Claude apps now load in short `claude -p` runs too, as do plugins in `enabledPlugins` that were not on disk yet, so a session may list more plugins than before. Behind custom base URLs, gateways, Bedrock, Vertex and Foundry, the wait for a first response ends at 5 minutes (`CLAUDE_STREAM_IDLE_TIMEOUT_MS` raises it), requests carry one more beta header (`CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS=1` drops them all), and after an unexplained 400 error Claude Code retries once, then turns off optional API features for the rest of the conversation. In your own `claude -p` runs outside kikimora sessions, `Bash(rm *)` and `Bash(sed *)` allow rules no longer cover those commands when `xargs` runs them, and in Agent SDK apps read-only Bash commands with shell syntax need a permission or a `Bash` allow rule; kikimora sessions run with `--permission-mode bypassPermissions` and are not affected. In the last 7 days before an Enterprise Admin Console sign-in expires, `claude -p` prints a warning on stderr, which kikimora logs as `session.stderr`. Files that Claude saves from connectors and the web, when signed in to Claude, are readable only by their owner. With OpenTelemetry turned on in the environment of the worker, `gen_ai.request.model` drops the `[1m]` tag, `gen_ai.response.id` is the message ID, and exports over HTTP are retried. Fixes an agent may notice: Claude Code no longer crashes at startup on Linux where a seccomp profile blocks the `personality` system call; after a compaction Claude is no longer told to carry on with its last task without asking; MCP tools of an HTTP server no longer go missing for a whole session when its first list is cut off; sessions with `--mcp-config` are no longer refused after an admin removed `disableSideloadFlags`; `WebFetch` allow rules cover pages read through a subagent; subagents can write `.md` files whose names start with report, summary, findings or analysis; `SessionStart` hooks that append to `CLAUDE_ENV_FILE` no longer add the same lines at every resume; Claude no longer overwrites saved memories it has not read; and turns behind a gateway that drops effort settings no longer fail after a compaction.

## [0.29.0] - 2026-12-12

### Changed

- The Docker images pin Claude Code 2.1.346 instead of 2.1.341, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.87. A command with a `timeout` over 10 minutes is no longer stopped early in `claude -p`, so an agent session may now wait for such a command until its own limit ends; `executor.sessionTimeoutMs` stops the session as before. A result of a background MCP tool longer than 50,000 characters is saved to a file instead of going whole into the conversation, and an MCP server raises that limit with `anthropic/maxResultSizeChars`. A message that Anthropic's safeguards flag as cryptanalysis gets its reply from an older model (Fable 5.2 switches to Fable 5.1, Opus 5.5 to Opus 5), so a session on `opus` may show a second model in its usage. Claude Code no longer tells you to run `/login` when the API refuses a request for another reason, such as a blocked IP address; kikimora still stops a worker as `authBlocked` on a 401 or 403 reply, and the reason it shows is the text of Claude Code. `claude login` and `claude logout` now point to `claude auth login` and `claude auth logout` instead of starting a session. Outside kikimora sessions, which run with `--output-format stream-json` and `--permission-mode bypassPermissions` and are not affected, a `claude -p` with text or JSON output exits with status 1, not 0, when a skill or custom command can't build its prompt, and auto mode ignores approvals from hooks of skills, commands and agents, checks sandboxed Bash commands like any other (`sandbox.autoAllowBashIfSandboxed` no longer approves them) and checks edits to scripts that `PreToolUse` and `PermissionRequest` hooks run. `claude mcp get` hides secret header and environment values as `[REDACTED]`, so scripts that read them from there get that text. Where a user turned the Claude Code sandbox on (kikimora sessions don't), on Linux it starts the system's `bwrap` and `socat` even if others come first on `PATH`, keeps Claude Code's own program read-only, and managed `sandbox` settings with an invalid value are no longer ignored and can restrict commands or stop startup (`claude doctor` lists them). An organization's effort cap of `low` or `medium` now applies also when `CLAUDE_CODE_EFFORT_LEVEL` is `auto` or `unset`, or effort is a number. With OpenTelemetry turned on in the environment of the worker, failed turns have the status error on their spans, spans get `error.type`, request settings and tool names, `OTEL_LOG_TOOL_DETAILS` also names the tools offered to the model, and requests through an LLM gateway carry `cc_entrypoint` in `metadata.user_id` (`CLAUDE_CODE_ATTRIBUTION_HEADER=0` leaves it out). Claude Code also fixes subagents ending early without a result after they start a Monitor, long conversations failing with "Prompt is too long" after a large `CLAUDE.md` changes or when MCP tools are too large for one request, an unrelated program sometimes being ended when Claude Code stops a local MCP server, MCP servers being skipped for up to 15 minutes after their settings are corrected, Claude not seeing changes to an MCP server's tools without `tools.listChanged`, resumed conversations behind an `ANTHROPIC_BASE_URL` gateway switching to another model ID or losing the prompt cache, pictures and documents being removed from the conversation without notice, Bash commands of parallel subagents waiting for minutes where `git status` is slow, worktree sessions and subagents refusing ordinary Bash commands, and high memory use when Claude edits very large files.

## [0.28.0] - 2026-12-11

### Changed

- A session resumed after a usage limit continues on the credential the worker has when it resumes, even when the token or key changed while the worker waited, as before. Claude Code stops `claude -p` from continuing a session that another account or API key started (rolling out from Claude Code 2.1.341), so kikimora now sets `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` for a resumed session; a value of that variable set in the environment of the worker wins, so `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=0` there keeps Claude Code's check, and a fresh session is left as it was. The history of such a conversation goes to the account it continues on. This applies to the npm package with its own Claude Code as well.
- The Docker images pin Claude Code 2.1.341 instead of 2.1.337, as the `dev.kikimora.claude-code.version` label names it, and the `-browser` image pins `@playwright/mcp` 0.0.87 instead of 0.0.86 (Chromium 160), as `dev.kikimora.playwright-mcp.version` names it. Claude Code is now compiled ahead of time: on Linux it needs a stack limit of at least 540 KB, and it may fail to start with `vm.overcommit_memory=2` on the host or at some `ulimit -d` values under 7 GB; the default limits of Docker and systemd meet this. A worker on a stored Team or Enterprise login usually stops when that login expires, instead of continuing on a stored Console sign-in, and kikimora shows it as `authBlocked` when Claude Code reports the authentication error. Outside kikimora sessions, which run with `--permission-mode bypassPermissions`, a `claude -p` in accept-edits mode asks before each `mv` (add a `Bash(mv *)` rule where nothing can answer), and auto mode blocks browser actions from MCP servers when its safety check flags them. Plugins and skills from a `claude.ai` account now sync even with `DISABLE_TELEMETRY` or `DO_NOT_TRACK` set, so worker sessions with such a variable may start to see them. Numeric Claude Code variables keep their unit (`64k` means 64000), and durations like `60s` are ignored instead of read as 60. Claude Code also fixes resumed `claude -p` sessions missing earlier messages or refusing edits to unchanged files, the first message after a resume going twice, memory growing by a gigabyte with many edits of a large file, MCP tools staying unavailable after a slow reply from a remote server, remote MCP servers asking to sign in again when several sessions use them, images dropped from the conversation, and compaction failing with many large images; compaction now writes its summary directly, and subagents are less likely to get a costlier model than the session's. With `browser: true`, page snapshots have revision names (`Snapshot r1`) and action replies list the changes since the previous revision, an open dialog or file chooser no longer blocks `browser_navigate` or the tool that opened it, snapshots mark required fields and shorten link URLs, `browser_console_messages` and `browser_network_requests` include the service worker, and the browser is no longer exposed to other Playwright clients.

## [0.27.0] - 2026-12-05

### Changed

- The Docker images pin Claude Code 2.1.337 instead of 2.1.336, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.86. Claude Code now checks streamed replies for damage on the way and stops a damaged reply instead of running a tool call on incomplete input; when a session ends with the error `Reply damaged in transit`, kikimora retries the task like other transient errors, up to `maxTaskAttempts`, and `CLAUDE_CODE_DISABLE_STREAM_DAMAGE_CHECK=1` in the environment of the worker turns the check off. A `claude -p` run in auto mode now ends with `is_error: true` and exit code 1 when auto mode could not check an action; kikimora sessions run with `--permission-mode bypassPermissions` and are not affected, but a `claude -p` that a user or an agent starts in auto mode is, and `CLAUDE_CODE_DISABLE_UNCHECKED_ACTIONS_ERROR=1` turns it off. Claude Code 2.1.337 also uses less memory in `claude -p`, knows again after a compaction which MCP tools it had loaded when telemetry or feature flags are off, retries a conversation without the advisor when the API rejects the advisor's model, and blocks fewer messages because an earlier one in the conversation was flagged.

## [0.26.0] - 2026-12-04

### Changed

- The Docker images pin Claude Code 2.1.336 instead of 2.1.335, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.86. Two behaviours of Claude Code change in sessions on the image. When the Claude account belongs to an organization managed in Anthropic's Enterprise Admin Console, Claude Code now also applies the hooks and the status line set in that console, hooks saved there earlier included, so the organization's hooks may start to run in agent sessions; an admin of that organization changes them in the console. Managed hooks, managed MCP servers and credential helpers no longer get an `ANTHROPIC_BASE_URL` that such an organization sets. `WebFetch` now gives up after 30 seconds with no data from a site instead of a minute or more; set `CLAUDE_CODE_WEBFETCH_SILENCE_MS` in the environment of the worker to change the limit, `0` turns it off. Claude Code 2.1.336 also fixes a rare case of a session that stopped answering without an error (a regression of Claude Code 2.1.335, the version of the 0.25.0 images) and `claude -p` waiting up to 30 seconds at exit when the npm registry of a plugin refuses connections or can't be resolved.

## [0.25.0] - 2026-12-03

### Changed

- The Docker images pin Claude Code 2.1.335 instead of 2.1.334, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.86. Two behaviours of Claude Code change in sessions on the image. When the Claude account belongs to an organization managed in Anthropic's Enterprise Admin Console with "Allow local MCP servers" turned off, Claude Code no longer starts local MCP servers unless the admin's allowlist names them: in kikimora sessions that is the `memory` server of the executor (memory and `task_handoff`), the `playwright` server of `browser: true` and every `mcpServers` entry with `command`, while remote `http` and `sse` servers work as before; an admin of that organization lifts it by turning the switch on or adding those servers to the allowlist. Claude Code plugins that a `claude -p` session fetches on its first start (enabled in the project's Claude Code settings but not yet in the Claude Code home directory) may only load from the next session on.

## [0.24.0] - 2026-12-02

### Changed

- The Docker images pin Claude Code 2.1.334 instead of 2.1.333, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.86. Two behaviours of Claude Code change in sessions on the image. Auto-compaction on models with a 1M context window may now compact a conversation near 400K tokens instead of just before 1M (Claude Code rolls this out gradually); to keep another threshold, set `CLAUDE_CODE_AUTO_COMPACT_WINDOW` (for example `1M`) in the environment of the worker, or `autoCompactWindow` in the Claude Code settings. The built-in Privacy plugin of Claude Code now also refuses a tool call that sends the email of the git configuration as the identity of a client (for example in a `User-Agent`), and runs with an API key too; disabling the Privacy plugin in the Claude Code settings turns it off.

## [0.23.0] - 2026-12-01

### Changed

- The Docker images pin Claude Code 2.1.333 instead of 2.1.332, as the `dev.kikimora.claude-code.version` label names it; the `-browser` image keeps `@playwright/mcp` 0.0.86. The `.jsonl` session transcript leaves out the `keep_alive` lines, a liveness signal without content that Claude Code prints from this version while a session waits for background work, so they add no entries to the transcript or to the session views built from it.

## [0.22.0] - 2026-11-29

### Changed

- The Docker images pin Claude Code 2.1.332 instead of 2.1.293, and the `-browser` image `@playwright/mcp` 0.0.86 instead of 0.0.80, with the Chromium build of Playwright 1.66; the `dev.kikimora.claude-code.version` and `dev.kikimora.playwright-mcp.version` labels name them. `docker-compose.yml` no longer carries a default Claude Code version: the build uses the one of the `Dockerfile`, and `CLAUDE_CODE_VERSION` set in the shell still overrides it.
- The browser of `browser: true` stays open for the whole session, as before: from 0.0.81 `@playwright/mcp` closes a headless browser after an hour without browser tool calls, which would drop the pages, cookies and sign-ins of the isolated profile, so kikimora turns that timeout off (`PLAYWRIGHT_MCP_IDLE_TIMEOUT=0`).

## [0.21.2] - 2026-11-14

### Fixed

- A session whose process ends on its own with an error, or that a signal ends mid-run (a crash, a `SIGABRT` of a process that could not start a thread, a kill by the memory limit of a resource pool), now names the cause in the error of its task and of `cycle.finished`, `task.finished` and `summary.finished`: the error ends with the last stderr lines of the process (up to 5, each cut at 300 characters), as `Process terminated by signal SIGABRT; last stderr: …`, instead of the bare exit code or signal. A session without stderr output, or one the worker stopped itself (a timeout, an abort), keeps the error it had.

## [0.21.1] - 2026-11-10

### Fixed

- The health check of the Docker image no longer piles up hung processes: it kills `kikimora status --json` after 8 s, before Docker gives up on the check at 10 s, so a container whose worker is slow to answer (a restart of every agent of a busy machine) no longer runs out of memory and stays `unhealthy`. `kikimora status` and every other control command now give up 5 s after they start waiting for the worker, also when it keeps the connection busy without finishing its answer.

## [0.21.0] - 2026-11-02

### Added

- A task can name its source: the monitor's task report takes an optional `sourceLabel` (a short label such as `ENG-142`, `#3021` or `acme/shop#57`) and `sourceUrl` (its http(s) address), and `kikimora tasks add` takes `--source` and `--source-url`. The source travels with the task into `kikimora tasks list --json`, a `Source:` line of the executor's and the summarizer's prompt, `task.started` and `task.finished`, the recent outcomes of `kikimora status --json` and the task's memory entry (`kikimora memory recent|search --json`, `memory_search`, `memory_get`). An invalid source in a report is dropped and the task kept. `task.started` now also carries `attempt` and `maxAttempts`. A task without a source, and every task, event and memory entry from before, looks as before; the memory database gains two columns on the first start.

## [0.20.0] - 2026-11-01

### Added

- With `--verbose` the headless log carries the whole conversation of a session: the new `session.thinking` for each thinking block, the new `session.toolResult` for every successful tool result, and on `session.tool` the `toolUseId` and the tool `input` itself; every content event (`session.text` too) names its `sessionId`, and `toolUseId` pairs a call with its result and with the session transcript. Thinking, results and inputs longer than 4,000 characters are cut and marked `truncated` or `inputTruncated`. Without `--verbose`, the `.log` transcript and the dashboard look as before.

### Changed

- `session.toolError` now carries the original text of the failed result, line breaks and indentation kept, up to 4,000 characters with `truncated`, instead of its first 20 trimmed lines, plus `sessionId` and `toolUseId`.

## [0.19.0] - 2026-10-31

### Added

- An executor session can mark its task as handed off to a human with the new `task_handoff` tool of its memory server (`mcp__memory__task_handoff`), giving a one-line reason. The mark shows as `handedOff: true` and `handoffReason` in `task.finished`, in the task of `kikimora tasks list --json`, in the recent outcomes of `kikimora status --json` and in the task's memory entry (`kikimora memory recent|search --json`, `memory_search`, `memory_get`), also when the session failed or was stopped by the usage limit and resumed later, while other tasks ran; the task's status, `ok` and retries keep their meaning. A task without the mark, and every task, event and memory entry from before, looks as before; the memory database gains two columns on the first start.

## [0.18.0] - 2026-10-29

### Added

- The Docker image now ships the OpenSSH client (`ssh`, `scp`, `ssh-keygen`) and `ps` from procps, in both the default and the `-browser` variant, so an agent can use git over SSH and inspect its processes without installing anything, and the `ssh-keygen` step of the credentials setup works in the container as documented. The image carries no SSH server.

## [0.17.0] - 2026-10-28

### Added

- `session.killed` in the headless log now names the session it stopped: `sessionId` once Claude Code reported `init`, and the `taskId` (executor, summarizer) or `cycle` (monitor) of the session, the same ids as its `session.init`, so with sessions running in parallel the log tells which session a timeout, a drain deadline or a signal killed and which task it lost. Unknown ids are left out, never `null`.

## [0.16.3] - 2026-10-24

### Fixed

- `memory_search` slowed down on a query word found in most of memory, such as "the", because picking the latest among many equally matching entries scanned all the kept matches for each one; at a limit of 50 over 20 000 entries the search took more than twice as long as needed. The pick now drops an entry that cannot make the list after one comparison and finds the place of the others by a binary search, so such a search takes less than half the time, with the same matches in the same order.
- The lockfile moves two dependencies of `@modelcontextprotocol/sdk` to fixed releases, `body-parser` 2.4.0 (a high denial-of-service advisory on compressed request bodies) and `fast-uri` 3.1.9 (four advisories on URI parsing and normalization), within the ranges the SDK already allows, so `pnpm audit` reports no known advisory again. The memory MCP server behaves as before.

## [0.16.2] - 2026-10-24

### Fixed

- `memory_search` lost the attempts at an issue when the query mixed the issue number with several common words, such as "how did we fix the test for 53035": the common words together outweighed the one rare number, so entries that shared only them came first, and in a memory where many entries share such a question none of the attempts came back. A query word now counts twice for an entry whose task id or title contains it, so the attempts at the issue come back newest first, ahead of other entries that only mention its number; plain-word queries such as "how did we fix the blog search" still find the entry about the topic, and `order: "rank"` is unchanged.

## [0.16.1] - 2026-10-24

### Fixed

- A resumed session that an authentication failure stopped, or that hit the usage limit again without reporting a cost, kept the cost baseline of the earlier limit hit, so the next resumed run reported part of the spend a second time in `task.finished`. The baseline now follows the last running total Claude Code reported for the session, and every path that moves it reports the difference, so the costs of a task add up to its spend on these paths too.
- A session that the usage limit stopped again as soon as it resumed, before it did any work, recorded the new hit as its stop, so the resume note named the last retry and understated the wait. The note now names the original stop and the whole wait; a session that called a tool or added cost between two hits still names its latest stop, also when the first hit or the last run reported no cost.
- After a session that could not be resumed, the fresh session started with no memory entry of the interrupted attempt, because a limit hit skips the summary. The executor now summarizes the interrupted run from its logs before the fresh session starts, and the summarizer finds a session's log files on disk, so the summary of a resumed session also covers the runs logged before a worker restart.
- `memory_search` picked its matches by relevance before it listed them newest first, so a one-word query such as an issue number with more matches than the limit kept the shortest entries and could drop the latest attempts at a task. It now picks the entries that contain the most of the query's words, each word weighted by how rare it is in memory and the latest entry winning among equals, so the latest attempts at a task come first while a query in plain words such as "how did we fix the blog search" still finds the entry about the topic rather than the newest entries that share its common words; a word repeated in another case counts once; `order: "rank"` is unchanged.

## [0.16.0] - 2026-10-24

### Changed

- A task attempt that the Claude usage limit stops now resumes its Claude Code session after the reset (`claude --resume`), with a note on when the limit hit and how long the worker waited, instead of starting the task over in a fresh session; the work and the cost of the interrupted attempt are no longer lost. The resumed session is told that the repository, the pull request, `/tmp` and subagents may have changed during the wait, so it re-checks the state before it continues, and its `task.finished` reports only the cost of the resumed run, so the costs of one task add up to the real spend. A session that cannot be resumed (`failureReason` `resumeFailed`) returns the task to the queue without spending the attempt, and the next pass runs a fresh session under a new admission ticket; every other failure still retries in a fresh session. `tasks.list` shows the session to resume as `resume`, `task.started` as `resumedSessionId`, and the memory summary of a resumed session reads all of its log files.
- The agents' `memory_search` tool picks its best matches and lists them newest first, so the latest attempts at a task come before older ones while a query of several words still finds the relevant entry; it takes `order: "rank"` to list them best match first. Equally relevant entries rank newest first in every search.

### Fixed

- The package requires `@modelcontextprotocol/sdk` 1.32.1 or later instead of 1.29.0, so an install can no longer keep an SDK release with its known high advisories. The lockfile moves the SDK's dependencies to fixed releases as well (`proxy-addr` 2.0.8, `fast-uri` 3.1.8, `ip-address` 10.7.4, `hono` 4.13.13, `qs` 6.16.1), and `pnpm audit` reports no known advisory. The memory MCP server behaves as before.
- The package requires `zod` 4.6.6 or later instead of 4.4.3, which closes a high advisory (GHSA-mrhx-c7xc-m3w5): validating an oversized constrained collection could exhaust memory.
- A task attempt that ended by its session timeout got no memory entry, because its result lost the session id. The id now comes from the session's start, so the attempt is summarized from its log like any other failure, and `task.finished` carries its `sessionId`.

## [0.15.1] - 2026-10-22

### Changed

- The Docker image pins Claude Code 2.1.293 instead of 2.1.284. Its `haiku` alias resolves to Claude Haiku 5.5 instead of Claude Haiku 4.5, so an agent on the default monitor model moves to Haiku 5.5 with this release, and a container runs the same models as a worker on a host with Claude Code 2.1.293.

### Fixed

- `authKind` reports `apiKey` for a Console sign-in with a stored API key, which Claude Code 2.1.286 and later report as the `api_key` method of `claude auth status`, instead of `unknown`.

## [0.15.0] - 2026-10-19

### Added

- The control requests `memory.recent` and `memory.search` take an optional `beforeId`, which returns only the entries older than that id, and an optional `ok`, which keeps the entries of tasks that succeeded or failed, so a client can page through the whole memory instead of the newest 100 entries. `memory.search` also takes `"order":"newest"` to return its matches newest first; the default stays best match first, and the `memory_search` tool of the agents is unchanged.

## [0.14.0] - 2026-10-19

### Added

- `kikimora tasks delete <id>`, `kikimora tasks delete --status done|failed|cancelled`, the dashboard commands `/delete` and `/purge` and the control request `tasks.delete` delete finished tasks, which until now stayed in `tasks.json` for good. A pending or running task and an unknown id are refused. The monitor's report is deduplicated against the stored tasks, so a deleted id that the monitor reports again comes back as a new task.

## [0.13.0] - 2026-10-16

### Added

- A [session launcher](docs/deployment.md#session-launcher) can refuse a session by exiting with 75 before Claude Code starts. The executor then returns the task to the queue without spending an attempt and tries again after 30 s, and the monitor repeats the cycle after 30 s, a requested check included; before, the task failed for good.
- A session that a launcher started and that ends by `SIGKILL`, or whose launcher exits with 137, without the worker stopping it, is reported as killed by the pool memory limit (`poolMemoryLimit`) and retried like other transient failures, up to `maxTaskAttempts`.
- `task.finished`, `cycle.finished`, `summary.finished` and the recent outcomes in `kikimora status` carry the session's `failureReason`, so a supervisor can show why a session failed. Without a launcher, sessions fail and retry as before.

## [0.12.0] - 2026-10-16

### Added

- `KIKIMORA_SESSION_LAUNCHER` starts every monitor, executor and summarizer session through a command of yours, given as a JSON array; the launcher learns the session's role, admission pool and ticket from `KIKIMORA_SESSION_ROLE`, `KIKIMORA_ADMISSION_POOL` and `KIKIMORA_ADMISSION_TICKET`, so a supervisor can place each session in a resource pool before Claude Code starts. Without the variable sessions start as before.
- The new `session.spawned` log event reports each session's pid, role, pool and ticket, and `status` shows the pid on a held admission slot while the session process runs.
- `kikimora memory export <path>` and the control request `memory.export` copy `memory.db`, the session index included, to a new file while the agents keep working, as a consistent SQLite snapshot that Kikimora opens on any machine.

### Changed

- A session that times out, is aborted or outlives a drain deadline is stopped together with the MCP servers, shells and other processes it started: on Linux and macOS through its own process group, on Windows with `taskkill /T`. Closing the terminal (`SIGHUP`) now stops the worker the way Ctrl+C does.

## [0.11.0] - 2026-10-15

### Added

- `KIKIMORA_ADMISSION=external` lets a supervisor such as Kikimora Cloud decide when sessions start: each monitor cycle and each task waits in the new `admissionWait` phase until the control request `admission.grant` admits it, holds the slot through the session and the memory summary, and gives it back afterwards, so many workers can share one machine without reserving it; `status` reports the admission state and new `admission.*` log events follow it. Without the variable nothing changes.

## [0.10.0] - 2026-10-01

### Added

- `kikimora check`, the dashboard command `/check` and the control request `monitor.check` run a monitor cycle now instead of waiting for the interval, also outside the working hours. A paused or draining worker and a running usage limit refuse it; a cycle already in progress is reported instead of doubled.

## [0.9.2] - 2026-09-30

### Changed

- Sessions run with `--settings '{"attribution":{"commit":"","pr":""}}'`, so Claude Code no longer adds a `Co-Authored-By` trailer to the commits and pull requests an agent makes.

## [0.9.1] - 2026-09-29

### Changed

- The Docker image pins Claude Code 2.1.284 instead of 2.1.268. Its `opus` alias resolves to Claude Opus 5.5, so an agent on the default executor model moves to Opus 5.5 with this release.

## [0.9.0] - 2026-09-25

### Added

- Tab completes command values in the TUI (agents, models, effort levels, `off`), and the input shows the missing arguments as a gray hint, e.g. `/model <agent> <model>`.
- Readline keys in the command line and in the prompt editor: Ctrl+A/E, Ctrl+W, Ctrl+U/K, Alt+←/→ and forward Delete.
- PgUp/PgDn scrolls `/tasks`, `/memory`, `/config` and `/help`; the panel border shows the visible range.
- Below 100 columns the dashboard shows one agent at a time with tabs; Tab switches between them.
- A spinner marks a running session, and the task table spins next to the task in progress.

### Changed

- The TUI is redesigned: panels carry their title, model and last outcome in the border, the header is one line, and a status bar at the bottom shows the view, one dot per agent and the keys that apply right now. Hierarchy comes from weight (bold titles, plain content, dim metadata), so titles no longer blend with the text below them.
- Command results appear in the status bar with ✔/✖/⚠ for five seconds and no longer shift the layout.
- Durations read `3.7s`, `42s`, `12m 05s`, `1h 02m`; costs show three decimals below a dollar; reset times read `14:00`, `tomorrow 09:00` or `Mon 09:00`. Glyphs are single-width, with no emoji.
- The task table has aligned status, id, title and age columns, and a failed task's error sits on its own line.
- Each session starts with a divider line (model, tools, session id), so consecutive sessions in a panel no longer run together.
- `/help` groups commands by topic; `/config` names the command that changes each entry and uses two columns on wide terminals.
- The setup wizard puts each question in the editor border, summarizes the first answer during the second step, and shows line and character counts.

### Fixed

- The task table no longer glues the `in progress` status to the task id.
- `/config` no longer silently cuts off entries that do not fit on the screen.
- The prompt editor no longer grows past the screen when long lines wrap; the viewport and the arrow keys follow wrapped rows.
- A failed `/prompt` or `/context` save now shows its error inside the editor instead of behind it.
- The header says `1 cycle` instead of `1 cycles`.

## [0.8.1] - 2026-09-19

### Changed

- The dashboard and the setup wizard are black and white. Color marks states only: green for done and successful, yellow for pending and warnings, red for failures, cyan for work in progress. A task count of zero is gray.

## [0.8.0] - 2026-09-19

### Changed

- **Breaking:** the project is renamed from Brownie to Kikimora. Kikimora reads none of the old names, so an existing installation needs the manual steps below.

  | What                       | Before                                                                | After                                                                     |
  | -------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
  | npm package                | `@brownie-labs/brownie`                                               | `@kikimoradev/kikimora`                                                   |
  | binary                     | `brownie`                                                             | `kikimora`                                                                |
  | project directory          | `.brownie/`                                                           | `.kikimora/`                                                              |
  | global configuration       | `~/.brownie/config.json`                                              | `~/.kikimora/config.json`                                                 |
  | log format variable        | `BROWNIE_LOG_FORMAT`                                                  | `KIKIMORA_LOG_FORMAT`                                                     |
  | paused start variable      | `BROWNIE_START_PAUSED`                                                | `KIKIMORA_START_PAUSED`                                                   |
  | control socket variable    | `BROWNIE_CONTROL_SOCKET`                                              | `KIKIMORA_CONTROL_SOCKET`                                                 |
  | auto-updater variable      | `BROWNIE_DISABLE_AUTOUPDATER`                                         | `KIKIMORA_DISABLE_AUTOUPDATER`                                            |
  | control socket file name   | `brownie-<uid>-<hash>`                                                | `kikimora-<uid>-<hash>`                                                   |
  | memory MCP server name     | `brownie-memory`                                                      | `kikimora-memory`                                                         |
  | container images           | `ghcr.io/brownie-labs/brownie`                                        | `ghcr.io/kikimoradev/kikimora`                                            |
  | OCI labels                 | `ai.brownie.claude-code.version`, `ai.brownie.playwright-mcp.version` | `dev.kikimora.claude-code.version`, `dev.kikimora.playwright-mcp.version` |
  | container user and home    | `brownie`, `/home/brownie`                                            | `kikimora`, `/home/kikimora`                                              |
  | compose service and volume | `brownie`, `brownie-home`                                             | `kikimora`, `kikimora-home`                                               |

  To migrate:
  - install `@kikimoradev/kikimora`;
  - rename the project directory: `mv .brownie .kikimora`;
  - rename the global configuration directory, if present: `mv ~/.brownie ~/.kikimora`;
  - rename the environment variables in systemd units, compose files and shells;
  - in Docker, configure `gh`, `ssh` and `git` again in the new `kikimora-home` volume, since the old `brownie-home` volume is no longer mounted.

  At the default socket path, the `kikimora` CLI does not find a worker started from `brownie`; restart the worker after the upgrade.

## [0.7.0] - 2026-09-17

### Added

- A drain stops a worker after its running work finishes. `kikimora drain [--timeout <ms>] [--json]`, `/drain` in the dashboard and the `drain` control command start it ([docs/deployment.md](docs/deployment.md#stopping-the-worker), [docs/control.md](docs/control.md)).
  - Both agents finish their current work, an executor session together with its memory summary, and start nothing new. The process exits `0` once both are idle.
  - The command answers at once with `{"state":"draining","since":…,"until":…}`.
  - `--timeout` (`timeoutMs` on the socket, at most 24 hours) sets a deadline after which what still runs is killed.
  - A repeated request returns the first acknowledgement and does not move the deadline. `resume` is refused while draining.
  - `kikimora status` shows the drain (`drain` in the JSON document).
  - The headless log gains `worker.draining`. `worker.stopped` carries `drained`, plus `forced` when the deadline or a signal cut the drain short.
- `shutdownGraceMs` in `.kikimora/settings.json` turns `SIGTERM` into a drain with that deadline ([docs/deployment.md](docs/deployment.md#stopping-the-worker)).
  - `docker stop`, or `systemctl stop` on a unit with `KillMode=mixed`, then lets a running session finish.
  - The worker exits `0` once both agents are idle (`worker.stopped signal=SIGTERM drained=true`), or kills what still runs when the grace is up.
  - The default `0` keeps the immediate stop. `SIGINT` stops at once, and a second signal of either kind during a drain stops at once too.
  - A patched value applies to the next signal.

### Changed

- A stop timeout shorter than the shutdown grace makes the supervisor send `SIGKILL` in the middle of the drain. `docs/deployment.md` now says to set `stop_grace_period` (Compose) or `TimeoutStopSec` (systemd) at least 10 s above `shutdownGraceMs`. It also notes that `docker stop -t 10` kills the worker after 10 s regardless of the grace. Under systemd the unit also needs `KillMode=mixed`, which the runbook's unit now sets. The default `control-group` sends `SIGTERM` to the `claude` sessions as well, so they die as the grace begins and the executor's task is marked failed ([docs/deployment.md](docs/deployment.md#stopping-the-worker)).
- A pause or a drain that arrives while an agent prepares its next session (reading the prompts, writing the MCP configuration) now takes effect before that session starts. The monitor skips the cycle. The executor returns the task it has just claimed to the queue with its attempt given back. Previously that one session still ran.
- After a signal has stopped the worker, while it kills sessions and closes its logs, any further signal ends the process at once. Previously only a repeat of the same signal did, and the other signal was ignored.

## [0.6.0] - 2026-09-14

### Added

- Custom MCP servers in `.kikimora/settings.json` ([docs/configuration.md](docs/configuration.md#mcp-servers)).
  - Declare them once under `mcpServers` in the Claude Code entry format: `command`/`args`/`env` for stdio, `type`/`url`/`headers` for `http` and `sse`. `${VAR}` expansion keeps secrets in the environment.
  - Give each agent the servers it needs through `monitor.mcpServers` and `executor.mcpServers`.
  - A name that no server declares, or one of the reserved `memory` and `playwright`, fails validation at the offending path.
  - The executor still gets the memory server in addition to its list, and the summarizer still gets none.
  - A change applies to the next session without a restart.
- `browser: true` gives the monitor and the executor a browser. The bundled `playwright-mcp` runs headless with an isolated profile and writes screenshots and downloads to `.kikimora/data/playwright`, which `.kikimora/.gitignore` excludes. It needs the `-browser` image; preflight reports a missing binary at startup, before the first session.
- The reference image includes the Docker buildx plugin next to the compose plugin, so an agent can run `docker buildx build` without installing it.
- An optional `.kikimora/prompts/context.md` describes the workspace the agents work in: repositories, APIs, anything the project needs them to know ([docs/prompts.md](docs/prompts.md), [docs/control.md](docs/control.md)).
  - It is appended to both project prompts; for the executor, ahead of the `## Task to complete` section.
  - It is re-read before each session, so an edit applies to the next one. Without the file, the prompts are unchanged.
  - Edit it with `/context` in the dashboard, with `kikimora context get|set [file|-]` from a shell, or over the socket with `context.get` / `context.set`. An empty `context.set` clears it.
- A machine-readable transcript next to each session log ([docs/deployment.md](docs/deployment.md#session-transcripts)).
  - Next to `.kikimora/logs/<agent>/<day>/<time>-<sessionId>.log`, kikimora writes a `.jsonl` of the same name with the raw Claude Code stream.
  - Each line is one event in a `{"ts":…,"event":{…}}` envelope: `ts` in UTC, `event` unchanged, so new message types are kept.
  - Token deltas are left out, because the assistant blocks carry the full text. A non-JSON line from the CLI is kept as `{"ts":…,"raw":"…"}`, cut to 500 characters.
  - Kikimora does not delete these files; prune them yourself.
- `kikimora sessions list [--agent] [--task] [--before] [--limit]` and `kikimora sessions show <id> [--log]` ([docs/control.md](docs/control.md#the-session-index)).
  - They read a `sessions` table in `.kikimora/data/memory.db`, also exposed as the `sessions.list` and `sessions.get` control commands.
  - A session is indexed when it starts and closed with its outcome when it ends: agent, task or cycle, model, start and finish, `ok`, failure reason, cost, turns, and the paths of both transcript files.
  - The paths are relative to `.kikimora/`, so the index stays valid in a container and on its host.
  - A session killed before Claude Code reported a result is closed without a cost.
  - `sessions.get` returns metadata only, because a socket reply is one line and an executor transcript can be megabytes. Read the files with `--log` or from the volume.
- `sessionId` on `task.finished`, `cycle.finished` and `summary.finished`, and `taskId`/`cycle` on `session.init`, in the headless log and in the recent outcomes of `kikimora status`. They link an outcome to the session that produced it.
- `kikimora init` provisions a whole project in one non-interactive call ([docs/deployment.md](docs/deployment.md#provisioning-without-a-terminal)).
  - `--settings <file>` writes `.kikimora/settings.json` and `--context <file>` the context file, next to the two prompts.
  - The settings document is checked against the worker's schema **before** anything is written. A typo fails with the worker's own `Invalid configuration (.kikimora/settings.json): …` and exit 1, and the project is left unchanged.
  - The document is stored as written, without defaults filled in.
  - `--force` now covers every file the call writes, settings and context included.
  - `--settings` and `--context` on their own are a complete invocation, enough to refresh the configuration of a project that already has its prompts.

### Changed

- Agent sessions no longer inherit MCP configuration from outside kikimora.
  - Each session gets `--mcp-config` pointing at a file kikimora composes for that agent (`.kikimora/data/mcp/<agent>.json`), plus `--strict-mcp-config`.
  - A repository's `.mcp.json`, `~/.claude.json` and `.claude/settings.json` are ignored. A checkout the agents work on is untrusted input and can no longer add a server to a session.
  - If you registered Playwright in `.mcp.json`, set `"browser": true` in its place.
  - The configuration is no longer passed in `argv`, where any process in the container could read it with `ps`.

## [0.5.1] - 2026-09-14

### Changed

- The JSON log carries the full text of what an agent said.
  - Before, `session.text` and `session.toolError` were cut to 500 characters, with whitespace flattened, before they left the worker. A supervisor storing the stream could not recover the rest.
  - The cut now happens in the pretty formatter only. `--log-format pretty` output is unchanged, and `--log-format json` keeps the text intact, newlines included.
  - Tool output on `session.toolError` joins its lines with newlines in place of spaces. It stays bounded by the existing limit of 20 lines of 300 characters.

## [0.5.0] - 2026-09-11

### Added

- `kikimora tasks|settings|prompt|memory` subcommands and a documented wire protocol on the control socket ([docs/control.md](docs/control.md)). From a shell or your own tooling you can:
  - list, add, retry and cancel tasks;
  - read or patch settings live, as a sparse JSON merge where `null` deletes a key, validated before writing;
  - read or replace the project prompts;
  - query long-term memory.
- `KIKIMORA_CONTROL_SOCKET` moves the control socket to a path both a container and its host can see. The worker creates the directory, and the CLI reads the same variable.
- `--paused` (env `KIKIMORA_START_PAUSED=1`) starts a headless worker with both agents paused, so a supervisor decides when they start.
- Credential failures pause the agents without using up retries.
  - A rejected token (`401`, `Not logged in`) returns the task to the queue without consuming an attempt.
  - Both agents pause in the new `authBlocked` phase, visible in the dashboard, in `kikimora status` and in the `monitor.authBlocked` / `executor.authBlocked` log events.
  - They stay paused until `kikimora resume` or `/start`.
  - Preflight runs `claude auth status --json` and refuses to start when no login is configured.
- Prebuilt container images on GHCR, published for `linux/amd64` and `linux/arm64` with each release ([docs/deployment.md](docs/deployment.md#prebuilt-images)).
  - `ghcr.io/kikimoradev/kikimora` is the image the reference `Dockerfile` builds.
  - The `-browser` variant adds Chromium (run headless) and a pinned `@playwright/mcp`, installed globally as `playwright-mcp`, for agents that browse the web through MCP.
  - Tags: `<version>`, `<major>.<minor>` and `latest`. Use them in `docker-compose.yml` with `image:` in place of `build:`.
- `kikimora version [--json]` and the `{"cmd":"version"}` control request expose a running worker's identity: kikimora, Claude Code CLI and Node versions, pid, start time, project directory, and `authKind` (`apiKey`, `oauth`, `claude.ai` or `unknown`; the secret is not included). `kikimora status --json` carries the same fields, and the headless `worker.started` event logs the versions and `authKind`. `kikimora --version` is unchanged.

### Changed

- The `Dockerfile` names its stages. `runtime` is the image it built before and remains the default target of `docker build .`. `browser` is the new variant (`docker build --target browser .`). `docker-compose.yml` targets `runtime` explicitly.
- `kikimora status` starts with an identity line (`kikimora <version> · claude <version> · auth <kind> · pid <pid> · …`). A CLI that sends a worker started from an older kikimora a command the worker predates gets a restart hint in place of `Unrecognized control request.`
- The Docker image pins the Claude Code version (`CLAUDE_CODE_VERSION`, overridable from `docker-compose.yml`) and disables both auto-updaters, so a container runs the CLI version it was built with.

## [0.4.0] - 2026-09-03

### Added

- `fable` joins the model aliases accepted by `/model` and `settings.json` (`monitor.model`, `executor.model`, `summarizer.model`), with the full `low` to `max` effort range. Defaults are unchanged.

## [0.3.1] - 2026-07-13

### Changed

- Upgraded runtime dependencies, notably ink 6 → 7 and zod 3 → 4.

### Fixed

- Suppress the `ExperimentalWarning: SQLite is an experimental feature` message that Node printed on each invocation. The CLI shebang and the spawned memory MCP server now pass `--disable-warning=ExperimentalWarning`, and so do the `start` and `dev` scripts. `kikimora --version`, `kikimora update` and the other commands start without the warning.

## [0.3.0] - 2026-07-09

### Added

- Self-update.
  - `kikimora update` (with `--check`) compares the installed version against the npm registry and installs the newest release with the package manager that installed it (npm, pnpm, yarn or bun).
  - A running worker also checks in the background. When `autoUpdate` is on (the default), it installs new versions, which apply on the next restart. The dashboard header and the `update.available` / `update.installed` headless events report them.
  - Configure it in the new global `~/.kikimora/config.json`, or turn it off with `KIKIMORA_DISABLE_AUTOUPDATER=1`.

## [0.2.0] - 2026-07-09

### Changed

- The Docker image now ships Python 3 (with `pip` and `venv`) and the Docker CLI with the compose plugin, next to Node, plus a developer baseline: `gh`, `jq`, `ripgrep`, `make`, `build-essential`, `curl`.
- The agent provisions other runtimes itself through the host's Docker socket, which `docker-compose.yml` now mounts. Grant socket access on Linux with `DOCKER_GID`.
- Credentials (`gh`, `ssh`, `git`) configured inside the container persist across restarts and rebuilds in a named `kikimora-home` volume.

## [0.1.0] - 2026-07-08

Initial release.

### Added

- Two-agent worker loop: a monitor that checks your sources on an interval and reports tasks as structured JSON, and an executor that completes them one at a time with full tool access.
- Long-term memory (SQLite + FTS5), written by a summarizer after each executor session and exposed to the executor over MCP (`memory_search`, `memory_get`).
- Interactive TUI modelled on Claude Code: live agent status, dashboard, agent, task and memory views, slash commands with history and tab completion.
- Runtime configuration (`/model`, `/effort`, `/interval`, `/hours`, `/days`, `/prompt`), saved to `.kikimora/settings.json` and applied without a restart.
- Working hours and days for the monitor. In a terminal the agents start paused and run after `/start`.
- Usage-limit handling: when Claude Code reports its 5-hour or weekly limit, both agents wait with a countdown and resume after the reset. Interrupted tasks return to the queue without using up a retry.
- Retries for transient failures; other failures mark the task failed at once. Stalled tasks recover on restart.
- Headless mode for servers: line logs (pretty or NDJSON), a local control socket, and the `kikimora status` / `pause` / `resume` commands.
- Non-interactive `kikimora init` for provisioning, plus a first-run wizard in the terminal.
- Reference `Dockerfile` and `docker-compose.yml`.

[Unreleased]: https://github.com/kikimoradev/kikimora/compare/v0.36.0...HEAD
[0.36.0]: https://github.com/kikimoradev/kikimora/compare/v0.35.0...v0.36.0
[0.35.0]: https://github.com/kikimoradev/kikimora/compare/v0.34.0...v0.35.0
[0.34.0]: https://github.com/kikimoradev/kikimora/compare/v0.33.0...v0.34.0
[0.33.0]: https://github.com/kikimoradev/kikimora/compare/v0.32.0...v0.33.0
[0.32.0]: https://github.com/kikimoradev/kikimora/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/kikimoradev/kikimora/compare/v0.30.0...v0.31.0
[0.30.0]: https://github.com/kikimoradev/kikimora/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/kikimoradev/kikimora/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/kikimoradev/kikimora/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/kikimoradev/kikimora/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/kikimoradev/kikimora/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/kikimoradev/kikimora/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/kikimoradev/kikimora/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/kikimoradev/kikimora/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/kikimoradev/kikimora/compare/v0.21.2...v0.22.0
[0.21.2]: https://github.com/kikimoradev/kikimora/compare/v0.21.1...v0.21.2
[0.21.1]: https://github.com/kikimoradev/kikimora/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/kikimoradev/kikimora/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/kikimoradev/kikimora/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/kikimoradev/kikimora/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/kikimoradev/kikimora/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/kikimoradev/kikimora/compare/v0.16.3...v0.17.0
[0.16.3]: https://github.com/kikimoradev/kikimora/compare/v0.16.2...v0.16.3
[0.16.2]: https://github.com/kikimoradev/kikimora/compare/v0.16.1...v0.16.2
[0.16.1]: https://github.com/kikimoradev/kikimora/compare/v0.16.0...v0.16.1
[0.16.0]: https://github.com/kikimoradev/kikimora/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/kikimoradev/kikimora/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/kikimoradev/kikimora/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/kikimoradev/kikimora/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/kikimoradev/kikimora/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/kikimoradev/kikimora/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/kikimoradev/kikimora/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/kikimoradev/kikimora/compare/v0.9.2...v0.10.0
[0.9.2]: https://github.com/kikimoradev/kikimora/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/kikimoradev/kikimora/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/kikimoradev/kikimora/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/kikimoradev/kikimora/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/kikimoradev/kikimora/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/kikimoradev/kikimora/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/kikimoradev/kikimora/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/kikimoradev/kikimora/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/kikimoradev/kikimora/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/kikimoradev/kikimora/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/kikimoradev/kikimora/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/kikimoradev/kikimora/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/kikimoradev/kikimora/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/kikimoradev/kikimora/releases/tag/v0.1.0
