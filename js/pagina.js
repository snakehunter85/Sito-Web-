import { EMAIL, PAGAMENTI, LAVORI, MATERIALI, EXTRA, FILAMENTI } from "./dati.js";
import { calcola } from "./calcolo.js";
import { chf, prezzo, valuta, spedizione, nomePaese, inEuro, euro, cambioEuro, elencoPaesi, paeseAttuale, scegliPaese, aggiornaCambi } from "./paese.js";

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
  if (!l.unita) costo.append("da ");
  const cifra = crea("b");
  cifra.dataset.chf = l.da;
  costo.append(cifra);
  if (l.unita) costo.append(` ${l.unita}`);
  const link = crea("a", { href: `?lavoro=${chiave}#preventivo` }, crea("strong", { textContent: l.nome }), crea("span", { textContent: l.testo }), costo);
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
$("paese").addEventListener("change", (e) => scegliPaese(e.target.value));

const vai = (id) => $(id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

function testoCambio() {
  const { valore, data } = cambioEuro();
  return `Cambio ${data ? `del ${data}` : "indicativo"}: 1 CHF = ${valore} EUR.`;
}
function scriviPrezzi() {
  document.querySelectorAll("[data-chf]").forEach((e) => { e.textContent = prezzo(+e.dataset.chf); });
  const s = spedizione();
  $("nota-spedizione").textContent = `Spedizione, ${nomePaese()}: ${prezzo(s.chf)}${s.dazi ? ", eventuali dazi e IVA d'importazione esclusi" : ""}.`;
  $("nota-cambio").hidden = valuta() === "CHF";
  $("nota-cambio").textContent = valuta() === "EUR"
    ? `Puoi pagare in euro o in franchi svizzeri. ${testoCambio()}`
    : "I prezzi in questa valuta sono indicativi. Puoi pagare in franchi svizzeri o in euro.";
}

// ---------- Portachiavi ----------
function bobine(contenitore, nome, scelto) {
  for (const [colore, codice] of Object.entries(FILAMENTI)) {
    const r = crea("input", { type: "radio", name: nome, value: colore, checked: colore === scelto });
    const l = crea("label", { title: colore }, r, crea("span", { className: "solo-lettore", textContent: colore }));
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
  .then((m) => m.creaAnteprima($("scena"), leggiModello, (t) => { $("k-misure").textContent = t; }))
  .then((a) => { anteprima = a; })
  .catch(() => {
    $("scena").classList.add("assente");
    $("scena").textContent = "L'anteprima 3D non è disponibile su questo browser. Puoi ordinare lo stesso.";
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
  const nuovo = `Portachiavi con la scritta "${o.testo}", base ${colore("k-base").toLowerCase()}, lettere ${colore("k-lettere").toLowerCase()}, alte ${o.altezza} mm${o.foro ? ", con foro" : ", senza foro"}.`;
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
    crea("label", {}, crea("input", { type: "radio", name: nome, value: v, checked: v === attiva }), crea("span", { textContent: testo }))));
}
scelte($("q-lavoro"), "lavoro", Object.entries(LAVORI).map(([k, l]) => [k, l.nome]));
const lavoroScelto = () => modulo.querySelector('[name="lavoro"]:checked').value;
scelte($("q-materiale"), "materiale", Object.entries(MATERIALI).map(([k, [n]]) => [k, n]));
for (const [k, e] of Object.entries(EXTRA)) {
  const costo = crea("small");
  const l = crea("label", { className: "spunta" }, crea("input", { type: "checkbox", name: "extra", value: k }), `${e.nome} `, costo);
  if (e.alPezzo) costo.dataset.piu = e.alPezzo; else costo.textContent = `+${e.percentuale * 100}%`;
  $("q-extra").append(l);
}

function adattaCampi() {
  const chiave = lavoroScelto(), l = LAVORI[chiave];
  modulo.elements.descrizione.placeholder = l.scrivi;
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
const segno = (v, f) => (v < 0 ? `−${f(-v)}` : f(v));
function aggiorna() {
  const { righe, totale } = calcola(leggiScelta(), spedizione());
  const su = totale == null;
  $("totale").textContent = su ? "Su richiesta" : prezzo(totale);
  $("totale-chf").textContent = !su ? { CHF: `oppure ${euro(inEuro(totale))}`, EUR: `oppure ${chf(totale)}` }[valuta()] || `Pagherai ${chf(totale)} o ${euro(inEuro(totale))}` : "Descrivimi l'idea e ti rispondo con un prezzo.";
  $("righe").replaceChildren(...righe.map(([t, v]) => crea("div", {}, crea("dt", { textContent: t }), crea("dd", { textContent: segno(v, prezzo) }))));
  document.querySelectorAll("[data-piu]").forEach((e) => { e.textContent = `+${prezzo(+e.dataset.piu)} al pezzo`; });
}
modulo.addEventListener("input", (e) => { if (e.target.name === "lavoro") adattaCampi(); aggiorna(); });

// ---------- Dati della richiesta ----------
function riassunto(s, totale) {
  const l = LAVORI[s.lavoro], fisico = !l.orario && !l.suRichiesta;
  return {
    Lavoro: l.nome,
    ...(l.taglie && { Dimensione: (l.taglie[s.taglia] || [])[0] }),
    ...(fisico && { Quantità: s.quantita, Materiale: s.materiale }),
    ...(fisico && !l.monocolore && { Colori: modulo.querySelector('[name="colori"]:checked + span').textContent }),
    ...(l.alGrammo && { "Peso stimato": `${s.grammi} g` }),
    ...(l.orario && { "Ore di modellazione": s.ore }),
    ...(s.extra.length && { Aggiunte: s.extra.map((x) => EXTRA[x].nome).join(", ") }),
    "Stima totale": totale == null ? "Su richiesta" : `${chf(totale)}, pari a ${euro(inEuro(totale))} (${testoCambio().replace(/\.$/, "")})`,
    "Paese di spedizione": nomePaese(),
  };
}
// Alternativa al modulo: apre il programma di posta del cliente con la richiesta già scritta.
$("mio-indirizzo").textContent = EMAIL;
$("scrivi-email").addEventListener("click", (e) => {
  const s = leggiScelta(), f = new FormData(modulo);
  const righe = Object.entries(riassunto(s, calcola(s, spedizione()).totale)).map(([k, v]) => `${k}: ${v}`);
  const testo = ["Ciao, vorrei un preventivo.", "", ...righe, "", "Descrizione:", f.get("descrizione") || "", "",
    ...(f.get("link_file") ? [`File 3D: ${f.get("link_file")}`] : []), "(Allega qui le foto o uno schizzo)", "",
    f.get("nome") || "", f.get("telefono") || ""].join("\r\n").trimEnd();
  e.currentTarget.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Preventivo: ${LAVORI[s.lavoro].nome}`)}&body=${encodeURIComponent(testo)}`;
});

// ---------- Foto ----------
const MAX_FOTO = 3, foto = [];
function togliFoto(quale) {
  for (let i = foto.length - 1; i >= 0; i--) if (quale(foto[i])) { URL.revokeObjectURL(foto[i].url); foto.splice(i, 1); }
}
function mostraFoto() {
  $("q-anteprime").replaceChildren(...foto.map((f, i) => {
    const via = crea("button", { type: "button", textContent: "Togli" });
    via.setAttribute("aria-label", `Togli la foto ${i + 1}`);
    via.addEventListener("click", () => { togliFoto((x) => x === f); mostraFoto(); });
    return crea("figure", {}, crea("img", { src: f.url, alt: `Foto ${i + 1}` }), via);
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
  if (grande) mostraErrore("Una foto supera i 5 MB. Scegline una più leggera o salvala in JPG.");
}
$("q-foto").addEventListener("change", async (e) => { const l = [...e.target.files]; e.target.value = ""; await aggiungiFoto(l); });
$("r-foto").addEventListener("dragover", (e) => e.preventDefault());
$("r-foto").addEventListener("drop", (e) => { e.preventDefault(); aggiungiFoto(e.dataTransfer.files); });

// ---------- Invio ----------
function mostraErrore(t) { $("errore").textContent = t; $("errore").hidden = !t; }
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
modulo.addEventListener("submit", (e) => {
  e.preventDefault();
  mostraErrore("");
  const errato = [...modulo.elements].find((c) => c.willValidate && !c.closest("[hidden]") && !c.checkValidity());
  if (errato) { errato.reportValidity(); return; }
  if (!foto.length) {
    mostraErrore("Manca una foto o un disegno. Aggiungine almeno uno e invia di nuovo.");
    $("r-foto").scrollIntoView({ block: "center" });
    return;
  }
  const f = new FormData(modulo);
  if (f.get("_honey")) return;

  const s = leggiScelta(), l = LAVORI[s.lavoro], rif = riferimento();
  const { righe, totale } = calcola(s, spedizione());
  const dati = {
    _subject: `Preventivo ${rif}: ${l.nome}, ${f.get("nome")}`,
    _template: "table", _captcha: "false", _replyto: f.get("email"),
    _next: indirizzo({ inviato: rif }, "preventivo"),
    Riferimento: rif, Nome: f.get("nome"), email: f.get("email"), Telefono: f.get("telefono") || "-",
    ...riassunto(s, totale), Descrizione: f.get("descrizione"),
    "Link file 3D": f.get("link_file") || "-",
    Dettagli: righe.map(([t, v]) => `${t}: ${segno(v, chf)}`).join("\n") || "-",
    "Link di pagamento da mandare al cliente (se il prezzo cambia correggi l'importo in CHF dopo paga=, gli euro si calcolano da soli)": indirizzo({ paga: totale ?? "", rif, ...(valuta() === "EUR" && { valuta: "EUR" }) }, "pagamento"),
  };
  // FormSubmit accetta gli allegati solo da un modulo classico; poi riporta il cliente su questa pagina.
  const invio = crea("form", { method: "POST", action: `https://formsubmit.co/${EMAIL}`, enctype: "multipart/form-data", hidden: true });
  for (const [name, value] of Object.entries(dati)) invio.append(crea("input", { type: "hidden", name, value }));
  foto.forEach((x, i) => {
    const t = new DataTransfer();
    t.items.add(x.file);
    const c = crea("input", { type: "file", name: `Foto_${i + 1}` });
    c.files = t.files;
    invio.append(c);
  });
  document.body.append(invio);
  $("invia").disabled = true;
  $("invia").textContent = "Invio in corso…";
  invio.submit();
});
// Se il cliente torna indietro col browser, il pulsante deve funzionare di nuovo.
window.addEventListener("pageshow", () => { $("invia").disabled = false; $("invia").textContent = "Invia la richiesta"; });

// ---------- Pagamento ----------
const paga = $("paga");
const pulito = (v) => v.trim().replace(/^@/, "").replace(/[^\w.-]/g, "");
scelte($("paga-valuta"), "valuta", [["CHF", "Franchi svizzeri"], ["EUR", "Euro"]]);
if (parametri.get("valuta") === "EUR" || (!parametri.get("valuta") && valuta() === "EUR")) paga.elements.valuta.value = "EUR";
function scriviPagamento() {
  const importo = Math.max(0, parseFloat(paga.elements.importo.value) || 0);
  const rif = pulito(paga.elements.rif.value);
  const inEur = paga.elements.valuta.value === "EUR";
  const cifra = inEur ? inEuro(importo) : importo;
  const testo = inEur ? euro(cifra) : chf(cifra);
  const metodi = [
    PAGAMENTI.revolut && ["carta, Apple Pay o Revolut", `https://revolut.me/${pulito(PAGAMENTI.revolut)}`],
    PAGAMENTI.paypal && ["PayPal", `https://paypal.me/${pulito(PAGAMENTI.paypal)}${importo ? `/${cifra.toFixed(2)}${inEur ? "EUR" : "CHF"}` : ""}`],
  ].filter(Boolean);
  $("da-pagare").hidden = !importo;
  $("da-pagare").textContent = `Da pagare: ${testo}`;
  $("paga-cambio").textContent = !inEur ? "" : cambioEuro().data ? testoCambio()
    : `${testoCambio()} Il cambio di oggi non è disponibile: chiedimi conferma dell'importo prima di pagare.`;
  $("paga-nota").textContent = `Nella pagina che si apre inserisci ${importo ? testo : "l'importo confermato"}, controlla che la valuta sia ${inEur ? "EUR" : "CHF"} e scrivi ${rif || "il numero del preventivo"} nella nota.`;
  $("paga-metodi").replaceChildren(...metodi.map(([nome, href]) =>
    crea("a", { className: "btn btn-scuro", href, target: "_blank", rel: "noopener", textContent: `Paga con ${nome}` })));
}
paga.addEventListener("input", scriviPagamento);

// ---------- Calcolatore costi ----------
const costi = $("costi");
function scriviCosti() {
  const n = (k) => Math.max(0, +costi.elements[k].value || 0);
  const grammi = n("peso") * (1 + n("scarti") / 100);
  const cent = (v) => Math.round(v * 100) / 100;
  const filo = cent((grammi / 1000) * n("filamento")), corrente = cent((n("consumo") / 1000) * n("durata") * n("energia"));
  $("costi-esito").textContent = `${chf(filo + corrente)} in tutto: ${chf(filo)} di filamento (${Math.round(grammi)} g) e ${chf(corrente)} di corrente.`;
}
costi.addEventListener("input", scriviCosti);

// ---------- Avvio ----------
window.addEventListener("cambiopaese", () => { scriviPrezzi(); aggiorna(); scriviPagamento(); });
if (parametri.get("paga")) paga.elements.importo.value = parseFloat(parametri.get("paga")) || "";
if (parametri.get("rif")) paga.elements.rif.value = pulito(parametri.get("rif")).slice(0, 40);
impostaLavoro(Object.hasOwn(LAVORI, parametri.get("lavoro")) ? parametri.get("lavoro") : "portachiavi");
scriviPrezzi();
scriviPagamento();
scriviCosti();
aggiornaCambi();
if (parametri.get("inviato")) {
  $("esito").textContent = `Richiesta inviata. Il tuo numero è ${pulito(parametri.get("inviato")).slice(0, 40)}: ti rispondo via email con il prezzo definitivo.`;
  $("esito").hidden = false;
  history.replaceState(null, "", location.pathname + "#preventivo");
}
if (location.hash.length > 1) requestAnimationFrame(() => $(location.hash.slice(1))?.scrollIntoView());
