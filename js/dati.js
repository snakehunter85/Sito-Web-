// ============================================================
// TUTTO QUELLO CHE PUOI PERSONALIZZARE È IN QUESTO FILE
// Prezzi in franchi svizzeri (CHF).
// ============================================================

export const EMAIL = "mattia_a@hotmail.com"; // dove arrivano le richieste di preventivo

// Lascia vuoto "" il metodo che non usi: non verrà mostrato.
export const PAGAMENTI = {
  revolut: "andreamattiaa", // da revolut.me/andreamattiaa
  paypal: "",               // da paypal.me/tuonome
};

// "da": prezzo di partenza mostrato nel listino.
// "taglie": [descrizione, prezzo al pezzo].
export const LAVORI = {
  portachiavi: {
    nome: "Portachiavi personalizzato",
    testo: "Nome o scritta in rilievo, due colori inclusi. Da 10 pezzi il prezzo scende.",
    da: 4, unita: "al pezzo",
    prezzo: 4, scaglioni: [[10, 3], [50, 2.5]], coloriInclusi: 2,
  },
  targhetta: {
    nome: "Targhetta o insegna",
    testo: "Targhe per porte, nomi da scrivania, insegne con il tuo logo.",
    da: 10,
    taglie: { S: ["Fino a 10 cm", 10], M: ["Fino a 20 cm", 20], L: ["Fino a 25 cm", 40] },
  },
  regalo: {
    nome: "Regalo o oggetto decorativo",
    testo: "Vasi, lampade, statuine e gadget, scelti insieme o su tua idea.",
    da: 8,
    taglie: { S: ["Fino a 8 cm", 8], M: ["Fino a 15 cm", 15], L: ["Fino a 25 cm", 30] },
  },
  litofania: {
    nome: "Litofania da foto",
    testo: "Una tua foto stampata in rilievo, che appare quando la metti in controluce.",
    da: 15,
    taglie: { S: ["10 × 10 cm", 15], M: ["15 × 20 cm", 22] }, monocolore: true,
  },
  ricambio: {
    nome: "Ricambio o pezzo tecnico",
    testo: "Manopole, clip, staffe e supporti rotti o introvabili.",
    da: 5,
    taglie: { S: ["Semplice", 5], M: ["Medio", 10], L: ["Complesso", 25] },
  },
  organizzazione: {
    nome: "Contenitori e divisori",
    testo: "Divisori per cassetti, portaoggetti e porta-attrezzi sulle tue misure.",
    da: 6,
    taglie: { S: ["Un contenitore", 6], M: ["Set piccolo", 15], L: ["Set completo", 30] },
  },
  file: {
    nome: "Stampa di un tuo file",
    testo: "Mi mandi un file STL o 3MF e scegli materiale e colore. Minimo 5 CHF.",
    da: 0.12, unita: "al grammo",
    alGrammo: 0.12, minimo: 5, multicolore: 3,
  },
  modellazione: {
    nome: "Modellazione 3D",
    testo: "Disegno il pezzo partendo da un'idea, uno schizzo o le misure. File STL incluso.",
    da: 15, unita: "all'ora",
    orario: 15,
  },
  altro: { nome: "Altro (prezzo su richiesta)", suRichiesta: true },
};

export const MATERIALI = {
  PLA: ["PLA", 0],
  PETG: ["PETG, più resistente", 0.1],
  TPU: ["TPU, flessibile", 0.2],
};
export const MULTICOLORE = 0.2;                       // +20% per più colori
export const SCONTI_QUANTITA = [[5, 0.1], [10, 0.15]]; // non per i portachiavi

export const EXTRA = {
  regalo: { nome: "Confezione regalo", alPezzo: 2 },
  led: { nome: "Base luminosa LED", alPezzo: 15, solo: ["litofania"] },
  urgente: { nome: "Urgente, entro 24 ore", percentuale: 0.3 },
};

// Spedizione dalla Svizzera. "dazi": eventuali dazi e IVA a carico del cliente.
export const SPEDIZIONE = {
  ch: { chf: 9 },
  eu: { chf: 22, dazi: true },
  europa: { chf: 25, dazi: true },
  mondo: { chf: 35, dazi: true },
};

// Colori di filamento mostrati nell'anteprima: tieni solo quelli che hai davvero.
export const FILAMENTI = {
  Blu: "#2f4be0", Bianco: "#ffffff", Nero: "#1d1d24", Rosso: "#e0282e",
  Verde: "#00a651", Rosa: "#ff7fb0", Arancione: "#ff7a1a", Viola: "#7a45e0",
};
