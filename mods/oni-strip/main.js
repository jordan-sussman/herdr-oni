// The strip over the panes: every agent that is not idle, moving one character at a time.
import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { agents, settings, theme } from "herdr";

// Text on a solid status color: ink on the light ones, white on the dark ones.
const inkOn = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? "#0b0d17" : "#ffffff";
};

const WORDS = { blocked: "NEEDS YOU", working: "WORKING", done: "DONE" };
const ORDER = Object.keys(WORDS);
const CELL = 7.2; // One Geist Mono character at 12 px.

export default class Strip extends View {
  render() {
    const t = theme();
    const list = agents().filter(a => WORDS[a.status]).sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
    const top = list[0]?.status;
    const color = top === "done" ? t.done : top ? t[top] : null;
    const row = h_flex().id("strip").size_full().overflow_hidden().whitespace_nowrap().text_size(12).font_bold()
      .on_size_change(({ width }, cx) => {
        if (width === this.width) return;
        this.width = width;
        cx.notify();
      });
    if (!top) return row.px(12).text_color(t.dim).child(agents().length ? "ALL AGENTS IDLE" : "NO AGENTS");
    // shortcut: lists the first 8 agents by urgency, raise it if people run more at once.
    const unit = Array.from(list.slice(0, 8).map(a => `${a.space_name} / ${a.tab_name}`.slice(0, 48).toUpperCase() + ` ${WORDS[a.status]}   +   `).join(""));
    const cells = Math.ceil((this.width ?? 0) / settings().zoom / CELL) + 1;
    const long = Array.from({ length: unit.length + cells }, (_, i) => unit[i % unit.length]);
    const frames = unit.map((_, i) => long.slice(i, i + cells).join(""));
    return row.bg(color).text_color(inkOn(color))
      .child(top === "done" ? div().child(frames[0]) : div().child(frames[0]).frames(frames, 125));
  }
}
