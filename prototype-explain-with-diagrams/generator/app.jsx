import { createRoot } from "react-dom/client";
import { Tldraw, toRichText, createShapeId, serializeTldrawJson, PageRecordType } from "tldraw";
import "tldraw/tldraw.css";

createRoot(document.getElementById("root")).render(
  <div style={{ position: "fixed", inset: 0 }}>
    <Tldraw onMount={(editor) => {
      window.build = async (pages) => {
        const shots = [];
        const first = editor.getCurrentPageId();
        for (const [i, page] of pages.entries()) {
          const pageId = i === 0 ? first : PageRecordType.createId("p" + i);
          if (i > 0) editor.createPage({ id: pageId, name: page.name });
          if (i === 0) editor.renamePage(pageId, page.name);
          editor.setCurrentPage(pageId);
          const id = (k) => createShapeId(i + "-" + k);
          for (const b of page.boxes ?? []) {
            editor.createShape({ id: id(b.id), type: "geo", x: b.x, y: b.y, props: { geo: "rectangle", w: b.w ?? 220, h: b.h ?? 90, richText: toRichText(b.text), color: b.color ?? "black", fill: b.fill ?? "none", size: "s", font: "sans", dash: b.dash ?? "draw" } });
          }
          for (const t of page.texts ?? []) {
            editor.createShape({ type: "text", x: t.x, y: t.y, props: { richText: toRichText(t.text), size: t.size ?? "s", font: "sans", color: t.color ?? "black", autoSize: !t.w, ...(t.w ? { w: t.w } : {}) } });
          }
          for (const n of page.notes ?? []) {
            editor.createShape({ type: "note", x: n.x, y: n.y, props: { richText: toRichText(n.text), color: n.color ?? "yellow", size: "s", font: "sans" } });
          }
          for (const [j, a] of (page.arrows ?? []).entries()) {
            const arrowId = id("a" + j);
            editor.createShape({ id: arrowId, type: "arrow", x: 0, y: 0, props: { size: "s", font: "sans", color: a.color ?? "black", dash: a.dash ?? "draw", bend: a.bend ?? 0, ...(a.text ? { richText: toRichText(a.text) } : {}) } });
            for (const [terminal, key] of [["start", a.from], ["end", a.to]]) {
              editor.createBinding({ type: "arrow", fromId: arrowId, toId: id(key), props: { terminal, normalizedAnchor: { x: 0.5, y: 0.5 }, isExact: false, isPrecise: false } });
            }
          }
          await new Promise((r) => setTimeout(r, 300));
          const { blob } = await editor.toImage([...editor.getCurrentPageShapeIds()], { format: "png", background: true, padding: 32, pixelRatio: 1 });
          shots.push(await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(blob); }));
        }
        editor.setCurrentPage(first);
        return { json: await serializeTldrawJson(editor), shots };
      };
    }} />
  </div>
);
