import { createRoot } from "react-dom/client";
import { Tldraw, parseTldrawJsonFile, createTLSchema } from "tldraw";
import "tldraw/tldraw.css";
createRoot(document.getElementById("root")).render(
  <div style={{ position: "fixed", inset: 0 }}><Tldraw onMount={(editor) => {
    window.render = async (json) => {
      const res = parseTldrawJsonFile({ json, schema: createTLSchema() });
      if (!res.ok) return { error: JSON.stringify(res.error) };
      editor.store.loadStoreSnapshot(res.value.getStoreSnapshot());
      await new Promise((r) => setTimeout(r, 800));
      const { blob } = await editor.toImage([...editor.getCurrentPageShapeIds()], { format: "png", background: true, padding: 32, pixelRatio: 1 });
      return { png: await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(blob); }) };
    };
  }} /></div>
);
