# MochiDock

**English** · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Français](README.fr-FR.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru-RU.md)

<img align="right" src="docs/assets/star/draw.png" alt="Patrick Star painting a picture" width="150">

A little companion that lives in the corner of your Mac. It reads, sketches and daydreams without wandering off, and every so often it says something that makes you pause. Double-click it when you feel like a chat.

Two characters ship with it: **Patrick Star** and **Malt** (麦芽), an orange tabby. Patrick is who you meet on first launch. They keep their own memories, diaries and artwork, and nothing is shared between them. You can also bring a character of your own.

**macOS 14+ · Works with no network at all · Everything stays on your Mac**

*The app's own interface supports the same 10 languages as this README, follows your Mac's language, and can be changed in Settings.*

## Let your agent set it up

Send this skill file to your coding agent, or point it to [skills/mochidock-agent-setup/SKILL.md](skills/mochidock-agent-setup/SKILL.md) in the repository, and ask it to set up MochiDock. It asks which agents you want to connect, then downloads, builds and opens the app, connects only the agents you choose, and checks that everything works.

## All you get on the desktop

After you launch it, there are exactly two things on screen: the character in the corner, and a little paw print in the menu bar. No permanent window, no chat box, nothing sitting on top of your workspace. Panels appear when you ask and disappear when you click away or press Esc.

| Interaction menu | How the character feels | Games |
| :---: | :---: | :---: |
| <img src="docs/screenshots/en/menu.png" alt="Interaction menu: chat, snacks, games, agent tasks, status, memories, diary, switch character, settings" width="310"> | <img src="docs/screenshots/en/status.png" alt="Mood, energy, fullness, curiosity, closeness and boredom, plus sleep, dance, read and draw" width="310"> | <img src="docs/screenshots/en/games.png" alt="Rock paper scissors, bay fishing, gomoku, coin catching, desktop hurdles, hide and seek, mouse chase, snack shop" width="310"> |

These shots come from an isolated test build. On a normal desktop you only ever see the character itself.

## How to talk to it

| What you want to do | How |
| --- | --- |
| Say hi, wake it up, or find it during hide and seek | Single click |
| Have a few words | Double-click, type, press Enter. Shift + Enter adds a line break, long replies scroll |
| Move it somewhere else | Drag and let go — it lands with a little bounce, then faces the middle of the screen |
| Open the menu | Right-click, or hold Control and click. The bottom row hides or quits |
| Bring it back after hiding it | The paw print in the menu bar |

Replies appear above its head. Its mouth stays still while talking; only the pose and expression change.

## It finds things to do on its own

It never runs around your desktop while you work. It only moves or hides when you start a game such as mouse chase or hide and seek.

| Mode | Idle activities | Speaking up |
| --- | --- | --- |
| Quiet (default) | Starts about 1–2 minutes after you first go idle, then roughly every 6–12 minutes | At least 30 minutes apart |
| Company | Roughly every 3–7 minutes | At least 15 minutes apart |
| Work | Pauses self-directed activity | Only reminds you to take a break |

Those spontaneous lines are generated locally, with no model request, and they never turn into a long conversation. If it gets chatty, turn off "Occasionally say something" in settings.

## It really remembers what you say

Say "Remember: I like lattes" in chat and it writes that line into its own memory. What it draws and says afterwards is shaped by those notes. You can also add or delete them on the Memories page.

## It paints pictures that are actually its own

Say "Remember: I like gardens", then right-click → Status → Draw, and open the Life Folder — the fresh painting is in `Artwork`. The first painting of the day also leaves you a letter in `Gifts`.

| Remembers "gardens, burgers", in a great mood | Remembers "rain, daydreaming", feeling low |
| :---: | :---: |
| <img src="docs/artwork/en/garden.png" alt="Patrick's painting Dancing Garden: warm hills with flowers and a burger" width="360"> | <img src="docs/artwork/en/rainy.png" alt="Patrick's painting Rain Missing Dreams: deep blue rain clouds and looping lines" width="360"> |

The same memory in a different mood gives a different subject, palette and line: mood shifts the colours warm or cool, energy changes how shaky the lines are and how crowded the picture gets, and a memory it cannot place turns into abstract loops. Its diary records the title, how it was made, and how it felt at the time.

Everything is painted on your machine by default — no network, and it is not a text-to-image model. If you would rather have your chat model design the strokes, turn on "Let the chat model draw" for the current character in Settings. It then sends only the character profile, its state, the three most recent explicit memories and recent activity themes — never chat logs, screenshots or diary text. The model returns a title plus geometric strokes, which are validated locally and rasterised into a PNG. If the model is unavailable or answers in an invalid format, it falls back to painting on its own. This may cost you money, so opt in deliberately.

## Team up with your coding agents (optional)

MochiDock can tell you when Claude Code, Codex, Qoder or Hermes finishes a task or waits for your confirmation — and you can answer right from the pet. Open the menu → Settings → Agent notifications and click Connect, or run `mochi-notify setup` from `bin/`. The agent keeps its own window and interface.

| Agent | What the pet reports | Reply from the pet |
| --- | --- | --- |
| Claude Code | Finished turns and permission prompts | Yes — continues the same session |
| Codex | Finished turns through `notify` | No — continue in the terminal |
| Qoder | Finished turns and permission prompts through desktop hooks | No — continue in Qoder |
| Hermes | Every completed turn through a plugin hook | Yes — continues that session |

If several agents finish together, their news is merged, spoken one after another at a calm pace, and counted on the paw print in the menu bar until you read it under Agent tasks. Replies go through each agent's own CLI and keep clear of its interface; tasks that need interactive permission prompts are best finished in the terminal.

- Everything stays local: reports land in `~/Library/Application Support/MochiDock/Inbox/` (0700), are read once and deleted, and never leave your Mac.
- Connect adds MochiDock's hook to the agent's own config (`~/.claude/settings.json`, `~/.codex/config.toml`, `~/.qoder/settings.json`, `~/.hermes/plugins`). The Claude Code, Codex and Qoder files are backed up once as `*.bak-mochidock`; Disconnect removes only MochiDock's entries.
- Codex support needs a Codex build that reads `notify`; it can report finished turns only, not take replies from the pet.
- Qoder support uses Qoder Desktop hooks and only notifies; replying from the pet is not supported yet.

## Where it lives

Every character gets its own folder under `~/MochiDock/`, named in English. "Life Folder" in the menu opens the current character's directory directly.

| Folder | What is inside |
| --- | --- |
| `Profile` | Character sheet, state, collectibles, portrait log and game results |
| `Memories` | The things you explicitly asked it to remember |
| `Diary` | Its day, in time order |
| `Chats` | Recent conversation text |
| `Artwork` | Paintings, automatic or on request |
| `Gifts` | The welcome letter, plus a letter on the first painting each day |

These files are its notes to you — read them, copy them, keep them. Clearing a character's data clears those records too, but artwork and gifts stay. Removing an imported character never deletes its life folder.

## Give it more to say (optional)

Without any model configured, local replies, snacks, games and drawing all still work. To hook up a model of your own: right-click → Settings → Configure model, pick a protocol, fill in the base URL and model name, save, then use "Test connection" — it sends exactly one test message.

Supported: OpenAI Chat Completions and compatible services, OpenAI Responses, Anthropic Messages, Google Gemini, and Ollama. You only enter the base URL; the request path is added for you, so `https://api.openai.com/v1` becomes `/chat/completions`. Remote services require HTTPS; `localhost` and `127.0.0.1` may use HTTP with no key.

Keys stay on this Mac, stored separately per protocol and host. Leaving the field blank reuses the key for the same connection. **The app never reads or writes the macOS Keychain, so there are no authorization prompts.** If you upgraded from an older build, enter your key once under Settings → Configure model; old keychain entries are not read, migrated, or deleted — remove them yourself in Keychain Access if you want.

## Privacy

- **Records stay local.** Conversations, memories and state live only on your Mac. Nothing is uploaded, tracked or synced.
- **It does not peek at your screen.** The system screenshot tool runs only when you choose "Capture" in the input box; you preview the image before it is sent, and closing the input box discards it. Images are never written into the chat history. "Portrait" logs only the character's pose and the time — it does not capture your desktop.
- **What goes to the model.** Character profile and state, the time, up to the last 5 turns of conversation, 12 explicit memories, and any image you attach yourself. The model cannot run anything on your machine. You can clear the conversation and delete memories separately before switching providers.
- **Off by default.** Sensing the front app name, battery, and weather are all off unless you turn them on. With weather enabled, the latitude and longitude you typed are sent to Open-Meteo once an hour. Dictation uses the system recognizer for the current interface language and needs your permission.

## Switch characters, or bring your own

"Switch character" lets you move between the built-ins, export a sample pack, or import your own. Export the sample to get a folder you can copy: one transparent `idle.png` and one `pet.json` is enough to start.

```json
{
  "version": 1,
  "name": "麦芽",
  "personality": "系蓝蝴蝶结的橘猫，外冷内热，喜欢晒太阳、读书，善于用一句俏皮话安慰人。",
  "fps": 8
}
```

Replace the art and the personality line, choose "Import", preview and confirm. Only use art you have the rights to. Patrick Star comes from a third-party animated series; the files in this repository are a demonstration only, so swap in your own character before publishing or selling.

## Questions

**Why is Patrick the first character?** He is first in the built-in list. Once you switch to Malt, the app remembers your choice.

**Do the two characters share memories?** No. Each has its own memories, diary, artwork and settings, including whether the model is allowed to draw.

**Do I lose anything when I quit?** No. Everything is stored locally. Back up `~/Library/Application Support/MochiDock/` and `~/MochiDock/` before reinstalling macOS.

**Does it get in the way?** It sits in the corner and does not take keyboard focus unless you open a panel yourself. It follows the current Space, and "Hide" makes it disappear completely until you click the paw print.

<details>
<summary>Running it on your Mac</summary>

Install the Xcode command line tools, Swift 5.9 or newer, then from the project root:

```sh
bash build.sh
open .build/MochiDock.app
```

From then on the second command is enough; quit the running version before rebuilding. The script compiles for your own architecture and signs ad-hoc — there is no Developer ID signing or notarization. Moving or re-signing the app may make macOS ask for launch-at-login authorization again.

</details>

<details>
<summary>Character pack format and limits</summary>

- Name 1–24 characters, personality up to 500 characters. `fps` is 1–20, default 8. The config file must stay under 16 KiB.
- Optional actions: `walk`, `talk`, `sleep`, `eat`, `drag`, `dance`, `read`, `draw`, `play`. Up to 8 frames each, named `walk.png`, `walk-2.png` … `walk-8.png` with no gaps. Missing actions fall back to the idle image; talking always uses the first idle frame.
- Art faces right by default. Mark left-facing poses with `"leftFacing": ["idle", "draw"]`.
- Static PNGs, 16–1024 px per side, 2 MiB each, 16 MiB and 20 megapixels in total. A shared canvas size is easiest.
- Symbolic links are rejected. Only recognised config fields and images are copied, and scripts inside a pack are never executed. Removing a character moves the imported copy to the Trash; your original files are untouched.

</details>

<details>
<summary>Where keys and data are stored</summary>

- Model keys are encrypted with AES-GCM from CryptoKit. Ciphertext lives in `~/Library/Application Support/MochiDock/ModelKeys/`, and the randomly generated local key sits separately in `~/Library/Application Support/MochiDock Keys/`. Directories are 0700, files 0600.
- The database, connection settings and local character packs live in `~/Library/Application Support/MochiDock/`. The database is not additionally encrypted, and the life folders contain plain readable text. Don't share these directories; a process running as your user that can read both places can still decrypt the keys.

</details>
