# Coffee Light / Battle Pass

Two offline themes for VS Code 1.90+, packaged as one standalone extension:

- **Coffee Light** — a light coffee palette (cream, latte, espresso) with a
  status-bar cup icon.
- **Battle Pass** — a dark neon-arcade palette (cyan and magenta on deep slate)
  with a status-bar trophy icon.

Both themes include a cosmetic, unlimited Battle Pass progression system.

## What it is

- **Pure colour themes.** Offline, dependency-free, no network calls.
- **Theme-aware status icon.** A built-in codicon appears only while one of
  these themes is active: `$(coffee)` for Coffee Light, `$(trophy)` for
  Battle Pass. While visible it also shows your level and percentage toward
  the next level, for example `$(trophy) Lv 3 · 17%`.
- **No background image.** A colour theme cannot set a wallpaper; this
  extension does not inject CSS into the workbench. If you want a picture
  behind the editor, use a separate wallpaper extension.

The icons use glyphs already shipped with VS Code, so this extension contains
no image file, no icon font and no bundled runtime.

## Battle Pass progression

Progression is **cosmetic**: nothing in the editor is locked or disabled by
level. It records level and XP progress and displays them in the status bar.

### Level algorithm (no limit)

Reaching level `L` requires this **total** XP:

```
totalXP(L) = 100 × (L − 1) × L / 2 = 50 × L × (L − 1)
```

Level 1 starts at 0 XP. The cost of going from level `L` to `L + 1` is
`100 × L` XP, so tiers grow steadily but there is **no configured level cap**.

| Level | Total XP to reach | XP needed for next level |
| ----: | ----------------: | -----------------------: |
|     1 |                 0 |                      100 |
|     2 |               100 |                      200 |
|     3 |               300 |                      300 |
|     4 |               600 |                      400 |
|     5 |              1000 |                      500 |

The status-bar tooltip shows the exact `gained/needed` XP for the current tier.

### Earning points

- **Manual:** run **Battle Pass: Add Points** from the Command Palette and
  enter a positive whole number of XP.
- **Automatic:** by default, saving a file awards XP. Only documents with a
  `file:` URI count — Output channels and other virtual documents are ignored.
- **Inspect:** **Battle Pass: Show Progress** reports total XP, level and
  current-tier progress.
- **Reset:** **Battle Pass: Reset Progress** asks for confirmation, then
  returns to level 1 with 0 XP.

Command IDs (also available to keybindings and tasks):

| Command ID                       | Action               |
| -------------------------------- | -------------------- |
| `coffeeLightTheme.addPoints`     | Add XP via input box |
| `coffeeLightTheme.showProgress`  | Show current status  |
| `coffeeLightTheme.resetProgress` | Reset after prompt   |

### Settings

| Setting                     | Default | Meaning                                          |
| --------------------------- | ------: | ------------------------------------------------ |
| `battlePass.enabled`        | `true`  | Enable automatic save awards.                    |
| `battlePass.pointsPerSave`  | `5`     | XP per file save; `0` disables save awards.      |

### Storage

Progress lives in VS Code `globalState` under the key `battlePass.totalXp`.
That is VS Code's own per-extension storage — no file is written under
`~/ai-notes`, no credentials are touched, and no backup job changes.

## Install from a local VSIX

Set `CODE` to your VS Code server CLI, then:

```bash
CODE=code   # example: /usr/bin/code, or your code-server CLI

./build-vsix.sh
sha256sum -c local.coffee-light-theme-0.3.0.vsix.sha256
$CODE ext install ./local.coffee-light-theme-0.3.0.vsix
```

Reload the window after installing, then choose a theme:

`Ctrl+Shift+P` → **Preferences: Color Theme** → **Coffee Light** or **Battle Pass**

The matching icon appears at the right side of the status bar only while that
theme is active. To award points: `Ctrl+Shift+P` → **Battle Pass: Add Points**.

## Uninstall

```bash
$CODE ext uninstall local.coffee-light-theme
```

## Build from source

No `npm install` is needed — the extension uses only the VS Code API and Node
built-ins.

```bash
node --check extension.js
python3 -m json.tool package.json >/dev/null
python3 -m json.tool themes/coffee-light-color-theme.json >/dev/null
python3 -m json.tool themes/battle-pass-color-theme.json >/dev/null
./build-vsix.sh
sha256sum -c local.coffee-light-theme-0.3.0.vsix.sha256
```

The build script stages an explicit allow-list of files and writes a matching
`.sha256` sidecar. It never reads local state or credentials.

## Notes

- Publisher is `local`, which is a local identifier, not a Marketplace account.
- Marketplace publication is not configured and was not attempted.
- Rollback: install `local.coffee-light-theme-0.2.0.vsix` if it was kept, or
  uninstall the extension and select a built-in theme. Progress stored by 0.3.0
  is ignored by 0.2.0 and remains available if 0.3.0 is reinstalled.
