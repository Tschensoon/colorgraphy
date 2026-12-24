// Messanzeige, nur mit ?messen=1: Bildrate, Rechenzeit und Grafikzeit auf dem echten Gerät. Antippen misst neu.
const mitte = (a) => a.sort((x, y) => x - y)[a.length >> 1] || 0, takt = () => new Promise((f) => requestAnimationFrame(f));
export function baueMessung({ renderer, effekte, szene, hand, schritt, stand, setzeStufe, zeichne }) {
  const e = document.createElement("pre"); e.style.cssText = "position:fixed;left:8px;top:calc(env(safe-area-inset-top) + 96px);z-index:9999;margin:0;padding:8px 10px;background:#101426;color:#fff;font:12px/1.35 ui-monospace,Menlo,monospace;border-radius:8px;white-space:pre;user-select:none";
  document.body.append(e); const gl = renderer.getContext(), px = new Uint8Array(4); let fest = "misst gleich …", laeuft = false, n = 0, seit = performance.now(), rate = 0, arbeit = [];
  const sync = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const zeig = () => { const s = stand(); e.textContent = `${rate} Bilder/s   Stufe ${s.stufe}   ${renderer.domElement.width}x${renderer.domElement.height}\nRechnen ${mitte(arbeit.slice()).toFixed(1)} ms   ${renderer.info.render.calls} Aufrufe   ${Math.round(renderer.info.render.triangles / 1000)}k\n${fest}`; };
  // Rate ohne Bremse durch readPixels, so wie im Spiel
  async function raten(tu, m = 40) { await takt(); await takt(); let t = performance.now(); const l = []; for (let i = 0; i < m; i++) { tu?.(); const j = await takt(); l.push(j - t); t = j; } l.splice(0, 5); return Math.round(1000 / (l.reduce((a, b) => a + b, 0) / l.length)); }
  async function dauer(tu, m = 10) { for (let i = 0; i < 3; i++) { tu(); sync(); } const l = []; for (let i = 0; i < m; i++) { const t = performance.now(); tu(); sync(); l.push(performance.now() - t); await takt(); } return (l.reduce((a, b) => a + b, 0) / m).toFixed(1); }
  async function miss() {
    if (laeuft) return; laeuft = true; hand.halt = true; const alt = stand().stufe, l = [], ui = [...document.body.children].filter((c) => c !== e && !c.contains(renderer.domElement) && !/SCRIPT|STYLE/.test(c.tagName)), voll = () => schritt(1 / 60);
    const dazu = (s) => { l.push(s); fest = l.join("\n"); zeig(); };
    try {
      dazu("leer      " + await raten(null) + " /s"); dazu("Spiel     " + await raten(voll) + " /s");
      const v = ui.map((u) => u.style.visibility); ui.forEach((u) => u.style.visibility = "hidden"); dazu("ohne Knöpfe " + await raten(voll) + " /s"); ui.forEach((u, i) => u.style.visibility = v[i]);
      dazu("Bild jetzt    " + await dauer(zeichne) + " ms");
      const k = szene.children.map((c) => c.visible); szene.children.forEach((c) => c.visible = false); dazu("ohne Welt     " + await dauer(zeichne) + " ms"); szene.children.forEach((c, i) => c.visible = k[i]);
      for (const s of [0, 1, 2, 4, 8]) { setzeStufe(s); voll(); dazu(`Stufe ${s}       ${await dauer(zeichne)} ms`); }
      setzeStufe(0); voll(); effekte.setBloom(false); dazu("0 ohne Glanz  " + await dauer(zeichne) + " ms");
    } catch (f) { dazu("Fehler " + f.message); }
    setzeStufe(alt); hand.halt = false; laeuft = false; fest += "\nfertig, antippen misst neu"; zeig();
  }
  e.addEventListener("click", miss); setTimeout(miss, 6000);
  return { bild(ms) { arbeit.push(ms); if (arbeit.length > 60) arbeit.shift(); n++; const j = performance.now(); if (j - seit > 500) { rate = Math.round(n * 1000 / (j - seit)); n = 0; seit = j; if (!laeuft) zeig(); } } };
}
