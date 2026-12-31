// Pagine dei singoli lavori (portachiavi, targhette, regali…): prezzi presi da dati.js e collegamenti agli altri.
import { LAVORI, SCONTI_QUANTITA, EXTRA } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import { scriviPrezzi } from "./base.js";
import { mosaico } from "./mosaico.js";

const chiave = $("lavoro").dataset.lavoro, l = LAVORI[chiave];
function riga(nome, chf, davanti = "") {
  const valore = crea("dd");
  if (chf == null) valore.textContent = t("Su preventivo");
  else {
    const cifra = crea("b");
    cifra.dataset.chf = chf;
    valore.append(davanti, cifra);
  }
  $("prezzi-lavoro").append(crea("div", {}, crea("dt", { textContent: nome }), valore));
}
if (l.taglie) {
  for (const [nome, prezzo] of Object.values(l.taglie)) riga(t(nome), prezzo);
  if (chiave === "litofania") riga(t(EXTRA.led.nome), EXTRA.led.alPezzo, "+");
  $("sconti").textContent = SCONTI_QUANTITA.map(([n, s]) => t("Da {n} pezzi uguali: -{s}%.", { n, s: Math.round(s * 100) })).join(" ");
  $("sconti").hidden = false;
} else {
  riga(t("Un pezzo"), l.prezzo);
  for (const [n, prezzo] of l.scaglioni) riga(t("Da {n} pezzi, l'uno", { n }), prezzo);
}
mosaico($("mosaico"), chiave);
scriviPrezzi();
