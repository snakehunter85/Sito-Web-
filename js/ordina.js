// Pagina Ordina: calcolo del prezzo, carrello e richiesta di preventivo.
import { EMAIL, LAVORI, MATERIALI, EXTRA, PROGETTI, FILAMENTI } from "./dati.js";
import { calcola } from "./calcolo.js";
import { t } from "./testi.js";
import { $, crea, segno, pulito, riferimento, indirizzo, campoErrato, riduci, spedisci } from "./comune.js";
import * as carrello from "./carrello.js";
import { chf, prezzo, valuta, spedizione, nomePaese, inEuro, euro } from "./paese.js";
import { miniatura, avvisaAggiunto, testoCambio } from "./base.js";
import {} from "./listino.js";

const parametri = new URLSearchParams(location.search);
const progetto = PROGETTI.find((p) => p.nome === parametri.get("progetto")); // scelto nella pagina Progetti
const provato = new URLSearchParams(location.hash.slice(1)); // scritta e colori provati in 3D
// ---------- Preventivo ----------
const modulo = $("modulo");

function scelte(contenitore, nome, voci) {
  const prima = modulo.querySelector(`[name="${nome}"]:checked`)?.value;
  const attiva = voci.some(([v]) => v === prima) ? prima : voci[0][0];
  contenitore.replaceChildren(...voci.map(([v, testo]) =>
    crea("label", {}, crea("input", { type: "radio", name: nome, value: v, checked: v === attiva }), crea("span", { textContent: t(testo) }))));
}
scelte($("q-lavoro"), "lavoro", Object.entries(LAVORI).map(([k, l]) => [k, l.nome]));
const lavoroScelto = () => modulo.querySelector('[name="lavoro"]:checked').value;
scelte($("q-materiale"), "materiale", Object.entries(MATERIALI).map(([k, [n]]) => [k, n]));
for (const [k, e] of Object.entries(EXTRA)) {
  const costo = crea("small");
  const l = crea("label", { className: "spunta" }, crea("input", { type: "checkbox", name: "extra", value: k }), `${t(e.nome)} `, costo);
  if (e.alPezzo) costo.dataset.piu = e.alPezzo; else costo.textContent = `+${e.percentuale * 100}%`;
  $("q-extra").append(l);
}

function adattaCampi() {
  const chiave = lavoroScelto(), l = LAVORI[chiave];
  modulo.elements.descrizione.placeholder = t(l.scrivi);
  $("q-scopri").hidden = !l.pagina;
  if (l.pagina) $("q-scopri").firstElementChild.href = `${l.pagina}.html`;
  const libero = l.suRichiesta || l.orario;
  $("r-taglia").hidden = !l.taglie;
  if (l.taglie) scelte($("q-taglia"), "taglia", Object.entries(l.taglie).map(([k, [n]]) => [k, n]));
  $("r-quantita").hidden = !!libero;
  $("r-grammi").hidden = !l.alGrammo;
  $("r-ore").hidden = !l.orario;
  $("r-materiale").hidden = !!libero || Object.keys(MATERIALI).length < 2;
  $("r-colori").hidden = !!(libero || l.monocolore);
  scelte($("q-colori"), "colori", l.coloriInclusi ? [["base", "1 o 2 colori"], ["multi", "3 o 4 colori"]] : [["base", "1 colore"], ["multi", "Da 2 a 4 colori"]]);
  $("r-extra").hidden = !!l.suRichiesta;
  modulo.querySelectorAll('[name="extra"]').forEach((c) => {
    const e = EXTRA[c.value];
    const nascondi = !!((e.solo && !e.solo.includes(chiave)) || (e.alPezzo && l.orario) || l.suRichiesta);
    c.closest("label").hidden = nascondi;
    if (nascondi) c.checked = false;
  });
}
function impostaLavoro(k) { modulo.querySelector(`[name="lavoro"][value="${k}"]`).checked = true; adattaCampi(); aggiorna(); }

function leggiScelta() {
  const f = new FormData(modulo);
  return {
    lavoro: f.get("lavoro"), taglia: f.get("taglia"), quantita: +f.get("quantita"), grammi: +f.get("grammi"), ore: +f.get("ore"),
    materiale: f.get("materiale"), multicolore: f.get("colori") === "multi", extra: f.getAll("extra"),
  };
}
// Prezzo certo e quantità piccola: va nel carrello, senza preventivo.
const pagaSubito = (s) => s.quantita >= 1 && s.quantita <= (LAVORI[s.lavoro].subitoFinoA || 0) && !s.extra.includes("urgente");
function aggiorna() {
  const scelta = leggiScelta();
  const { righe, totale } = calcola(scelta, spedizione());
  const subito = pagaSubito(scelta);
  $("conto-titolo").textContent = t(subito ? "Prezzo" : totale == null ? "Preventivo" : "Stima");
  $("invia").textContent = t(subito ? "Aggiungi al carrello" : totale == null ? "Chiedi il preventivo" : "Invia la richiesta");
  for (const id of ["r-dati", "r-email", "r-nota", "r-link"]) $(id).hidden = subito;
  $("foto-aiuto").textContent = t(progetto || provato.get("scritta") ? "La foto è facoltativa: serve solo se vuoi cambiare qualcosa nel progetto. Massimo 3." : LAVORI[scelta.lavoro].subitoFinoA ? "Per i portachiavi è facoltativa: serve solo se vuoi un logo o un disegno. Massimo 3."
    : "Serve almeno un'immagine: l'oggetto da riprodurre, il pezzo rotto, il logo o uno schizzo. Massimo 3.");
  const su = totale == null;
  $("totale").textContent = su ? t("Su richiesta") : prezzo(totale);
  $("totale-chf").textContent = !su ? { CHF: t("oppure {p}", { p: euro(inEuro(totale)) }), EUR: t("oppure {p}", { p: chf(totale) }) }[valuta()]
    || t("Pagherai {a} o {b}", { a: chf(totale), b: euro(inEuro(totale)) }) : t(LAVORI[scelta.lavoro].suRichiesta ? "Descrivimi l'idea e ti rispondo con un prezzo." : "Oltre i 25 cm preparo un preventivo su misura: scrivimi le dimensioni e ti rispondo con il prezzo.");
  $("righe").replaceChildren(...righe.map(([testo, v, valori]) => crea("div", {}, crea("dt", { textContent: t(testo, valori) }), crea("dd", { textContent: segno(v, prezzo) }))));
  document.querySelectorAll("[data-piu]").forEach((e) => { e.textContent = t("+{p} al pezzo", { p: prezzo(+e.dataset.piu) }); });
}
modulo.addEventListener("input", (e) => { if (e.target.name === "lavoro") adattaCampi(); aggiorna(); });

// ---------- Dati della richiesta ----------
function riassunto(s, totale) {
  const l = LAVORI[s.lavoro], fisico = !l.orario && !l.suRichiesta;
  const f = new FormData(modulo);
  const voci = {
    Lavoro: t(l.nome),
    ...(l.taglie && { Dimensione: t((l.taglie[s.taglia] || [])[0]) }),
    ...(fisico && { Quantità: s.quantita, Materiale: s.materiale }),
    ...(fisico && !l.monocolore && { Colori: modulo.querySelector('[name="colori"]:checked + span').textContent }),
    ...(l.alGrammo && { "Peso stimato": `${s.grammi} g` }),
    ...(l.orario && { "Ore di modellazione": s.ore }),
    ...(s.extra.length && { Aggiunte: s.extra.map((x) => t(EXTRA[x].nome)).join(", ") }),
    "Stima totale": totale == null ? t("Su richiesta") : t("{a}, pari a {b} ({c})", { a: chf(totale), b: euro(inEuro(totale)), c: testoCambio().replace(/\.$/, "") }),
    Indirizzo: `${f.get("via") || "-"}, ${f.get("npa") || ""} ${f.get("localita") || ""}, ${nomePaese()}`,
  };
  return Object.fromEntries(Object.entries(voci).map(([k, v]) => [t(k), v]));
}
// Alternativa al modulo: apre il programma di posta del cliente con la richiesta già scritta.
$("mio-indirizzo").textContent = EMAIL;
$("scrivi-email").addEventListener("click", (e) => {
  const s = leggiScelta(), f = new FormData(modulo);
  const righe = Object.entries(riassunto(s, calcola(s, spedizione()).totale)).map(([k, v]) => `${k}: ${v}`);
  const testo = [t("Ciao, vorrei un preventivo."), "", ...righe, "", `${t("Descrizione")}:`, f.get("descrizione") || "", "",
    ...(f.get("link_file") ? [`${t("Link file 3D")}: ${f.get("link_file")}`] : []), t("(Allega qui le foto o uno schizzo)"), "",
    f.get("nome") || "", f.get("telefono") || ""].join("\r\n").trimEnd();
  e.currentTarget.href = `mailto:${EMAIL}?subject=${encodeURIComponent(t("Preventivo: {l}", { l: t(LAVORI[s.lavoro].nome) }))}&body=${encodeURIComponent(testo)}`;
});

// ---------- Foto ----------
const MAX_FOTO = 3, foto = [];
function togliFoto(quale) {
  for (let i = foto.length - 1; i >= 0; i--) if (quale(foto[i])) { URL.revokeObjectURL(foto[i].url); foto.splice(i, 1); }
}
function mostraFoto() {
  $("q-anteprime").replaceChildren(...foto.map((f, i) => {
    const via = crea("button", { type: "button", textContent: t("Togli") });
    via.setAttribute("aria-label", t("Togli la foto {n}", { n: i + 1 }));
    via.addEventListener("click", () => { togliFoto((x) => x === f); mostraFoto(); });
    return crea("figure", {}, crea("img", { src: f.url, alt: t("Foto {n}", { n: i + 1 }) }), via);
  }));
  $("q-aggiungi").hidden = foto.length >= MAX_FOTO;
  if (foto.length) mostraErrore("");
}
async function aggiungiFoto(lista) {
  let grande = false;
  for (const f of [...lista].filter((x) => x.type.startsWith("image/") || /\.hei[cf]$/i.test(x.name))) {
    const pronta = await riduci(f);
    if (!pronta) { grande = true; continue; }
    if (foto.length >= MAX_FOTO) break;
    foto.push({ file: pronta, url: URL.createObjectURL(pronta) });
  }
  mostraFoto();
  if (grande) mostraErrore(t("Una foto supera i 5 MB. Scegline una più leggera o salvala in JPG."));
}
$("q-foto").addEventListener("change", async (e) => { const l = [...e.target.files]; e.target.value = ""; await aggiungiFoto(l); });
$("r-foto").addEventListener("dragover", (e) => e.preventDefault());
$("r-foto").addEventListener("drop", (e) => { e.preventDefault(); aggiungiFoto(e.dataTransfer.files); });

// ---------- Invio ----------
function mostraErrore(testo) { $("errore").textContent = testo; $("errore").hidden = !testo; }
const CONFERMA = "Ciao, ho ricevuto la tua richiesta di preventivo {r}. La controllo e ti rispondo con il prezzo definitivo e i tempi. Il prezzo qui sotto è una stima: non è ancora un ordine e adesso non paghi nulla. Per la consegna in Svizzera calcola almeno una settimana. A presto, Andrea Mattia, Layer Zero";
// I dati stanno dopo il #, quindi non arrivano a nessun server.
function linkRisposta(voci) {
  const u = new URL("risposta.html", location.href);
  u.hash = new URLSearchParams(voci);
  return u.href;
}
modulo.addEventListener("submit", async (e) => {
  e.preventDefault();
  mostraErrore("");
  if (campoErrato(modulo)) return;
  if (!foto.length && !progetto && !provato.get("scritta") && !LAVORI[lavoroScelto()].subitoFinoA) {
    mostraErrore(t("Manca una foto o un disegno. Aggiungine almeno uno e invia di nuovo."));
    $("r-foto").scrollIntoView({ block: "center" });
    return;
  }
  if (pagaSubito(leggiScelta())) { await mettiNelCarrello(); return; }
  const f = new FormData(modulo);
  if (f.get("_honey")) return;

  const s = leggiScelta(), l = LAVORI[s.lavoro], rif = riferimento();
  const { righe, totale } = calcola(s, spedizione());
  // Il cliente riceve una copia di questi dati con la conferma automatica (che richiede il controllo anti-robot di FormSubmit).
  const dati = {
    _subject: t("Preventivo {r}: {l}, {n}", { r: rif, l: t(l.nome), n: f.get("nome") }),
    _template: "table", _replyto: f.get("email"),
    _autoresponse: t(CONFERMA, { r: rif }),
    _next: indirizzo({ inviato: rif, lingua: window.LINGUA }, ""),
    [t("Riferimento")]: rif, [t("Nome")]: f.get("nome"), email: f.get("email"), [t("Telefono")]: f.get("telefono") || "-",
    ...riassunto(s, totale), [t("Descrizione")]: f.get("descrizione"),
    [t("Link file 3D")]: f.get("link_file") || "-",
    [t("Dettagli")]: righe.map(([testo, v, valori]) => `${t(testo, valori)}: ${segno(v, chf)}`).join("\n") || "-",
    [t("Riservato a Layer Zero: apri la risposta pronta")]: linkRisposta({ rif, chf: totale ?? "", nome: f.get("nome"), email: f.get("email"), lingua: window.LINGUA }),
  };
  $("invia").disabled = true;
  $("invia").textContent = t("Invio in corso…");
  spedisci(dati, foto.map((x) => x.file));
});
// Se il cliente torna indietro col browser, il pulsante deve funzionare di nuovo.
window.addEventListener("pageshow", () => { $("invia").disabled = false; aggiorna(); });
async function mettiNelCarrello() {
  const s = leggiScelta();
  const riuscito = carrello.aggiungi({
    lavoro: s.lavoro, taglia: s.taglia, quantita: Math.floor(s.quantita), materiale: s.materiale, multicolore: s.multicolore, extra: s.extra,
    descrizione: modulo.elements.descrizione.value.trim(), immagini: (await Promise.all(foto.map((x) => miniatura(x.file)))).filter(Boolean),
  });
  if (riuscito) { modulo.elements.descrizione.value = ""; togliFoto(() => true); mostraFoto(); }
  avvisaAggiunto(riuscito);
}

// Dal listino, più in basso nella stessa pagina, si torna al modulo con il lavoro già scelto.
const scorri = (id) => $(id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
$("listino").addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.metaKey || e.ctrlKey || !new URL(a.href).searchParams.has("lavoro")) return; // gli altri hanno una pagina propria
  e.preventDefault();
  impostaLavoro(new URL(a.href).searchParams.get("lavoro"));
  scorri("preventivo");
});

// ---------- Avvio ----------
const colorato = (k) => (Object.hasOwn(FILAMENTI, provato.get(k)) ? provato.get(k) : "");
modulo.elements.descrizione.value = [
  progetto && t("Vorrei il progetto \"{n}\".", { n: t(progetto.nome) }),
  provato.get("scritta") && !provato.get("lettere") && t("Scritta \"{s}\" incisa, colore {c}.", { s: provato.get("scritta").slice(0, 40), c: colorato("base") }),
  provato.get("scritta") && provato.get("lettere") && t("Scritta \"{s}\", base {b}, lettere {l}.", { s: provato.get("scritta").slice(0, 40), b: colorato("base"), l: colorato("lettere") }),
  !provato.get("scritta") && colorato("base") && t("Colore: {c}.", { c: colorato("base") }),
].filter(Boolean).join(" ");
window.addEventListener("cambiopaese", aggiorna);
impostaLavoro(Object.hasOwn(LAVORI, parametri.get("lavoro")) ? parametri.get("lavoro") : "portachiavi");
if (parametri.get("inviato")) {
  $("esito").textContent = t("Richiesta inviata. Il tuo numero è {n}: ricevi una conferma automatica e poi ti rispondo con il prezzo definitivo. Se non la trovi, guarda nella posta indesiderata.", { n: pulito(parametri.get("inviato")).slice(0, 40) });
  $("esito").hidden = false;
  history.replaceState(null, "", location.pathname);
}
// Il modulo si riempie dopo il caricamento: il punto richiesto va cercato di nuovo.
if (location.hash === "#prezzi") $("prezzi").scrollIntoView();
