// Pagina del carrello: articoli, indirizzo e pagamento.
import { LAVORI, EXTRA } from "./dati.js";
import { chf, euro, inEuro, spedizione, nomePaese, aggiornaCambi } from "./paese.js";
import { t, traduciPagina } from "./testi.js";
import { $, crea, pulito, riferimento, indirizzo, linkPagamento, campoErrato, spedisci } from "./comune.js";
import { supplementoFilo } from "./calcolo.js";
import * as carrello from "./carrello.js";

traduciPagina();
const parametri = new URLSearchParams(location.search);
const modulo = $("cassa");

function dettagli(a) {
  return [a.materiale, a.multicolore && t("3 o 4 colori"), supplementoFilo(a.disegno) && t("filo metallizzato, +{p} al pezzo", { p: chf(supplementoFilo(a.disegno)) }), ...a.extra.map((x) => t(EXTRA[x].nome))].filter(Boolean).join(", ");
}
function cambia(id, quantita) {
  const n = Math.floor(quantita);
  carrello.salva(carrello.leggi().map((a) => (a.id === id ? { ...a, quantita: Math.min(500, Math.max(1, n || 1)) } : a)));
  mostra();
}
function mostra() {
  const articoli = carrello.leggi(), c = carrello.conto(articoli, spedizione());
  $("vuoto").hidden = !!articoli.length;
  $("pieno").hidden = !articoli.length;
  $("articoli").replaceChildren(...articoli.map((a, i) => {
    const nome = t(LAVORI[a.lavoro].nome);
    const numero = crea("input", { type: "number", min: 1, max: 500, value: a.quantita, inputMode: "numeric" });
    numero.setAttribute("aria-label", `${t("Quantità")}, ${carrello.descrizione(a) || nome}`);
    numero.addEventListener("change", () => cambia(a.id, +numero.value));
    const bottone = (testo, etichetta, fai) => {
      const b = crea("button", { type: "button", textContent: testo });
      b.setAttribute("aria-label", etichetta);
      b.addEventListener("click", fai);
      return b;
    };
    const via = crea("button", { type: "button", className: "togli", textContent: t("Togli") });
    via.addEventListener("click", () => { carrello.salva(carrello.leggi().filter((x) => x.id !== a.id)); mostra(); });
    return crea("li", {},
      a.immagini?.length ? crea("img", { src: a.immagini[0], alt: "" }) : crea("span", { className: "senza-immagine" }),
      crea("div", {}, crea("h3", { textContent: nome }), crea("p", { textContent: carrello.descrizione(a) }), crea("p", { className: "aiuto", textContent: dettagli(a) }),
        crea("div", { className: "quantita" }, bottone("−", t("Un pezzo in meno"), () => cambia(a.id, a.quantita - 1)), numero, bottone("+", t("Un pezzo in più"), () => cambia(a.id, a.quantita + 1)), via)),
      crea("b", { className: "importo", textContent: chf(c.importi[i]) }));
  }));
  $("c-prodotti").textContent = chf(c.prodotti);
  $("c-spedizione").textContent = chf(spedizione().chf);
  $("c-totale").textContent = chf(c.totale);
  $("c-euro").textContent = t("oppure {p}", { p: euro(inEuro(c.totale)) });
  $("troppi").hidden = !c.troppi;
  $("c-paga").disabled = c.troppi;
  $("c-paga").textContent = t("Ordina e paga {p}", { p: chf(c.totale) });
}

const CONFERMA_ORDINE = "Grazie, ho ricevuto il tuo ordine {r}. Inizio a stampare quando arriva il pagamento: se non l'hai ancora fatto, trovi il link qui sotto. Per la consegna in Svizzera calcola almeno una settimana. A presto, Andrea Mattia, Layer Zero";

modulo.addEventListener("submit", async (e) => {
  e.preventDefault();
  const articoli = carrello.leggi(), c = carrello.conto(articoli, spedizione());
  if (!articoli.length) { mostra(); return; }
  if (c.troppi || campoErrato(modulo)) return;
  const f = new FormData(modulo);
  if (f.get("_honey")) return;
  $("c-paga").disabled = true;
  $("c-paga").textContent = t("Invio in corso…");

  const rif = riferimento(), centesimi = Math.round(c.totale * 100);
  const file = [];
  for (const [i, a] of articoli.entries()) {
    for (const [n, dati] of (a.immagini || []).entries()) file.push(new File([await (await fetch(dati)).blob()], `articolo-${i + 1}-${n + 1}.jpg`, { type: "image/jpeg" }));
  }
  const voci = Object.fromEntries(articoli.map((a, i) => [t("Articolo {n}", { n: i + 1 }),
    `${a.quantita} × ${t(LAVORI[a.lavoro].nome)} (${dettagli(a)}): ${chf(c.importi[i])}\n${carrello.descrizione(a)}`]));
  spedisci({
    _subject: t("Ordine {r}: {l}, {n}", { r: rif, l: carrello.pezzi(articoli) === 1 ? t("1 pezzo") : t("{n} pezzi", { n: carrello.pezzi(articoli) }), n: f.get("nome") }),
    _template: "table", _replyto: f.get("email"), _autoresponse: t(CONFERMA_ORDINE, { r: rif }),
    _next: indirizzo({ inviato: rif, totale: centesimi, lingua: window.LINGUA }, ""),
    [t("Riferimento")]: rif, [t("Nome")]: f.get("nome"), email: f.get("email"), [t("Telefono")]: f.get("telefono") || "-",
    [t("Indirizzo")]: `${f.get("via")}, ${f.get("npa")} ${f.get("localita")}, ${nomePaese()}`,
    ...voci, [t("Spedizione")]: chf(spedizione().chf), [t("Totale")]: chf(c.totale), [t("Note")]: f.get("note") || "-",
    [t("Se non hai ancora pagato, usa questo link")]: linkPagamento(centesimi, rif),
  }, file);
});

// Dopo l'invio FormSubmit riporta qui: si svuota il carrello e si passa al pagamento.
function dopoOrdine(rif, centesimi) {
  const link = linkPagamento(centesimi, rif), chiave = `lz-pagamento-${rif}`;
  let giaPortato = false;
  try { giaPortato = !!localStorage.getItem(chiave); localStorage.setItem(chiave, "1"); } catch { giaPortato = true; }
  if (!giaPortato) {
    carrello.salva([]);
    setTimeout(() => location.assign(link), 1800);
  }
  $("negozio").hidden = true;
  $("fatto").hidden = false;
  $("fatto-testo").textContent = t("Ordine {n} ricevuto. Ultimo passo: il pagamento, sulla pagina sicura di Stripe.", { n: rif });
  $("fatto-paga").href = link;
  $("fatto-paga").textContent = t("Paga {p}", { p: chf(centesimi / 100) });
}

const rif = pulito(parametri.get("inviato") || "").slice(0, 40), centesimi = Math.floor(+parametri.get("totale")) || 0;
if (rif && centesimi >= 100) dopoOrdine(rif, centesimi);
carrello.mostraNumero();
mostra();
aggiornaCambi();
window.addEventListener("cambiopaese", mostra);
window.addEventListener("pageshow", mostra);
window.addEventListener("storage", () => { carrello.mostraNumero(); mostra(); });
