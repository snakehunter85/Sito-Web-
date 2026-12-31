// Pagina Come funziona: calcolatore dei costi per chi ha una stampante.
import { t } from "./testi.js";
import { $ } from "./comune.js";
import { chf } from "./paese.js";
import {} from "./base.js";

const costi = $("costi");
function scriviCosti() {
  const n = (k) => Math.max(0, +costi.elements[k].value || 0);
  const grammi = n("peso") * (1 + n("scarti") / 100);
  const cent = (v) => Math.round(v * 100) / 100;
  const filo = cent((grammi / 1000) * n("filamento")), corrente = cent((n("consumo") / 1000) * n("durata") * n("energia"));
  $("costi-esito").textContent = t("{t} in tutto: {f} di filamento ({g} g) e {c} di corrente.",
    { t: chf(filo + corrente), f: chf(filo), g: Math.round(grammi), c: chf(corrente) });
}
costi.addEventListener("input", scriviCosti);
scriviCosti();
