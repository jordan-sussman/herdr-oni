import { View, div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { theme } from "herdr";

// The sheet when no space is open. oni-tabs shows it in place of the tab block, because a block
// can't round its corners and a rounded parent would switch off the pane corners.
export default class Empty extends View {
  render() {
    const t = theme();
    return v_flex().size_full().items_center().justify_center().gap(10)
      .child(div().font_family("Archivo Expanded").text_size(15).text_color(t.foreground).child("NO SPACE OPEN"))
      .child(div().text_size(12.5).text_color(t.muted).child("A space keeps a folder, its terminals, and its agents together."));
  }
}
