// Parti comuni a tutte le pagine del sito: traduzione, menu, prezzi, numero del carrello.
import { t, traduciPagina } from "./testi.js";
import { $, riduci } from "./comune.js";
import * as carrello from "./carrello.js";
import { prezzo, valuta, spedizione, nomePaese, cambioEuro, elencoPaesi, paeseAttuale, aggiornaCambi } from "./paese.js";

traduciPagina();

// ---------- Menu ----------
const apriMenu = document.querySelector(".apri-menu");
const mostraMenu = (si) => { $("menu").classList.toggle("aperto", si); apriMenu.setAttribute("aria-expanded", si); };
apriMenu.addEventListener("click", () => mostraMenu(!$("menu").classList.contains("aperto")));
$("menu").addEventListener("click", (e) => { if (e.target.tagName === "A") mostraMenu(false); });

// ---------- Prezzi ----------
export function testoCambio() {
  const { valore, data } = cambioEuro();
  return t(data ? "Cambio del {d}: 1 CHF = {v} EUR." : "Cambio indicativo: 1 CHF = {v} EUR.", { d: data, v: valore });
}
export function scriviPrezzi() {
  document.querySelectorAll("[data-chf]").forEach((e) => { e.textContent = prezzo(+e.dataset.chf); });
  if (!$("nota-spedizione")) return;
  const s = spedizione();
  $("nota-spedizione").textContent = elencoPaesi().length === 1 && paeseAttuale() === "CH"
    ? t("Per ora spedisco solo in Svizzera, a {p}. Per la consegna calcola almeno una settimana: dipende dalla Posta.", { p: prezzo(s.chf) })
    : t("Spedizione, {n}: {p}. Per la consegna calcola almeno una settimana: dipende dalla posta.", { n: nomePaese(), p: prezzo(s.chf) })
      + (s.dazi ? ` ${t("Eventuali dazi e IVA d'importazione sono esclusi.")}` : "");
  $("nota-cambio").hidden = valuta() === "CHF";
  $("nota-cambio").textContent = valuta() === "EUR"
    ? `${t("Puoi pagare in euro o in franchi svizzeri.")} ${testoCambio()}`
    : t("I prezzi in questa valuta sono indicativi. Puoi pagare in franchi svizzeri o in euro.");
}

// ---------- Aggiunta al carrello ----------
// Immagine piccola, perché il carrello si salva nel browser.
export async function miniatura(file) {
  const f = await riduci(file, 640);
  if (!f || f.size > 400 * 1024) return null;
  return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(f); });
}
export function avvisaAggiunto(riuscito) {
  $("aggiunto-testo").textContent = t(riuscito ? "Aggiunto al carrello" : "Il browser non permette di salvare il carrello. Disattiva la navigazione privata e riprova.");
  $("aggiunto-vai").hidden = !riuscito;
  $("aggiunto").hidden = false;
}
$("aggiunto-chiudi")?.addEventListener("click", () => { $("aggiunto").hidden = true; });

// ---------- Avvio ----------
window.addEventListener("cambiopaese", scriviPrezzi);
scriviPrezzi();
aggiornaCambi();
carrello.mostraNumero();
window.addEventListener("pageshow", carrello.mostraNumero);
window.addEventListener("storage", carrello.mostraNumero);
