// Pagina Progetti: modelli 3D da ordinare, con il visore. L'elenco è PROGETTI in dati.js.
import { PROGETTI, FILAMENTI } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import { scriviPrezzi } from "./base.js";
import { bobine } from "./bobine.js";

const visore = $("visore");
let scena = null, aperto = null, preferito = "Cotton White";
const colore = () => visore.querySelector('[name="visore-c"]:checked').value;
const ordina = (p, c) => `ordina.html?${new URLSearchParams({ lavoro: p.lavoro, progetto: p.nome })}${c ? `#${new URLSearchParams({ base: c })}` : ""}`;

$("con-progetti").hidden = !PROGETTI.length;
$("senza-progetti").hidden = PROGETTI.length > 0;
for (const p of PROGETTI) {
  const apri = crea("button", { type: "button", className: "apri-3d" },
    crea("img", { src: `assets/progetti/${p.immagine}`, alt: t("Immagine 3D: {n}", { n: t(p.nome) }), loading: "lazy" }),
    crea("span", { textContent: t("Guarda in 3D") }));
  apri.addEventListener("click", () => mostra(p));
  const voce = crea("li", {}, apri, crea("h2", { textContent: t(p.nome) }), crea("p", { textContent: t(p.testo) }));
  if (p.da) {
    const cifra = crea("b");
    cifra.dataset.chf = p.da;
    voce.append(crea("p", {}, `${t("da")} `, cifra));
  }
  voce.append(crea("a", { href: ordina(p), textContent: t("Chiedi il preventivo") }));
  $("galleria").append(voce);
}

async function mostra(p) {
  aperto = p;
  // Tiene l'ultimo colore scelto, se questo progetto lo permette.
  const c = !p.colori || p.colori.includes(preferito) ? preferito : p.colori[0];
  $("visore-colori").replaceChildren();
  bobine($("visore-colori"), "visore-c", c, p.colori);
  $("visore-nome").textContent = t(p.nome);
  $("visore-testo").textContent = t(p.testo);
  $("visore-stato").textContent = t("Carico il modello…");
  scriviColore();
  visore.showModal();
  try {
    scena ??= (await import("./visore.js")).creaVisore($("visore-scena"));
    await scena.apri(p, FILAMENTI[colore()], () => aperto === p);
    if (aperto === p) $("visore-stato").textContent = "";
  } catch {
    if (aperto === p) $("visore-stato").textContent = t("Il 3D non è disponibile su questo browser. Puoi chiedere il preventivo lo stesso.");
  }
}
function scriviColore() {
  $("visore-colore").textContent = colore();
  $("visore-ordina").href = ordina(aperto, colore());
}
$("visore-colori").addEventListener("change", () => { preferito = colore(); scriviColore(); scena?.colora(FILAMENTI[colore()]); });
$("visore-chiudi").addEventListener("click", () => visore.close());
visore.addEventListener("click", (e) => { if (e.target === visore) visore.close(); });
visore.addEventListener("close", () => { aperto = null; scena?.ferma(); });
scriviPrezzi();
