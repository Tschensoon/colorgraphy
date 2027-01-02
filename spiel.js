// Spielseite: Teilen, Offline-Hilfe und der Start-Knopf am Handy. Das Spiel selbst steht in lauf.js.
(() => {
  // Teilen: Text mit dem eigenen Rekord aus „Fröbelinchen rennt“, falls schon gespielt
  const LINK = "https://colorgraphy.de/spiel.html";
  const rekord = () => { try { return +JSON.parse(localStorage.getItem("froebelinchen-rennt-rekord") || "0") || 0; } catch (e) { return 0; } };
  const teilText = () => (rekord() > 0 ? `Ich habe ${rekord()} Punkte bei Fröbelinchen rennt geschafft. Schaffst du mehr?`
                                       : "Schaffst du mehr Punkte als ich? Fröbelinchen rennt:");
  const wa = document.getElementById("spiel-whatsapp"), kopiert = document.getElementById("spiel-kopiert"), teilen = document.getElementById("spiel-teilen");
  if (wa) wa.addEventListener("click", () => { wa.href = "https://wa.me/?text=" + encodeURIComponent(teilText() + " " + LINK); });
  if (teilen) teilen.addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Fröbelinchen rennt", text: teilText(), url: LINK }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(teilText() + " " + LINK); kopiert.textContent = "Link kopiert, jetzt einfach einfügen und verschicken."; }
    catch (e) { kopiert.textContent = LINK; }
  });

  // Offline spielbar (z. B. als App auf dem Startbildschirm): Dateien werden im Browser gemerkt, siehe sw.js
  // Beim ersten Besuch erst, wenn das Spiel steht, damit das Merken dem Laden nicht die Leitung wegnimmt. Den ganzen Vorrat holt sw.js noch etwas später; vorher nachsehen, ob es eine neuere sw.js gibt, sonst holt die alte neue Dateien unter alten Nummern
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const sw = navigator.serviceWorker, an = () => sw.register("sw.js").catch(() => {}), warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const bereit = new Promise((ok) => addEventListener("spiel-bereit", ok, { once: true }));
    if (sw.controller) an(); else Promise.race([bereit.then(() => warte(4000)), warte(60000)]).then(an);
    bereit.then(() => warte(30000)).then(() => sw.ready).then((r) => r.update().catch(() => {}).then(() => warte(2000)).then(() => r)).then((r) => r.active && r.active.postMessage("vorrat:" + ((document.querySelector('script[src*="lauf.js?v="]') || {}).src || "").split("v=")[1]));
  }

  // Am Handy öffnet der Knopf „Jetzt spielen“ das Spiel im Vollbild
  document.querySelectorAll(".lauf-handy-start").forEach(k => k.addEventListener("click", () => {
    if (window.froebelRennen) window.froebelRennen.oeffnen();
  }));
})();
