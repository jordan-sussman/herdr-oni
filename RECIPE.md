# ONI

A redesign of Herdr inspired by the menus and codex of Bungie's *Marathon*, with blue ink on cold gray, wide capitals, ruled records, and a plate of scan lines with a body inside that shows what your agents are doing. It introduces a new look, animations, optional sound effects, and themes, with a file explorer, search, git, and a code editor built in.

![ONI](preview.png)

## What you see

Left to right: a 268 px sidebar, then the work area (a 46 px tab row, a 26 px status strip and the sheet), with 8 px of chrome around the sheet and between panes.

**Sidebar** (surface color, square corners):

- **Top row, 46 px.** On macOS, the window buttons sit at the left, **HERDR** sits centered in Archivo Expanded at 15 px, and the fold button is at the right. In full screen or on other systems, a search field takes the row.
- **The plate, 236 × 72 px**, between four 12 px corner ticks. The ground is 12 equal columns of 18 thin plates, each 16 px wide with 4 px between columns. A body with two eyes lies under them and bends the lines.
- **SPACES**, a label in Archivo Expanded with a + button. Each space is a row with a hairline under it: a color mark (violet, cobalt, cyan, amber, rose or ink, never mint, because mint means "needs you"), the name, the git branch and its shortcut (⌃1, ⌃2…). The active name is bold in the working color, with no fill behind it.
- **AGENTS**, with a count and a sort button. Sorted by status, the agents group under NEEDS YOU, DONE, WORKING and IDLE, each in its status color (idle folds away). An agent that needs you gets a solid row.
- **Foot, 32 px**, behind a hairline: the machine picker on the left, and sound, theme and settings buttons on the right.

**Tab row, 46 px:** full-height cells with a hairline between them, titles in Archivo Expanded 10.5 px, each led by its status mark. The active tab takes the pane color. Files / Search / Git sit at the right as plain words. The open one is bold in the working color with a 2 px line under it.

**Status strip, 26 px:** `SPACE / TAB STATE`, separated by `+`, for every agent that is not idle, in Geist Mono Bold 12 px. The band is filled with the color of the most urgent state.

**Sheet:** panes with 8 px top corners and square bottom corners. Each pane has a 38 px header with a two-digit channel number (`01`, `02`…) and the title in Archivo Expanded, then the folder and the state. A pane that needs you gets a solid header.

**Git panel:** a small record table (BRANCH, FOLDER) over the file list. In the diff, an added line has a solid line number and a light tint, and a removed line is struck through.

**No space open:** the sheet shows `NO SPACE OPEN`.

**Type:** Geist Mono for the UI, terminals and the editor, and Archivo Expanded ExtraBold for titles.

**Themes:**

| | Dark (`oni-dark`) | Light (`oni-light`) |
|---|---|---|
| Chrome | `#090a13` | `#dfe2e7` |
| Surface | `#0e101c` | `#eceef1` |
| Border | `#2b3050` | `#b9bec8` |
| Text | `#dfe2ff` | `#11131a` |
| Dim | `#9298c0` | `#535967` |
| Accent | `#8f9aff` | `#1f2be0` |
| Working | `#8f9aff` | `#1f2be0` |
| Needs you | `#7df5b5` | `#1f2be0` |
| Done | `#dfe2ff` | `#11131a` |

Light is blue on blue: "needs you" stands out by its solid fill, not by a new color. Dark keeps mint for "needs you" (and for green in terminals). `oni-light-ink` is the light theme with dark terminals.

## How it behaves

The plate follows the most urgent state across every agent: needs you, then working, then done, then idle.

| State | Plate | Loop |
|---|---|---|
| **Idle** | A low body that breathes, eyes closed | 60 pictures, 100 ms each |
| **Working** | The eyes rest on a point, glide to the next and blink, with ripples around them | 144 pictures, 42 ms each |
| **Needs you** | The body rises and the eyes open wide, with a pulse every second. Dark draws the eyes in mint lines, light fills them solid | 24 pictures, 42 ms each, in two layers |
| **Done** | A still body in heavy lines | One picture |

- **Status mark:** three bars that count up while an agent works, a solid block that pulses when it needs you, three steady bars when it is done, and three faint bars when it is idle. It appears in the agent list, the tabs and the pane headers.
- **Status strip:** moves one character every 125 ms, on purpose, like a ticker. It stands still when done is the most urgent state, and reads `ALL AGENTS IDLE` or `NO AGENTS` when there is nothing to report.
- **Sounds:** `sounds/oni-done.wav` (an uneven burst of data that lands on a low, hollow note) when an agent finishes, and `sounds/oni-blocked.wav` (two low pulses with a tense, slightly falling pair of tones) when one needs you. When you watched an agent finish, Herdr stays silent, so the sidebar plays the done sound itself. The sound button mutes both, and turning it on names these two files in `settings.json`.
- **The fold button** (or ⌘B) folds the sidebar to a narrow rail with the eyes of the plate and the space and agent cells.
- **Theme button** opens a small popup: light, dark, or match the system, and dark or matching terminals for the light theme.
- **⌘/** opens the keyboard shortcuts.
- **Files and Search** open a file in an editor pane next to the terminal. **Git** follows the focused pane's folder.

## Built from

- `layouts/oni.json`: a root row of `sidebar` (column: `sidebar-top` 46 px → `oni-side {part: "top"}`; `sidebar-lists` with `spaces` and `agents` blocks → `oni-side {part: "spaces" | "agents"}`; `sidebar-footer` 32 px → `oni-side {part: "foot"}`) and `work` (column: `tabs` 46 px → `oni-tabs`; `strip` 26 px → `oni-strip`; an 8 px gap; `work-body` row around `sheet`). `sheet` is a row of `main-stack` (the `main` tab block with `oni-pane` headers, and `empty` holding `oni-empty`) and `panel` (a stack of `oni-files`, `oni-search` and `oni-changes`). The `theme` entry names `oni-light` and `oni-dark`.
- Mods: `oni-side` (sidebar: `main.js` holds the plate, plus `spaces.js`, `agents.js`, `menus.js` and `sidebar.js`), `oni-tabs`, `oni-strip`, `oni-pane`, `oni-files`, `oni-search`, `oni-changes`, `oni-editor`, `oni-empty`, `oni-help` and `oni-theme`. Most are clones of the shipped `sheet-*`, `files`, `changes` and `help` mods, version 0.1.19.
- Motion: `.frames()` and `loop("opacity", …)` only. Every picture of the plate is one glyph in the ONI Plate font, and the bars are glyphs in ONI Mark, so Herdr swaps them natively and no script runs.
- `themes/oni-dark.json`, `oni-light.json` and `oni-light-ink.json`. `keys.json`: a `layout:oni` section mapping `cmd-/` to `mod.open:oni-help` and `ctrl-1`…`ctrl-9` to the spaces.
- Fonts (included in `mods/oni-side/fonts/`): ONI Plate, ONI Mark, Archivo Expanded ExtraBold and Geist Mono Bold. Geist Mono itself ships with Herdr.
- `tools/`: the scripts that draw the plate and make the sounds. `relief.js` is the drawing, `frames.js` checks it and writes every picture, `fonts.py` turns the pictures into fonts (it needs `fonttools`, and the variable Archivo and Geist Mono files as `fontsrc/Archivo.ttf` and `fontsrc/GeistMono.ttf`), and `sounds.py` makes both sounds (it needs `numpy` and an existing `sounds/` folder).

## Watch out

- Herdr skips a font that has no `m` glyph, so both ONI fonts include an empty one.
- Theme objects have no light or dark flag. The plate picks its eyes from the canvas color's brightness.
- Do not swap the plate pictures with a timer: each tick would redraw the whole window.
- The strip lists the first 8 agents by urgency.
- Herdr keeps one pair of sounds for every layout.
- On Linux, Herdr may fall back to `mpg123`, which plays only MP3. `paplay`, `ffplay` and `mpv` play WAV.
- Editing `keys.json` stops Herdr from adding new default shortcuts on upgrade. Merge only the `layout:oni` section.

## Done when

- `herdr-app check` passes for every `oni-*` mod, and switching to the `oni` layout shows it with no errors in `herdr-app status`.
- The plate has 12 equal columns, every top row is whole, and it changes as agents change state: breathing, looking around, staring, then still.
- A working agent shows bars that count up in its row, its tab and its pane header, and the header reads WORKING.
- An agent that needs you fills its row, its pane header and the strip.
- Folding the sidebar gives the rail with the eyes of the plate.
- Switching between light and dark recolors the plate, the strip, the tabs and the editor.
