// Hält Shader bereit, die sonst erst mitten im Spiel übersetzt würden: unsichtbare Muster je Stoffart, einmal je Spielstart.
import { T } from "./kern.js";
import { lade } from "./netze.js";
import { fell } from "./fell.js";
import { freund } from "./figur-freunde.js";
import { froebelinchen } from "./figur-giraffe.js";
import { stoffDazu } from "./leute.js";
import { zeugStoff } from "./zeug.js";
import { reittier } from "./reittier.js";

/** Muster für Freunde, Waldgeist, Fröbelinchen, Reitschnecke und lose Dinge. Die Gruppe bleibt am Leben, damit die Programme bleiben */
export async function baueProben(szene, held, reittiere = []) {
  await Promise.all([lade("anke"), held === "giraffe" ? null : lade("giraffe")]);
  const g = new T.Group(), a = freund("anke", null, fell()), b = freund("anke", null, fell()), c = freund("anke", null, fell()); g.name = "proben"; g.visible = false;
  stoffDazu(b.netz.material, b.eigen, true, false); stoffDazu(c.netz.material, c.eigen, false, false); g.add(a.gruppe, b.gruppe, c.gruppe);
  if (held !== "giraffe") g.add(froebelinchen(null, null, fell()).gruppe);
  g.add(new T.Mesh(new T.PlaneGeometry(.01, .01), zeugStoff())); for (const t of reittiere) g.add(reittier(t).netz.clone()); if (!reittiere.length) g.add(reittier.muster());
  szene.add(g); return g;
}
