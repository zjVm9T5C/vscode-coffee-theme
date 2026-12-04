# Change Log

## 0.3.0

- Added unlimited **Battle Pass level progression** with quadratic tiers:
  total XP for level `L` is `100 × (L − 1) × L / 2`; level 1 starts at 0 XP and
  the next tier costs `100 × L` XP. No level cap.
- Status bar now shows `level` and percent progress while either theme is
  active; the tooltip shows exact `gained/needed` XP.
- New commands: **Battle Pass: Add Points**, **Show Progress** and
  **Reset Progress** (reset has a modal confirmation).
- New settings: `battlePass.enabled` (default `true`) and
  `battlePass.pointsPerSave` (default `5`). File saves award XP only for `file:`
  documents when automatic awards are enabled.
- Progress persists in VS Code `globalState` under `battlePass.totalXp`.
  No files, network calls or new dependencies.

## 0.2.0

- Added **Battle Pass**: dark neon-arcade theme with cyan/magenta accents,
  ANSI terminal colours and scoped token colours.
- Status-bar indicator now follows the active theme: `$(coffee)` for Coffee
  Light and `$(trophy)` for Battle Pass.
- Manifest lists both themes; install docs updated.

## 0.1.0

- Initial release: light coffee colour palette for editor, side bar, title bar,
  panel and terminal.
- Status-bar cup icon using the built-in `$(coffee)` codicon, shown only while
  Coffee Light is active.
- Offline, dependency-free VSIX with reproducible local build script.
