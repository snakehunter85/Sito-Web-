// Calcolo del preventivo, separato dalla pagina così si può provare da solo.
import { LAVORI, MATERIALI, MULTICOLORE, SCONTI_QUANTITA, EXTRA, METALLIZZATI, SUPPLEMENTO_METALLIZZATO } from "./dati.js";

const cent = (v) => Math.round(v * 100) / 100;
const perc = (v) => `${Math.round(v * 100)}%`;

// Supplemento al pezzo se il disegno usa almeno un filo metallizzato.
export const supplementoFilo = (d) => (d && (METALLIZZATI.includes(d.base) || METALLIZZATI.includes(d.lettere)) ? SUPPLEMENTO_METALLIZZATO : 0);

/**
 * scelta: { lavoro, taglia, quantita, grammi, ore, materiale, multicolore, extra: [] }
 * "quantitaPerSconto" serve al carrello, dove lo sconto conta tutti i pezzi dello stesso tipo.
 * Restituisce { righe: [[testo, importo, valori]], totale } in CHF; totale è null se su richiesta.
 */
export function calcola(scelta, spedizione, quantitaPerSconto) {
  const lavoro = LAVORI[scelta.lavoro];
  if (lavoro.suRichiesta || (lavoro.taglie?.XL && scelta.taglia === "XL")) return { righe: [], totale: null };

  const righe = [];
  const quantita = lavoro.orario ? 1 : Math.min(500, Math.max(1, Math.floor(scelta.quantita) || 1));
  const [, supplemento] = MATERIALI[scelta.materiale] || MATERIALI.PLA;
  const multi = scelta.multicolore && !lavoro.monocolore;
  let somma;

  if (lavoro.orario) {
    const ore = Math.max(1, scelta.ore || 1);
    somma = ore * lavoro.orario;
    righe.push(["Modellazione, {n} h", somma, { n: ore }]);
  } else {
    let pezzo;
    if (lavoro.alGrammo) {
      const grammi = Math.max(1, scelta.grammi || 1);
      pezzo = Math.max(lavoro.minimo, grammi * lavoro.alGrammo) * (1 + supplemento);
      if (multi) pezzo += lavoro.multicolore;
    } else {
      if (lavoro.taglie) pezzo = (lavoro.taglie[scelta.taglia] || Object.values(lavoro.taglie)[0])[1];
      else {
        pezzo = lavoro.prezzo;
        for (const [min, p] of lavoro.scaglioni) if ((quantitaPerSconto || quantita) >= min) pezzo = p;
      }
      pezzo *= 1 + supplemento;
      if (multi) pezzo = lavoro.coloriInclusi ? pezzo + 1 : pezzo * (1 + MULTICOLORE);
      pezzo = cent(pezzo + supplementoFilo(scelta.disegno));
    }
    somma = pezzo * quantita;
    righe.push([quantita > 1 ? "{n} pezzi" : "1 pezzo", somma, { n: quantita }]);

    if (lavoro.taglie && !lavoro.alGrammo) {
      let sconto = 0;
      for (const [min, s] of SCONTI_QUANTITA) if ((quantitaPerSconto || quantita) >= min) sconto = s;
      if (sconto) {
        righe.push(["Sconto quantità {n}", -somma * sconto, { n: perc(sconto) }]);
        somma -= somma * sconto;
      }
    }
  }

  for (const chiave of scelta.extra || []) {
    const e = EXTRA[chiave];
    if (!e || !e.alPezzo || lavoro.orario || (e.solo && !e.solo.includes(scelta.lavoro))) continue;
    righe.push([e.nome, e.alPezzo * quantita]);
    somma += e.alPezzo * quantita;
  }
  if ((scelta.extra || []).includes("urgente")) {
    const v = somma * EXTRA.urgente.percentuale;
    righe.push(["Urgenza {n}", v, { n: perc(EXTRA.urgente.percentuale) }]);
    somma += v;
  }

  righe.push(["Spedizione", spedizione.chf]);
  return { righe, totale: cent(somma + spedizione.chf) };
}
