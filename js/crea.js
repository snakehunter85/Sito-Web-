// Pagina Portachiavi: il modello da personalizzare e mettere nel carrello.
import { FILAMENTI, LAVORI } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import * as carrello from "./carrello.js";
import { supplementoFilo } from "./calcolo.js";
import { miniatura, avvisaAggiunto, scriviPrezzi } from "./base.js";
import { bobine } from "./bobine.js";

// Colore dalla pagina Colori (?base=), oppure scritta e colori provati nella pagina iniziale (dopo il #).
const provato = new URLSearchParams(location.hash.slice(1));
const richiesto = provato.get("base") || new URLSearchParams(location.search).get("base");
bobine($("k-base-colori"), "k-base", Object.hasOwn(FILAMENTI, richiesto) ? richiesto : "Forest Green");
bobine($("k-testo-colori"), "k-lettere", Object.hasOwn(FILAMENTI, provato.get("lettere")) ? provato.get("lettere") : "Cotton White");
if (provato.get("scritta")) $("k-testo").value = provato.get("scritta").slice(0, 14);
const modello = $("crea");
const colore = (nome) => modello.querySelector(`[name="${nome}"]:checked`).value;
const leggiModello = () => ({
  testo: $("k-testo").value.trim(),
  coloreBase: FILAMENTI[colore("k-base")], coloreTesto: FILAMENTI[colore("k-lettere")],
  altezza: +$("k-altezza").value, base: +$("k-spessore").value, rilievo: +$("k-rilievo").value, foro: $("k-foro").checked,
});
function scriviMisure() {
  $("k-base-nome").textContent = colore("k-base");
  $("k-testo-nome").textContent = colore("k-lettere");
  const piu = supplementoFilo({ base: colore("k-base"), lettere: colore("k-lettere") });
  $("k-prezzo").dataset.chf = LAVORI.portachiavi.prezzo + piu;
  $("k-metallo").hidden = !piu;
  scriviPrezzi();
  for (const k of ["altezza", "spessore", "rilievo"]) $(`k-${k}-o`).textContent = `${$(`k-${k}`).value} mm`;
}
scriviMisure();

let anteprima = null, attesa = 0;
import("./anteprima.js")
  .then((m) => m.creaAnteprima($("scena"), leggiModello, (m) => { $("k-misure").textContent = m; }))
  .then((a) => { anteprima = a; })
  .catch(() => {
    $("scena").classList.add("assente");
    $("scena").textContent = t("L'anteprima 3D non è disponibile su questo browser. Puoi ordinare lo stesso.");
    document.querySelector(".regola").hidden = true;
  });

modello.addEventListener("input", (e) => {
  scriviMisure();
  if (!anteprima) return;
  if (e.target.id !== "k-testo") { anteprima.aggiorna(false); return; }
  clearTimeout(attesa);
  attesa = setTimeout(() => anteprima.aggiorna(true), 350);
});
const nomeFile = () => "portachiavi-" + ($("k-testo").value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "vuoto");
$("k-stl").addEventListener("click", () => anteprima?.scaricaIntero(nomeFile()));
$("k-stl2").addEventListener("click", () => anteprima?.scaricaDiviso(nomeFile()));

modello.addEventListener("submit", async (e) => {
  e.preventDefault();
  const o = leggiModello();
  if (!o.testo) { $("k-testo").focus(); return; }
  clearTimeout(attesa);
  let immagine = null;
  if (anteprima) {
    anteprima.aggiorna(false);
    immagine = await miniatura(await anteprima.foto());
  }
  avvisaAggiunto(carrello.aggiungi({
    lavoro: "portachiavi", quantita: 1, immagini: immagine ? [immagine] : [],
    disegno: { testo: o.testo, base: colore("k-base"), lettere: colore("k-lettere"), altezza: o.altezza, spessore: o.base, rilievo: o.rilievo, foro: o.foro },
  }));
});
