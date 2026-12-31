// Pagina Progetti: modelli 3D non ancora stampati, da ordinare. L'elenco è PROGETTI in dati.js.
import { PROGETTI } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import { scriviPrezzi } from "./base.js";

$("con-progetti").hidden = !PROGETTI.length;
$("senza-progetti").hidden = PROGETTI.length > 0;
for (const p of PROGETTI) {
  const link = crea("a", { href: `ordina.html?${new URLSearchParams({ lavoro: p.lavoro, progetto: p.nome })}` },
    crea("img", { src: `assets/progetti/${p.immagine}`, alt: t("Immagine 3D: {n}", { n: t(p.nome) }), loading: "lazy" }),
    crea("h2", { textContent: t(p.nome) }), crea("p", { textContent: t(p.testo) }));
  if (p.da) {
    const cifra = crea("b");
    cifra.dataset.chf = p.da;
    link.append(crea("p", {}, `${t("da")} `, cifra));
  }
  $("galleria").append(crea("li", {}, link));
}
scriviPrezzi();
