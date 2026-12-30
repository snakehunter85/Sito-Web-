// Funzioni usate sia dalla pagina principale sia dal carrello.
import { EMAIL, EMAIL_MODULO, STRIPE } from "./dati.js";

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
// FormSubmit accetta gli allegati solo da un modulo classico; poi riporta il cliente all'indirizzo "_next".
export function spedisci(dati, file) {
  const invio = crea("form", { method: "POST", action: `https://formsubmit.co/${EMAIL_MODULO}`, enctype: "multipart/form-data", hidden: true });
  if (EMAIL !== EMAIL_MODULO) dati = { ...dati, _cc: EMAIL };
  for (const [name, value] of Object.entries(dati)) invio.append(crea("input", { type: "hidden", name, value }));
  file.forEach((f, i) => {
    const d = new DataTransfer();
    d.items.add(f);
    const c = crea("input", { type: "file", name: `Foto_${i + 1}` });
    c.files = d.files;
    invio.append(c);
  });
  document.body.append(invio);
  invio.submit();
}
