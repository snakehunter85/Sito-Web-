// Contenuto del carrello, salvato nel browser del cliente.
import { LAVORI, FILAMENTI } from "./dati.js";
import { calcola } from "./calcolo.js";
import { t } from "./testi.js";
import { $ } from "./comune.js";

const CHIAVE = "lz-carrello";

// Scarta gli articoli con un colore che non c'è più.
export function leggi() {
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) || "[]");
    return Array.isArray(v) ? v.filter((x) => x && LAVORI[x.lavoro]?.subitoFinoA && x.quantita >= 1
      && (!x.disegno || (FILAMENTI[x.disegno.base] && FILAMENTI[x.disegno.lettere]))) : [];
  } catch { return []; }
}
// Restituisce false se il browser non permette di salvare.
export function salva(articoli) {
  try { localStorage.setItem(CHIAVE, JSON.stringify(articoli)); } catch { return false; }
  mostraNumero();
  return true;
}
export const aggiungi = (articolo) => salva([...leggi(), { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), extra: [], materiale: "PLA", multicolore: false, ...articolo }]);

export const pezzi = (articoli) => articoli.reduce((n, x) => n + x.quantita, 0);
export function mostraNumero() {
  const n = pezzi(leggi()), e = $("numero-carrello");
  if (e) { e.textContent = n; e.hidden = !n; }
}

// Lo sconto quantità conta tutti i pezzi dello stesso tipo, anche con scritte diverse. La spedizione si paga una volta.
export function conto(articoli, spedizione) {
  const perTipo = {};
  for (const a of articoli) perTipo[a.lavoro] = (perTipo[a.lavoro] || 0) + a.quantita;
  const importi = articoli.map((a) => calcola(a, { chf: 0 }, perTipo[a.lavoro]).totale);
  const prodotti = Math.round(importi.reduce((s, v) => s + v, 0) * 100) / 100;
  return {
    importi, prodotti, totale: Math.round((prodotti + spedizione.chf) * 100) / 100,
    troppi: Object.entries(perTipo).some(([k, n]) => n > LAVORI[k].subitoFinoA),
  };
}

export function descrizione(a) {
  if (!a.disegno) return a.descrizione || "";
  const d = a.disegno;
  return t(`Portachiavi con la scritta "{t}", base {b}, lettere {l}, altezza {h} mm, base {s} mm, rilievo {i} mm, ${d.foro ? "con" : "senza"} foro.`,
    { t: d.testo, b: d.base, l: d.lettere, h: d.altezza, s: d.spessore, i: d.rilievo });
}
