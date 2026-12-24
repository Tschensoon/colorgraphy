// Wird von mehreren Modulen eingebunden, damit eine Mischung aus alten und neuen Dateien auffällt.
const VOR = "froebelinchens-world-";
// Läuft dieses Modul in einer alten Seite aus dem Offline-Speicher, passen die Module nicht zusammen: Speicher leeren und einmal frisch laden
if (globalThis.document && globalThis.caches && !document.querySelector('meta[name="fassung"]') && document.getElementById("ladetext")) {
  let schon = true; try { schon = sessionStorage.getItem(VOR + "frisch") === "1"; sessionStorage.setItem(VOR + "frisch", "1"); } catch { /* gesperrt */ }
  if (!schon) caches.keys().then((l) => Promise.all(l.filter((k) => /^froebelinchens-world-(?!2-)/.test(k)).map((k) => caches.delete(k)))).catch(() => {}).then(() => location.reload());
}
