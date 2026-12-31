import { STRIPE } from "./dati.js";
import { $, crea, riferimento, riduci } from "./comune.js";
import { STATI, elenco, salva, elimina, progetto } from "./archivio.js";

const modulo = $("modulo"), scheda = $("scheda"), campi = modulo.elements;
const soldi = (n) => `${n.toLocaleString("de-CH", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} CHF`;
const resto = (p) => Math.max(0, Math.round((p.prezzo - p.incassato) * 100) / 100);
const aperto = (p) => !["Consegnato", "Annullato"].includes(p.stato) || (p.stato === "Consegnato" && resto(p) > 0);
let tutti = [], attuale = null, foto = [];

campi.stato.append(...STATI.map((s) => new Option(s)));
function avvisa(testo) { $("avviso").textContent = testo; $("avviso").hidden = !testo; }

// ---------- Elenco ----------
async function mostra() {
  tutti = (await elenco()).sort((a, b) => (a.entro || "9").localeCompare(b.entro || "9") || b.creato - a.creato);
  const presi = tutti.filter((p) => !["Preventivo mandato", "Annullato"].includes(p.stato));
  $("s-corso").textContent = presi.filter((p) => p.stato !== "Consegnato").length;
  $("s-attesa").textContent = tutti.filter((p) => p.stato === "Preventivo mandato").length;
  $("s-dare").textContent = soldi(presi.reduce((s, p) => s + resto(p), 0));
  const f = document.querySelector("[name=filtro]:checked").value;
  const visti = tutti.filter((p) => (f === "tutti" ? true : f === "aperti" ? aperto(p) : p.stato === f));
  $("elenco").replaceChildren(...visti.map(riga));
  $("vuoto").hidden = visti.length > 0;
  $("vuoto").textContent = tutti.length ? "Nessun progetto in questo elenco." : "Non c'è ancora nessun progetto. Premi \"Nuovo progetto\" per aggiungere il primo.";
}
function riga(p) {
  const apri = crea("button", { type: "button", className: "progetto-apri" },
    p.foto[0] ? crea("img", { src: p.foto[0], alt: "" }) : crea("span", { className: "senza-foto" }),
    crea("span", {}, crea("strong", { textContent: p.titolo }), crea("small", { textContent: [p.cliente, p.rif, p.entro && `entro il ${p.entro.split("-").reverse().join(".")}`].filter(Boolean).join(", ") })));
  apri.addEventListener("click", () => compila(p));
  const stato = crea("select", {}, ...STATI.map((s) => new Option(s, s, false, s === p.stato)));
  stato.setAttribute("aria-label", `Stato di ${p.titolo}`);
  stato.addEventListener("change", async () => { await salva({ ...p, stato: stato.value }); mostra(); });
  const manca = resto(p);
  return crea("li", {}, apri, stato, crea("span", { className: "progetto-soldi" }, crea("b", { textContent: soldi(p.prezzo) }),
    crea("small", { textContent: !p.prezzo ? "prezzo da scrivere" : !manca ? "pagato" : p.incassato ? `mancano ${soldi(manca)}` : "non ancora pagato" })));
}

// ---------- Scheda ----------
function compila(p, nuovo = false) {
  attuale = p;
  foto = [...p.foto];
  for (const k of ["titolo", "cliente", "contatto", "rif", "stato", "entro", "note", "lingua"]) campi[k].value = p[k];
  for (const k of ["prezzo", "acconto", "incassato"]) campi[k].value = p[k] || "";
  if (nuovo && p.titolo === "Senza nome") campi.titolo.value = "";
  $("scheda-titolo").textContent = nuovo ? "Nuovo progetto" : "Progetto";
  $("elimina").hidden = nuovo;
  $("elimina").textContent = "Elimina";
  $("scheda-esito").textContent = "";
  mostraFoto();
  scriviLink();
  if (!scheda.open) scheda.showModal();
  scheda.scrollTop = 0;
}
const letto = () => progetto({ ...attuale, ...Object.fromEntries(new FormData(modulo)), foto });
function mostraFoto() {
  $("foto").replaceChildren(...foto.map((f, i) => {
    const via = crea("button", { type: "button", textContent: "Togli" });
    via.addEventListener("click", () => { foto.splice(i, 1); mostraFoto(); });
    return crea("div", {}, crea("img", { src: f, alt: `Foto ${i + 1}` }), via);
  }));
}
$("foto-file").addEventListener("change", async (e) => {
  for (const f of e.target.files) {
    if (foto.length >= 6) { $("scheda-esito").textContent = "Massimo 6 foto per progetto."; break; }
    const r = await riduci(f, 1000);
    if (r?.type !== "image/jpeg") { $("scheda-esito").textContent = `Non riesco a leggere ${f.name}: prova con una foto JPG o PNG.`; continue; }
    foto.push(await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(r); }));
  }
  e.target.value = "";
  mostraFoto();
});
function scriviLink() {
  const p = letto(), a = $("link-acconto"), s = $("link-saldo"), manca = resto(p);
  a.disabled = !p.acconto || p.incassato >= p.acconto;
  a.textContent = p.acconto ? `Copia il link per l'acconto, ${soldi(p.acconto)}` : "Copia il link per l'acconto";
  s.disabled = !manca;
  s.textContent = manca ? `Copia il link per ${p.incassato ? "il saldo" : "tutto"}, ${soldi(manca)}` : "Niente da incassare";
}
async function copiaLink(tipo) {
  const p = letto(), fr = p.lingua === "fr", acconto = tipo === "acconto";
  if (!p.rif) p.rif = campi.rif.value = riferimento();
  const coda = acconto ? (fr ? "-acompte" : "-acconto") : p.incassato ? (fr ? "-solde" : "-saldo") : "";
  const u = new URL(STRIPE.CHF);
  u.search = new URLSearchParams({ prefilled_amount: Math.round((acconto ? p.acconto : resto(p)) * 100), client_reference_id: p.rif.replace(/[^\w-]/g, "") + coda, locale: p.lingua });
  try { await navigator.clipboard.writeText(u.href); $("scheda-esito").textContent = "Link copiato: incollalo nel messaggio al cliente."; }
  catch { $("scheda-esito").textContent = u.href; }
}
$("link-acconto").addEventListener("click", () => copiaLink("acconto"));
$("link-saldo").addEventListener("click", () => copiaLink("saldo"));
modulo.addEventListener("input", scriviLink);
modulo.addEventListener("submit", async (e) => {
  e.preventDefault();
  try { await salva(letto()); } catch { $("scheda-esito").textContent = "Non sono riuscito a salvare: forse lo spazio del browser è pieno. Togli qualche foto e riprova."; return; }
  navigator.storage?.persist?.();
  scheda.close();
  avvisa("");
  mostra();
});
$("chiudi").addEventListener("click", () => scheda.close());
$("elimina").addEventListener("click", async (e) => {
  if (e.target.textContent === "Elimina") { e.target.textContent = "Elimina per sempre?"; return; }
  await elimina(attuale.id);
  scheda.close();
  mostra();
});
$("nuovo").addEventListener("click", () => compila(progetto({ rif: riferimento() }), true));
$("filtri").addEventListener("change", mostra);

// ---------- Copia di sicurezza ----------
$("scarica").addEventListener("click", async () => {
  const u = URL.createObjectURL(new Blob([JSON.stringify({ layerZero: 1, progetti: await elenco() })], { type: "application/json" }));
  crea("a", { href: u, download: `progetti-layer-zero-${new Date().toISOString().slice(0, 10)}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
});
$("carica").addEventListener("click", () => $("file-copia").click());
$("file-copia").addEventListener("change", async (e) => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (d.layerZero !== 1 || !Array.isArray(d.progetti)) throw 0;
    for (const p of d.progetti) await salva(progetto(p));
    avvisa(`Ripresi ${d.progetti.length} progetti dalla copia.`);
  } catch { avvisa("Questo file non è una copia dei progetti."); }
  e.target.value = "";
  mostra();
});

// ---------- Barra del titolare ----------
try { localStorage.setItem("lz-titolare", "1"); } catch { /* memoria non disponibile */ }
$("nascondi").addEventListener("click", () => {
  try { localStorage.removeItem("lz-titolare"); } catch { /* niente da togliere */ }
  avvisa("Barra tolta. I progetti restano salvati: per rivederla riapri questa pagina.");
});

// Aperta da un link già compilato: i dati stanno dopo il # e vengono tolti subito dall'indirizzo.
async function apriDaLink() {
  const arrivo = new URLSearchParams(location.hash.slice(1));
  if (location.hash) history.replaceState(null, "", location.pathname);
  await mostra();
  if (!arrivo.get("titolo")) return;
  const gia = arrivo.get("rif") && tutti.find((p) => p.rif === arrivo.get("rif"));
  if (gia) compila(gia); else compila(progetto(Object.fromEntries(arrivo)), true);
}
window.addEventListener("hashchange", apriDaLink);
apriDaLink();
