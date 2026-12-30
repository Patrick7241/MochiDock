---
name: mochidock-agent-setup
description: Download, build, and launch MochiDock on macOS, then connect selected coding agents (Claude Code, Codex, Qoder, Hermes) so the desktop pet announces finished tasks and permission prompts. Use when the user wants to install MochiDock or connect their coding agent to MochiDock.
---

# MochiDock Agent Setup

Use this skill when the user asks you to install MochiDock or connect coding agents to the MochiDock desktop pet. Complete the whole flow from downloading the project to verifying the connection.

## What this does

1. Checks that the machine is macOS 14+ with Git and Xcode Command Line Tools.
2. Clones or reuses the MochiDock repository.
3. Builds `.build/MochiDock.app` and opens it.
4. Configures only the agents the user explicitly chooses.
5. Verifies the setup and gives the user a short summary.

Everything stays local: notifications are written to `~/Library/Application Support/MochiDock/Inbox/`, and MochiDock does not read or write the macOS Keychain.

## Step 1: Ask which agents to connect

Before changing any configuration, ask the user which supported agents they want to connect. Use your normal question mechanism (for example `AskUserQuestion`) and let them choose one or more, or none:

- **Claude Code** (`claude`) — finished turns and permission prompts; reply from the pet works.
- **Codex** (`codex`) — finished turns through `notify`; notifications only.
- **Qoder** (`qoder`) — finished turns and permission prompts through Qoder Desktop hooks; notifications only.
- **Hermes** (`hermes`) — finished turns through a plugin hook; reply from the pet works.

You may check which agents are installed locally to help the user decide, but do not configure an agent until the user confirms. Do not connect all detected agents automatically.

## Step 2: Get the project

If the current directory is already a MochiDock checkout (it contains `bin/mochi-notify` and `build.sh`), use it. Do not overwrite an existing checkout with uncommitted changes; if you find one, inspect it and ask the user before modifying it.

Otherwise clone the repository:

```sh
mkdir -p "$HOME/development"
git clone https://github.com/Patrick7241/MochiDock.git "$HOME/development/MochiDock"
```

Do not clone into `~/MochiDock/`, which is MochiDock's per-character data folder. If the clone fails because the repository is private or access is denied, stop and ask the user for repository access or a local copy.

## Step 3: Build and launch

Check the prerequisites first:

```sh
sw_vers -productVersion
xcode-select -p
git --version
/usr/bin/python3 --version
```

MochiDock requires macOS 14+ and Swift 5.9+ through Xcode Command Line Tools. If they are missing, explain what is needed and stop until resolved.

From the project root run:

```sh
bash build.sh
open .build/MochiDock.app
```

If MochiDock is already running, quit the old copy before rebuilding and open the new build afterwards. If the build fails, report the error and do not claim success.

## Step 4: Configure the selected agents

Run setup separately for each agent the user selected — one command per agent:

```sh
./bin/mochi-notify setup claude
./bin/mochi-notify setup codex
./bin/mochi-notify setup qoder
./bin/mochi-notify setup hermes
```

Only run the commands for agents the user chose. Setup stages the helper script in `~/Library/Application Support/MochiDock/bin/mochi-notify` and writes that agent's own configuration; Claude Code, Codex, and Qoder configuration files are backed up once as `*.bak-mochidock`. The agent's own window and interface stay unchanged.

If setup exits non-zero, show the error to the user. Do not edit agent configuration files by hand unless setup fails and the user asks you to.

## Step 5: Verify and report

Check the status:

```sh
./bin/mochi-notify status --json
```

Confirm that every agent the user selected has `"configured": true`. Then send a local test notification:

```sh
./bin/mochi-notify test
```

Tell the user that MochiDock should show a test notification, and that completed tasks (and permission prompts where supported) will appear in the pet and under Agent tasks. Summarize which agents were connected and which are notification-only.

To remove MochiDock's configuration for an agent later, run:

```sh
./bin/mochi-notify unsetup <agent>
```

Do not run `unsetup` unless the user asks.

## Notes

- Supported agent IDs: `claude`, `codex`, `qoder`, `hermes`.
- Replying from the pet works for Claude Code and Hermes; Codex and Qoder are notification-only.
- A model API key is not needed for agent notifications; do not ask the user for secrets.
- Keep the original agent window and interface intact.
