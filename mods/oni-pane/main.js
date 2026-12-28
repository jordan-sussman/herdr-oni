// Based on Herdr's built-in sheet-pane mod (Apache License 2.0), changed for the ONI layout.
import { View, div, svg, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, theme, home } from "herdr";

function icon(p, size, color) {
  if (!p?.icon) return null;
  return p.tint ? svg(p.icon).size(size).flex_none().text_color(color) : image(p.icon).w(size).h(size).flex_none();
}

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

function programInk(theme, background) {
  const rgb = [1, 3, 5].map(i => parseInt(background.slice(i, i + 2), 16));
  const linear = channel => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const light = 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
  const black = (light + 0.05) / 0.05;
  const white = 1.05 / (light + 0.05);
  const ink = black >= white ? 0 : 255;
  const mix = weight => "#" + rgb.map(channel =>
    Math.round(channel + (ink - channel) * weight).toString(16).padStart(2, "0")
  ).join("");
  const foreground = mix(1);
  return {
    ...theme, foreground, muted: foreground, dim: mix(0.78), hover: mix(0.12),
    accent: foreground, working: foreground, blocked: foreground, done: foreground,
    // The pane number: the theme's blue, in the shade that reads on this background.
    focus: ink === 0 ? theme.working : theme.accent,
  };
}


// Three bars that count up while an agent works. The bars are glyphs in the ONI Mark font, so
// Herdr flips them natively and no script runs.
const bars = (color, text) => div().w(14).h(8).flex_none().font_family("ONI Mark").text_size(8).line_height("8px").text_color(color).child(text);
const statusMark = (t, status, color) => status === "working" ? bars(color ?? t.working, "A").frames(["A", "B", "C"], 375)
  : status === "blocked" ? div().w(14).h(8).flex_none().bg(color ?? t.blocked).loop("opacity", { from: 0.35, to: 1, period: 900 })
  : status === "done" ? bars(color ?? t.done, "C") : bars(color ?? t.idle, "C").opacity(0.5);
const WORDS = { working: "WORKING", blocked: "NEEDS YOU", done: "DONE" };

export default class Pane extends View {
  init() { this.hovered = false; }

  button(t, id, icon, command, args) {
    return div()
      .id(id)
      .p(3)
      
      .text_color(t.dim)
      .hover((s) => s.bg(t.hover).text_color(t.foreground))
      .cursor_pointer().on_click((_e, cx) => {
        cx.stop_propagation();
        run(command, args);
      })
      .child(svg(`mods/pane/${icon}.svg`).size(14));
  }

  render() {
    const pane = props()?.pane;
    const all = panes();
    const p = all.find(p => p.pane === pane);
    if (!p) return div();
    const base = theme();
    const st = p.status;
    // A pane that needs you gets a solid header.
    const hot = st === "blocked";
    const background = hot ? base.blocked : p.program_background;
    const modPane = p.terminal === null;
    const t = programInk(base, background ?? (modPane ? base.surface : base.background));
    // A program that sets no title leaves the terminal's address ("t16"): that isn't a name.
    const title = p.title && p.title !== p.terminal && !/^t\d+$/.test(p.title) ? p.title : null;
    const name = modPane && !p.name ? (p.mod === "oni-editor" ? "Editor" : p.title) : p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || title || p.program?.name || "terminal";
    const pic = icon(p.program, 14, p.focused ? t.foreground : t.dim);
    return h_flex()
      .id(`pane-head-${pane}`)
      .size_full()
      .px(14)
      .gap(8)
      .items_center()
      .when(!background, el => el.bg(modPane ? base.surface : t.background)).when(hot, el => el.bg(background))
      .text_size(12.5)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .cursor_pointer().on_click(() => run("pane.focus", { pane }))
      .when(Boolean(pic), (el) => el.child(div().flex_none().opacity(p.focused || background ? 1 : 0.6).child(pic)))
      .child(div().flex_none().font_family("Archivo Expanded").text_size(11).text_color(hot ? t.foreground : p.focused ? t.focus ?? t.working : t.dim)
        .child(String(all.filter(o => o.tab === p.tab).indexOf(p) + 1).padStart(2, "0")))
      .child(div().flex_initial().min_w(40).truncate().max_w(260).font_family("Archivo Expanded").text_size(11).text_color(p.focused ? t.foreground : t.muted).child(name.toUpperCase()))
      .when(p.zoomed, el => el.child(h_flex().id(`ph-zoomed-${pane}`).flex_none().h(20).px(7).gap(5).items_center()
        .bg(t.accent + "24").text_size(11).font_medium().text_color(t.accent).cursor_pointer()
        .hover(s => s.bg(t.accent + "38")).tooltip("Show all panes")
        .cursor_pointer().on_click((_e, cx) => { cx.stop_propagation(); run("pane.zoom", { pane }); })
        .child(svg("mods/pane/unzoom.svg").size(12))
        .child(`Zoomed · ${all.filter(o => o.tab === p.tab).length} panes`)))
      .child(div().flex_1().truncate().font_family("Geist Mono").text_size(11).text_color(t.dim).child(modPane ? "" : (p.branch ? `${folder(p.cwd)} · ${p.branch}` : folder(p.cwd)).toUpperCase()))
      .when(Boolean(WORDS[st]), el => el.child(h_flex().flex_none().gap(7).items_center().text_size(10.5).font_bold()
        .text_color(background ? t.foreground : base[st]).child(statusMark(base, st, background ? t.foreground : undefined)).child(WORDS[st])))
      .when(this.hovered, el => el
        .child(this.button(t, `ph-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(t, `ph-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(t, `ph-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(t, `ph-x-${pane}`, "close", "pane.close", { pane })));
  }
}
