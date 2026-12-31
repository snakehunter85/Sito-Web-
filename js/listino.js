// Pagina Prezzi.
import { LAVORI } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import { nomePaese, elencoPaesi, paeseAttuale, scegliPaese } from "./paese.js";
import { scriviPrezzi } from "./base.js";

for (const [chiave, l] of Object.entries(LAVORI)) {
  if (l.suRichiesta) continue;
  const costo = crea("span", { className: "listino-prezzo" });
  if (!l.unita) costo.append(`${t("da")} `);
  const cifra = crea("b");
  cifra.dataset.chf = l.da;
  costo.append(cifra);
  if (l.unita) costo.append(` ${t(l.unita)}`);
  $("listino").append(crea("li", {}, crea("a", { href: l.pagina ? `${l.pagina}.html` : `ordina.html?lavoro=${chiave}` },
    crea("strong", { textContent: t(l.nome) }), crea("span", { textContent: t(l.testo) }), costo)));
}
for (const c of elencoPaesi()) $("paese").add(new Option(nomePaese(c), c));
$("paese").value = paeseAttuale();
document.querySelector(".paese").hidden = elencoPaesi().length < 2;
$("paese").addEventListener("change", (e) => scegliPaese(e.target.value));
scriviPrezzi();
