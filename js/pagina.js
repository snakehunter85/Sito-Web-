import { EMAIL, STRIPE, LAVORI, MATERIALI, EXTRA, FILAMENTI } from "./dati.js";
import { calcola } from "./calcolo.js";
import { t, traduciPagina } from "./testi.js";
import { chf, prezzo, valuta, spedizione, nomePaese, inEuro, euro, cambioEuro, elencoPaesi, paeseAttuale, scegliPaese, aggiornaCambi } from "./paese.js";

traduciPagina();
const $ = (id) => document.getElementById(id);
const parametri = new URLSearchParams(location.search);

function crea(tag, proprieta = {}, ...figli) {
  const e = Object.assign(document.createElement(tag), proprieta);
  e.append(...figli);
  return e;
}

// ---------- Menu ----------
const apriMenu = document.querySelector(".apri-menu");
const mostraMenu = (si) => { $("menu").classList.toggle("aperto", si); apriMenu.setAttribute("aria-expanded", si); };
apriMenu.addEventListener("click", () => mostraMenu(!$("menu").classList.contains("aperto")));
$("menu").addEventListener("click", (e) => { if (e.target.tagName === "A") mostraMenu(false); });

// ---------- Listino e paese ----------
for (const [chiave, l] of Object.entries(LAVORI)) {
  if (l.suRichiesta) continue;
  const costo = crea("span", { className: "listino-prezzo" });
  if (!l.unita) costo.append(`${t("da")} `);
  const cifra = crea("b");
  cifra.dataset.chf = l.da;
  costo.append(cifra);
  if (l.unita) costo.append(` ${t(l.unita)}`);
  const link = crea("a", { href: `?lavoro=${chiave}#preventivo` }, crea("strong", { textContent: t(l.nome) }), crea("span", { textContent: t(l.testo) }), costo);
  link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    impostaLavoro(chiave);
    vai("preventivo");
  });
  $("listino").append(crea("li", {}, link));
}
for (const c of elencoPaesi()) $("paese").add(new Option(nomePaese(c), c));
$("paese").value = paeseAttuale();
document.querySelector(".paese").hidden = elencoPaesi().length < 2;
$("paese").addEventListener("change", (e) => scegliPaese(e.target.value));

const vai = (id) => $(id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

function testoCambio() {
  const { valore, data } = cambioEuro();
  return t(data ? "Cambio del {d}: 1 CHF = {v} EUR." : "Cambio indicativo: 1 CHF = {v} EUR.", { d: data, v: valore });
}
function scriviPrezzi() {
  document.querySelectorAll("[data-chf]").forEach((e) => { e.textContent = prezzo(+e.dataset.chf); });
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

// ---------- Portachiavi ----------
function bobine(contenitore, nome, scelto) {
  for (const [colore, codice] of Object.entries(FILAMENTI)) {
    const r = crea("input", { type: "radio", name: nome, value: colore, checked: colore === scelto });
    const l = crea("label", { title: t(colore) }, r, crea("span", { className: "solo-lettore", textContent: t(colore) }));
    l.style.setProperty("--filo", codice);
    contenitore.append(l);
  }
}
bobine($("k-base-colori"), "k-base", "Smeraldo");
bobine($("k-testo-colori"), "k-lettere", "Bianco");
const modello = $("crea");
const colore = (nome) => modello.querySelector(`[name="${nome}"]:checked`).value;
const leggiModello = () => ({
  testo: $("k-testo").value.trim(),
  coloreBase: FILAMENTI[colore("k-base")], coloreTesto: FILAMENTI[colore("k-lettere")],
  altezza: +$("k-altezza").value, base: +$("k-spessore").value, rilievo: +$("k-rilievo").value, foro: $("k-foro").checked,
});
function scriviMisure() {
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

let testoAutomatico = "";
modello.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!$("k-testo").value.trim()) { $("k-testo").focus(); return; }
  clearTimeout(attesa);
  impostaLavoro("portachiavi");
  const o = leggiModello();
  const d = modulo.elements.descrizione;
  const nuovo = t(`Portachiavi con la scritta "{t}", base color {b}, lettere color {l}, altezza {h} mm, ${o.foro ? "con" : "senza"} foro.`,
    { t: o.testo, b: t(colore("k-base")).toLowerCase(), l: t(colore("k-lettere")).toLowerCase(), h: o.altezza });
  if (!d.value.trim() || d.value === testoAutomatico) d.value = testoAutomatico = nuovo;
  else d.value = d.value.replace(testoAutomatico || "\u0000", "").trim() + `\n${testoAutomatico = nuovo}`;
  if (anteprima) {
    anteprima.aggiorna(false);
    const file = await anteprima.foto();
    togliFoto((f) => f.automatica);
    if (foto.length < MAX_FOTO) foto.unshift({ file, url: URL.createObjectURL(file), automatica: true });
    mostraFoto();
  }
  vai("preventivo");
});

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
  const libero = l.suRichiesta || l.orario;
  $("r-taglia").hidden = !l.taglie;
  if (l.taglie) scelte($("q-taglia"), "taglia", Object.entries(l.taglie).map(([k, [n]]) => [k, n]));
  $("r-quantita").hidden = !!libero;
  $("r-grammi").hidden = !l.alGrammo;
  $("r-ore").hidden = !l.orario;
  $("r-materiale").hidden = !!libero;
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
// Prezzo certo e quantità piccola: si paga alla fine dell'ordine, senza preventivo.
const pagaSubito = (s) => s.quantita >= 1 && s.quantita <= (LAVORI[s.lavoro].subitoFinoA || 0) && !s.extra.includes("urgente");
const segno = (v, f) => (v < 0 ? `−${f(-v)}` : f(v));
function aggiorna() {
  const scelta = leggiScelta();
  const { righe, totale } = calcola(scelta, spedizione());
  const subito = pagaSubito(scelta);
  $("conto-titolo").textContent = t(subito ? "Totale" : "Stima");
  $("invia").textContent = subito ? t("Ordina e paga {p}", { p: chf(totale) }) : t("Invia la richiesta");
  $("foto-aiuto").textContent = t(LAVORI[scelta.lavoro].subitoFinoA ? "Per i portachiavi è facoltativa: serve solo se vuoi un logo o un disegno. Massimo 3."
    : "Serve almeno un'immagine: l'oggetto da riprodurre, il pezzo rotto, il logo o uno schizzo. Massimo 3.");
  const su = totale == null;
  $("totale").textContent = su ? t("Su richiesta") : prezzo(totale);
  $("totale-chf").textContent = !su ? { CHF: t("oppure {p}", { p: euro(inEuro(totale)) }), EUR: t("oppure {p}", { p: chf(totale) }) }[valuta()]
    || t("Pagherai {a} o {b}", { a: chf(totale), b: euro(inEuro(totale)) }) : t("Descrivimi l'idea e ti rispondo con un prezzo.");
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
// Riduce a 1600 px; i formati che il browser non legge (HEIC) partono originali, se sotto 5 MB.
async function riduci(file) {
  try {
    const b = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(b.width, b.height));
    const c = crea("canvas", { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
    if (blob) return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { /* formato non leggibile */ }
  return file.size <= 5 * 1024 * 1024 ? file : null;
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
const pulito = (v) => v.trim().replace(/[^\w.-]/g, "");
function riferimento() {
  const d = new Date(), z = (n) => String(n).padStart(2, "0");
  return `LZ-${String(d.getFullYear()).slice(2)}${z(d.getMonth() + 1)}${z(d.getDate())}-${1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000)}`;
}
function indirizzo(voci, ancora) {
  const u = new URL(location.href);
  u.search = new URLSearchParams(voci);
  u.hash = ancora;
  return u.href;
}
const CONFERMA = "Ciao, ho ricevuto la tua richiesta di preventivo {r}. La controllo e ti rispondo con il prezzo definitivo e i tempi. Il prezzo qui sotto è una stima: non è ancora un ordine e adesso non paghi nulla. Per la consegna in Svizzera calcola almeno una settimana. A presto, Andrea Mattia, Layer Zero";
const CONFERMA_ORDINE = "Grazie, ho ricevuto il tuo ordine {r}. Inizio a stampare quando arriva il pagamento: se non l'hai ancora fatto, trovi il link qui sotto. Per la consegna in Svizzera calcola almeno una settimana. A presto, Andrea Mattia, Layer Zero";
// Importo in centesimi. È il link Stripe di base con cifra, numero e lingua del cliente.
function linkPagamento(centesimi, rif) {
  const u = new URL(STRIPE.CHF);
  u.search = new URLSearchParams({ prefilled_amount: centesimi, client_reference_id: rif, locale: window.LINGUA });
  return u.href;
}
// I dati stanno dopo il #, quindi non arrivano a nessun server.
function linkRisposta(voci) {
  const u = new URL("risposta.html", location.href);
  u.hash = new URLSearchParams(voci);
  return u.href;
}
modulo.addEventListener("submit", (e) => {
  e.preventDefault();
  mostraErrore("");
  const errato = [...modulo.elements].find((c) => c.willValidate && !c.closest("[hidden]") && !c.checkValidity());
  if (errato) { errato.reportValidity(); return; }
  if (!foto.length && !LAVORI[lavoroScelto()].subitoFinoA) {
    mostraErrore(t("Manca una foto o un disegno. Aggiungine almeno uno e invia di nuovo."));
    $("r-foto").scrollIntoView({ block: "center" });
    return;
  }
  const f = new FormData(modulo);
  if (f.get("_honey")) return;

  const s = leggiScelta(), l = LAVORI[s.lavoro], rif = riferimento();
  const { righe, totale } = calcola(s, spedizione());
  // Il cliente riceve una copia di questi dati con la conferma automatica (che richiede il controllo anti-robot di FormSubmit).
  const subito = pagaSubito(s), nome = t(l.nome);
  const dati = {
    _subject: t(subito ? "Ordine {r}: {l}, {n}" : "Preventivo {r}: {l}, {n}", { r: rif, l: nome, n: f.get("nome") }),
    _template: "table", _replyto: f.get("email"),
    _autoresponse: t(subito ? CONFERMA_ORDINE : CONFERMA, { r: rif }),
    _next: indirizzo({ inviato: rif, ...(subito && { totale: Math.round(totale * 100) }), lingua: window.LINGUA }, "preventivo"),
    [t("Riferimento")]: rif, [t("Nome")]: f.get("nome"), email: f.get("email"), [t("Telefono")]: f.get("telefono") || "-",
    ...riassunto(s, totale), [t("Descrizione")]: f.get("descrizione"),
    [t("Link file 3D")]: f.get("link_file") || "-",
    [t("Dettagli")]: righe.map(([testo, v, valori]) => `${t(testo, valori)}: ${segno(v, chf)}`).join("\n") || "-",
    ...(subito
      ? { [t("Se non hai ancora pagato, usa questo link")]: linkPagamento(Math.round(totale * 100), rif) }
      : { [t("Riservato a Layer Zero: apri la risposta pronta")]: linkRisposta({ rif, chf: totale ?? "", nome: f.get("nome"), email: f.get("email"), lingua: window.LINGUA }) }),
  };
  // FormSubmit accetta gli allegati solo da un modulo classico; poi riporta il cliente su questa pagina.
  const invio = crea("form", { method: "POST", action: `https://formsubmit.co/${EMAIL}`, enctype: "multipart/form-data", hidden: true });
  for (const [name, value] of Object.entries(dati)) invio.append(crea("input", { type: "hidden", name, value }));
  foto.forEach((x, i) => {
    const d = new DataTransfer();
    d.items.add(x.file);
    const c = crea("input", { type: "file", name: `Foto_${i + 1}` });
    c.files = d.files;
    invio.append(c);
  });
  document.body.append(invio);
  $("invia").disabled = true;
  $("invia").textContent = t("Invio in corso…");
  invio.submit();
});
// Se il cliente torna indietro col browser, il pulsante deve funzionare di nuovo.
window.addEventListener("pageshow", () => { $("invia").disabled = false; aggiorna(); });

// ---------- Calcolatore costi ----------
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

// ---------- Avvio ----------
window.addEventListener("cambiopaese", () => { scriviPrezzi(); aggiorna(); });
impostaLavoro(Object.hasOwn(LAVORI, parametri.get("lavoro")) ? parametri.get("lavoro") : "portachiavi");
scriviPrezzi();
scriviCosti();
aggiornaCambi();
if (parametri.get("inviato")) {
  const rif = pulito(parametri.get("inviato")).slice(0, 40), centesimi = Math.floor(+parametri.get("totale")) || 0;
  $("esito").hidden = false;
  if (centesimi >= 100) {
    // Ordine da pagare: porta il cliente su Stripe. Se torna indietro, resta il pulsante.
    const pulsante = $("paga-ora").firstElementChild;
    $("esito").textContent = t("Ordine {n} ricevuto. Ultimo passo: il pagamento, sulla pagina sicura di Stripe.", { n: rif });
    pulsante.href = linkPagamento(centesimi, rif);
    pulsante.textContent = t("Paga {p}", { p: chf(centesimi / 100) });
    $("paga-ora").hidden = false;
    const chiave = `lz-pagamento-${rif}`;
    let giaPortato = false;
    try { giaPortato = !!sessionStorage.getItem(chiave); sessionStorage.setItem(chiave, "1"); } catch { giaPortato = true; }
    if (!giaPortato) setTimeout(() => location.assign(pulsante.href), 1800);
  } else {
    $("esito").textContent = t("Richiesta inviata. Il tuo numero è {n}: ricevi una conferma automatica e poi ti rispondo con il prezzo definitivo. Se non la trovi, guarda nella posta indesiderata.", { n: rif });
    history.replaceState(null, "", location.pathname + "#preventivo");
  }
}
if (location.hash.length > 1) requestAnimationFrame(() => $(location.hash.slice(1))?.scrollIntoView());
