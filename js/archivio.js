// Archivio dei progetti: resta solo nel browser di questo computer, non viene inviato a nessuno.
const apri = () => new Promise((ok, no) => {
  const r = indexedDB.open("layer-zero", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("progetti", { keyPath: "id" });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function esegui(modo, azione) {
  const db = await apri();
  return new Promise((ok, no) => {
    const tx = db.transaction("progetti", modo), r = azione(tx.objectStore("progetti"));
    tx.oncomplete = () => { db.close(); ok(r.result); };
    tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
  });
}
export const STATI = ["Preventivo mandato", "Da stampare", "In stampa", "Pronto", "Consegnato", "Annullato"];
export const elenco = () => esegui("readonly", (s) => s.getAll());
export const salva = (p) => esegui("readwrite", (s) => s.put(p));
export const elimina = (id) => esegui("readwrite", (s) => s.delete(id));

// Porta qualsiasi dato in ingresso (modulo, link, copia di sicurezza) nella stessa forma.
export function progetto(d = {}) {
  const testo = (v, n = 200) => String(v ?? "").slice(0, n), cifra = (v) => Math.max(0, Math.round((parseFloat(v) || 0) * 100) / 100);
  return {
    id: testo(d.id, 60) || crypto.randomUUID(),
    titolo: testo(d.titolo) || "Senza nome", cliente: testo(d.cliente), contatto: testo(d.contatto), rif: testo(d.rif, 40),
    stato: STATI.includes(d.stato) ? d.stato : STATI[0], entro: /^\d{4}-\d\d-\d\d$/.test(d.entro) ? d.entro : "",
    lingua: d.lingua === "it" ? "it" : "fr", prezzo: cifra(d.prezzo), acconto: cifra(d.acconto), incassato: cifra(d.incassato),
    note: testo(d.note, 5000), foto: (Array.isArray(d.foto) ? d.foto : []).filter((f) => /^data:image\/(jpeg|png|webp);base64,/.test(f)).slice(0, 6),
    creato: Number(d.creato) || Date.now(),
  };
}
