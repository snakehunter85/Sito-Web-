// Pagina iniziale: miniature da provare e collegamenti alle altre pagine.
import { FILAMENTI, LAVORI, METALLIZZATI } from "./dati.js";
import { t } from "./testi.js";
import { $ } from "./comune.js";
import { scriviPrezzi } from "./base.js";
import { supplementoFilo } from "./calcolo.js";
import { mosaico } from "./mosaico.js";
import { bobine } from "./bobine.js";

bobine($("k-base-colori"), "k-base", "Forest Green");
bobine($("k-testo-colori"), "k-lettere", "Cotton White");
bobine($("k-cuore-colori"), "k-cuore", "Silver", METALLIZZATI); // il ciondolo solo nei colori metallizzati
mosaico($("mosaico"));
const prova = $("prova"), colore = (n) => prova.querySelector(`[name="${n}"]:checked`).value;
// Quello che hai provato arriva già scritto nella pagina successiva.
function scrivi() {
  $("k-base-nome").textContent = colore("k-base");
  $("k-testo-nome").textContent = colore("k-lettere");
  $("k-cuore-nome").textContent = colore("k-cuore");
  $("k-prezzo").dataset.chf = LAVORI.portachiavi.prezzo + supplementoFilo({ base: colore("k-base"), lettere: colore("k-lettere") });
  scriviPrezzi();
  const h = `#${new URLSearchParams({ scritta: $("k-testo").value.trim(), base: colore("k-base"), lettere: colore("k-lettere") })}`;
  $("v-portachiavi").href = `crea.html${h}`;
  $("v-targhetta").href = `ordina.html?lavoro=targhetta${h}`;
  $("v-ciondolo").href = `ordina.html?${new URLSearchParams({ lavoro: "altro", progetto: "Ciondolo a cuore" })}#${new URLSearchParams({ scritta: $("k-testo").value.trim(), base: colore("k-cuore") })}`;
}
scrivi();

let aggiorna = null, attesa = 0;
import("./miniature.js")
  .then((m) => m.creaMiniature(["portachiavi", "targhetta", "ciondolo"].map((n) => [n, $(`m-${n}`)]),
    () => ({ testo: $("k-testo").value.trim(), coloreBase: FILAMENTI[colore("k-base")], coloreTesto: FILAMENTI[colore("k-lettere")], coloreCuore: FILAMENTI[colore("k-cuore")] })))
  .then((a) => { aggiorna = a; })
  .catch(() => {
    prova.classList.add("senza-3d");
    $("prova-aiuto").textContent = t("L'anteprima 3D non è disponibile su questo browser. Puoi ordinare lo stesso.");
  });
prova.addEventListener("input", (e) => {
  scrivi();
  clearTimeout(attesa);
  attesa = setTimeout(() => aggiorna?.(), e.target.id === "k-testo" ? 200 : 0);
});
