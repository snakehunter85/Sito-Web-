// Funzioni usate sia dalla pagina principale sia dal carrello.
import { EMAIL, MODULO, STRIPE } from "./dati.js";
import { t } from "./testi.js";

export const $ = (id) => document.getElementById(id);

export function crea(tag, proprieta = {}, ...figli) {
  const e = Object.assign(document.createElement(tag), proprieta);
  e.append(...figli);
  return e;
}
export const segno = (v, f) => (v < 0 ? `−${f(-v)}` : f(v));
export const pulito = (v) => v.trim().replace(/[^\w.-]/g, "");

export function riferimento() {
  const d = new Date(), z = (n) => String(n).padStart(2, "0");
  return `LZ-${String(d.getFullYear()).slice(2)}${z(d.getMonth() + 1)}${z(d.getDate())}-${1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000)}`;
}
export function indirizzo(voci, ancora) {
  const u = new URL(location.href);
  u.search = new URLSearchParams(voci);
  u.hash = ancora;
  return u.href;
}
// Importo in centesimi. È il link Stripe di base con cifra, numero e lingua del cliente.
export function linkPagamento(centesimi, rif) {
  const u = new URL(STRIPE.CHF);
  u.search = new URLSearchParams({ prefilled_amount: centesimi, client_reference_id: rif, locale: window.LINGUA });
  return u.href;
}
// Il primo campo non valido tra quelli visibili, già segnalato al cliente.
export function campoErrato(modulo) {
  const c = [...modulo.elements].find((x) => x.willValidate && !x.closest("[hidden]") && !x.checkValidity());
  if (c) c.reportValidity();
  return !!c;
}
// Riduce un'immagine; i formati che il browser non legge (HEIC) partono originali, se sotto 5 MB.
export async function riduci(file, lato = 1600) {
  try {
    const b = await createImageBitmap(file);
    const k = Math.min(1, lato / Math.max(b.width, b.height));
    const c = crea("canvas", { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
    if (blob) return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { /* formato non leggibile */ }
  return file.size <= 5 * 1024 * 1024 ? file : null;
}
// Trasmette ordine o richiesta, poi porta il cliente a "avanti". Se il servizio manca o non risponde, usa la posta del cliente.
export async function spedisci({ oggetto, dati, file = [], allegare = false, avanti, ordine = false }) {
  // Niente righe vuote e niente link nostri: il filtro antispam di Basin li scambia per spam.
  dati = Object.fromEntries(Object.entries(dati).filter(([, v]) => v && v !== "-"));
  if (MODULO) {
    try {
      const f = new FormData();
      for (const [k, v] of Object.entries({ Oggetto: oggetto, ...dati })) f.append(k, v);
      file.forEach((x) => f.append("attachments[]", x));
      const r = await fetch(MODULO, { method: "POST", headers: { Accept: "application/json" }, body: f, signal: AbortSignal.timeout(60000) });
      if (r.ok) { location.assign(avanti); return; }
    } catch { /* servizio non raggiungibile */ }
  }
  const testo = Object.entries(dati).map(([k, v]) => `${k}: ${v}`).join("\n");
  const d = crea("dialog", { className: "posta" });
  const copia = crea("button", { type: "button", className: "btn btn-linea", textContent: t("Copia il testo") });
  const testoCopia = `${oggetto}\n\n${testo}`;
  copia.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(testoCopia); copia.textContent = t("Copiato"); } catch { area.focus(); area.select(); }
  });
  const area = crea("textarea", { readOnly: true, rows: 7, value: testoCopia });
  area.setAttribute("aria-label", t("Testo dell'email"));
  const fatto = crea("button", { type: "button", className: "btn btn-scuro", textContent: t(ordine ? "Ho inviato l'email, vai al pagamento" : "Ho inviato l'email") });
  fatto.addEventListener("click", () => location.assign(avanti));
  const chiudi = crea("button", { type: "button", className: "btn btn-linea", textContent: t("Torna indietro") });
  chiudi.addEventListener("click", () => d.close());
  const titolo = crea("h2", { id: "posta-titolo", textContent: t("Invia l'email già scritta") });
  d.setAttribute("aria-labelledby", titolo.id);
  d.append(titolo,
    crea("p", { textContent: t("Apri l'email e premi Invia nella tua posta. Non cambiare il numero.") }),
    allegare ? crea("p", {}, crea("strong", { textContent: t("Allega le foto o i disegni: non partono da soli.") })) : "",
    crea("div", { className: "azioni" }, crea("a", { className: "btn btn-verde", textContent: t("Apri l'email pronta"),
      href: `mailto:${EMAIL}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo.replace(/\n/g, "\r\n"))}` })),
    crea("p", { className: "aiuto" }, `${t("Non si apre? Copia il testo e mandalo a")} `, crea("strong", { className: "notranslate", translate: false, textContent: EMAIL })),
    area, crea("div", { className: "azioni" }, copia),
    crea("p", { className: "posta-dopo", textContent: t(ordine ? "Dopo l'invio torna qui e paga: inizio a stampare quando ho l'email e il pagamento." : "Dopo l'invio torna qui e conferma.") }),
    crea("div", { className: "azioni" }, fatto, chiudi));
  d.addEventListener("close", () => { d.remove(); window.dispatchEvent(new Event("pageshow")); });
  document.body.append(d);
  d.showModal();
}
