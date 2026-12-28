# ONI

<b>Give your agents a watcher.</b><br>ONI is a redesign of [Herdr](https://herdr.dev), inspired by the menus and codex of Bungie's *Marathon*.

![ONI](preview.png)

## Highlights

- A redesign of Herdr: layout, themes, fonts, animations and sounds
- A plate of scan lines at the top of the sidebar, with a body inside that follows the most urgent thing your agents are doing
- A status strip over the panes that names every agent that is not idle
- A burst of data when an agent finishes and a low double pulse when one needs you, with a mute button
- Dark and light themes, plus a light theme with dark terminals, switched from the sidebar
- Built-in file explorer, search, git and a code editor
- Space shortcuts with `⌃1`–`⌃9`
- A sidebar that folds to a narrow rail with `⌘B`

## The plate

The plate is the panel of lines at the top of the sidebar. Something lies under the lines and bends them. It follows the most urgent thing your agents are doing.

| State | Plate |
|---|---|
| **Idle**<br>All agents are idle | The body breathes slowly |
| **Working**<br>An agent is working | Its eyes look around, and ripples spread from them |
| **Needs you**<br>An agent needs you | It stares at you with wide eyes, mint in dark and solid blue in light |
| **Done**<br>An agent is done | It holds still in heavy lines |

## Install

The easy way: ask your agent to add `herdr.dev/layouts/jordan-sussman/herdr-oni`.

By hand:

1. Copy `layouts/`, `mods/`, `themes/` and `sounds/` into `~/.config/herdr-app/`.
2. Merge the `layout:oni` section of `keys.json` into your own `keys.json`.
3. Restart Herdr and switch layouts with `ctrl-shift-l`. The fonts come with the layout.
4. To get the sounds, click the speaker button at the bottom of the sidebar. Herdr keeps one pair of sounds for every layout, so your other layouts play them too.

To build it from scratch, give your agent [RECIPE.md](RECIPE.md).

ONI is an unofficial project, not affiliated with the makers of *Marathon*.

## License

Apache License 2.0, the same as Herdr. Some mods are changed copies of Herdr's built-in mods, and the fonts have their own license: see [NOTICE](NOTICE).
