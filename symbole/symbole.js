// Gerenderte Symbole statt System-Emojis, dazu gehört symbole.css. Erzeugt von studio/quellen/03/packen.py
export const sy = (name) => '<i class="sy sy-' + name + '" aria-hidden="true"></i>';
// Emoji -> Name
export const AUS = {
  "★": "stern", "⭐": "stern", "🌟": "stern", "♥": "herz", "❤": "herz", "🤍": "herzleer", "✓": "haken", "✖": "zu",
  "⚠": "warnung", "🧶": "knaeuel", "🎯": "pfeile", "🎁": "geschenk", "😄": "lachen", "😆": "lachen", "🪃": "konter", "🎂": "turm",
  "🎨": "farben", "❄": "eis", "🎰": "walze", "💧": "tropfen", "🏰": "burg", "🏠": "haus", "🏡": "dorf", "🧁": "toertchen",
  "🎵": "musik", "🎶": "musik", "🐥": "enten", "🐤": "enten", "☁": "wolken", "🏆": "pokal", "🔒": "schloss", "🛏": "bett",
  "🥕": "moehre", "🔭": "fernrohr", "🎉": "konfetti", "😋": "lecker", "🌷": "tulpe", "✨": "glitzer", "🦆": "ente", "🐑": "schaf",
  "🎀": "schleife", "🪂": "wind", "🔊": "ton", "🔇": "tonaus", "🥇": "medaille", "🐌": "schnecke", "🛡": "schild", "🔥": "feuer",
  "👥": "leute", "🔺": "dach", "🌻": "sonnenblume", "🟫": "boden", "🛋": "sofa", "🍰": "kuchen", "💡": "lampe", "📚": "buecher",
  "🖼": "bild", "⚽": "ball", "🧢": "muetze", "📖": "buch", "🧸": "teddy", "🌸": "blumen", "🔵": "murmeln", "💌": "brief",
  "🔎": "lupe", "❗": "achtung", "🤭": "kichern", "🤫": "kichern", "👀": "augen", "🍒": "kirsche", "🕯": "kerze", "🖌": "pinsel",
  "🥁": "trommel", "🪐": "planet", "👋": "winken", "🔨": "hammer", "🍪": "keks", "🌈": "regenbogen", "☀": "sonne", "💨": "puste",
  "🛝": "rutsche", "🌳": "baum", "🎈": "ballon", "🚗": "auto", "🚂": "zug", "🔴": "kugel", "🔔": "glocke", "👁": "auge",
  "🦌": "geweih", "🐟": "fisch", "🧦": "socke", "💥": "knall", "👤": "konto", "🔁": "nochmal", "🛷": "schlitten", "🧲": "magnet",
  "✈": "luft", "🚤": "wasser", "🗄": "buero", "👆": "finger", "👕": "pulli", "⏸": "pause", "🗺": "abenteuer", "🏁": "wettrennen",
  "💬": "chat", "🌱": "figuren", "👑": "krone", "🦒": "figuren", "🐢": "figuren", "🦔": "figuren", "🐰": "figuren", "🐻": "figuren",
  "🐘": "figuren", "🐒": "figuren", "🐧": "figuren", "🐨": "figuren", "🐱": "figuren", "🦊": "figuren", "🐼": "figuren", "🐶": "figuren",
  "👱": "figuren"
};
const SUCHE = new RegExp("(" + Object.keys(AUS).sort((a, b) => b.length - a.length).join("|") + ")(?:\\uFE0F|\\u200D[\\u2640\\u2642]\\uFE0F?)*", "gu");
// Name zu einem Emoji oder ""
export const syName = (zeichen) => AUS[String(zeichen).replace(/[\uFE0F\u200D\u2640\u2642]/g, "")] || "";
// Emojis in fertigem HTML ersetzen (nur für eigene Texte, nie für Spielernamen)
export const syHtml = (html) => String(html).replace(SUCHE, (_, z) => sy(AUS[z]));
// Wie el.textContent = text, Emojis werden zu Symbolen. Text bleibt Text, sicher auch mit Spielernamen.
// Gleicher Text wie beim letzten Mal: nichts tun, darf also je Bild aufgerufen werden.
export function setze(el, text) {
  text = String(text); if (el._syText === text && el.firstChild) return;
  const teile = []; let ab = 0;
  for (const m of text.matchAll(SUCHE)) {
    if (m.index > ab) teile.push(text.slice(ab, m.index));
    const i = document.createElement("i"); i.className = "sy sy-" + AUS[m[1]]; i.setAttribute("aria-hidden", "true"); teile.push(i); ab = m.index + m[0].length;
  }
  if (ab < text.length) teile.push(text.slice(ab));
  el.replaceChildren(...teile); el._syText = text;
}
