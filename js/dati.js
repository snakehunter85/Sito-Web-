// ============================================================
// TUTTO QUELLO CHE PUOI PERSONALIZZARE È IN QUESTO FILE
// Prezzi in franchi svizzeri (CHF).
// ============================================================

export const EMAIL = "layerzero.3d@hotmail.com"; // indirizzo mostrato ai clienti
// Servizio che trasmette il modulo alla tua email: incolla qui il link di Basin, del tipo "https://usebasin.com/f/xxxxxxxx".
// Se è vuoto, o se il servizio non risponde, il cliente invia la richiesta già scritta dalla propria posta.
export const MODULO = "";

// Link Stripe di base, del tipo "I clienti scelgono quanto pagare", uno per valuta.
// Sono indirizzi pubblici. NON mettere mai qui le chiavi di Stripe (sk_…, rk_…).
export const STRIPE = {
  CHF: "https://buy.stripe.com/4gM9AVbo45624eV4r4gfu00",
  EUR: "https://buy.stripe.com/bJe7sN3VC2XUeTzbTwgfu01",
};

// Pagamenti in euro. "margine" copre i costi di cambio: 0.02 aggiunge il 2%, 0 usa il cambio BCE puro.
export const EURO = { margine: 0 };

// "scrivi": suggerimento mostrato nella descrizione del preventivo.
// "pagina": pagina che spiega il lavoro (targhette = targhette.html, immagini in assets/lavori/).
// "da": prezzo di partenza mostrato nel listino.
// "taglie": [descrizione, prezzo al pezzo]. OLTRE = pezzi grandi: nessuna stima, solo preventivo.
const OLTRE = ["Oltre 25 cm", null];
export const LAVORI = {
  portachiavi: {
    nome: "Portachiavi personalizzato", pagina: "portachiavi",
    scrivi: "Scritta, colori e quantità. Per esempio: 20 portachiavi \"Festa 2027\", base verde, lettere bianche",
    testo: "Nome o scritta in rilievo, due colori inclusi. Da 10 pezzi il prezzo scende.",
    da: 4, unita: "al pezzo",
    subitoFinoA: 20, // va nel carrello e si paga subito fino a questo numero di pezzi; 0 = sempre con preventivo
    prezzo: 4, scaglioni: [[10, 3], [50, 2.5]], coloriInclusi: 2,
  },
  targhetta: {
    nome: "Targhetta o insegna", pagina: "targhette",
    scrivi: "Testo, misure, colori e dove andrà messa. Per esempio: targhetta per la porta \"Famiglia Rossi\", 15 cm, blu e bianca",
    testo: "Targhe per porte, nomi da scrivania, insegne con il tuo logo.",
    da: 10,
    taglie: { S: ["Fino a 10 cm", 10], M: ["Fino a 20 cm", 20], L: ["Fino a 25 cm", 40], XL: OLTRE },
  },
  regalo: {
    nome: "Regalo o oggetto decorativo", pagina: "regali",
    scrivi: "Che oggetto vuoi, per chi è, colori e misure. Per esempio: vaso alto 15 cm, rosa",
    testo: "Vasi, lampade, statuine e gadget, scelti insieme o su tua idea.",
    da: 8,
    taglie: { S: ["Fino a 8 cm", 8], M: ["Fino a 15 cm", 15], L: ["Fino a 25 cm", 30], XL: OLTRE },
  },
  litofania: {
    nome: "Litofania da foto", pagina: "litofanie",
    scrivi: "Formato e se la vuoi illuminata. Aggiungi qui sotto la foto da stampare",
    testo: "Una tua foto stampata in rilievo, che appare quando la metti in controluce.",
    da: 15,
    taglie: { S: ["10 × 10 cm", 15], M: ["15 × 20 cm", 22], XL: OLTRE }, monocolore: true,
  },
  ricambio: {
    nome: "Ricambio o pezzo tecnico", pagina: "ricambi",
    scrivi: "A cosa serve il pezzo, le misure in mm e se deve reggere calore o peso. Aggiungi una foto del pezzo rotto",
    testo: "Manopole, clip, staffe e supporti rotti o introvabili.",
    da: 5,
    taglie: { S: ["Semplice", 5], M: ["Medio", 10], L: ["Complesso", 25], XL: OLTRE },
  },
  organizzazione: {
    nome: "Contenitori e divisori", pagina: "contenitori",
    scrivi: "Misure interne del cassetto o dello spazio, in mm, e cosa ci metterai",
    testo: "Divisori per cassetti, portaoggetti e porta-attrezzi sulle tue misure.",
    da: 6,
    taglie: { S: ["Un contenitore", 6], M: ["Set piccolo", 15], L: ["Set completo", 30], XL: OLTRE },
  },
  file: {
    nome: "Stampa di un tuo file",
    scrivi: "Colore e uso del pezzo. Incolla qui sotto il link al file STL o 3MF",
    testo: "Mi mandi un file STL o 3MF e scegli il colore. Minimo 5 CHF.",
    da: 0.12, unita: "al grammo",
    alGrammo: 0.12, minimo: 5, multicolore: 3,
    taglie: { S: ["Fino a 25 cm", null], XL: OLTRE }, // qui il prezzo è al grammo
  },
  modellazione: {
    nome: "Modellazione 3D",
    scrivi: "Cosa devo disegnare, con le misure principali. Aggiungi uno schizzo o una foto",
    testo: "Disegno il pezzo partendo da un'idea, uno schizzo o le misure. File STL incluso.",
    da: 15, unita: "all'ora",
    orario: 15,
  },
  altro: { nome: "Altro", scrivi: "Raccontami cosa ti serve, con misure e colori se li conosci", suRichiesta: true },
};

export const MATERIALI = {
  PLA: ["PLA", 0],
  // Se un giorno li avrai, togli le barre all'inizio della riga:
  // PETG: ["PETG, più resistente", 0.1],
  // TPU: ["TPU, flessibile", 0.2],
};
export const MULTICOLORE = 0.2;                       // +20% per più colori
export const SCONTI_QUANTITA = [[5, 0.1], [10, 0.15]]; // non per i portachiavi

export const EXTRA = {
  regalo: { nome: "Confezione regalo", alPezzo: 2 },
  led: { nome: "Base luminosa LED", alPezzo: 15, solo: ["litofania"] },
  urgente: { nome: "Stampa urgente, in meno di una settimana (consegna esclusa)", percentuale: 0.3 },
};

// Paesi in cui spedisci. Per aggiungerne altri: ["CH", "LI", "IT", "FR"]. Con un solo paese il menu non appare.
export const PAESI_SPEDIZIONE = ["CH"];

// Costi di spedizione dalla Svizzera. "dazi": eventuali dazi e IVA a carico del cliente.
export const SPEDIZIONE = {
  ch: { chf: 9 },
  eu: { chf: 22, dazi: true },
  europa: { chf: 25, dazi: true },
  mondo: { chf: 35, dazi: true },
};

// Progetti 3D mostrati nella pagina "Progetti". Immagini in assets/progetti/. "da" è il prezzo di partenza, facoltativo.
// "modello": versione alleggerita per il visore 3D. "spigoli": facce piatte. "disteso": oggetto sdraiato, da guardare dall'alto.
// "colori": facoltativo, limita i colori proposti nel visore.
// Con lavoro "altro" il modulo scrive "Su richiesta" invece di una stima.
// Esempio: { nome: "Vaso a onde", testo: "Alto 18 cm, in un colore", immagine: "vaso-onde.jpg", lavoro: "regalo", da: 25 },
export const PROGETTI = [
  { nome: "Piccola Morte", testo: "Alta 10,9 cm, larga 10 cm", immagine: "piccola-morte.jpg", modello: "piccola-morte.bin", lavoro: "altro" },
  { nome: "Ragazza con gattino", testo: "Alta 7,5 cm, larga 6,3 cm", immagine: "ragazza-gattino.jpg", modello: "ragazza-gattino.bin", lavoro: "altro" },
  { nome: "Ciondolo a cuore", testo: "Con LOVE inciso, alto 3,1 cm, spesso 3,6 mm", immagine: "ciondolo-cuore.jpg", modello: "ciondolo-cuore.bin", spigoli: true, disteso: true, colori: ["Silver", "Gold"], lavoro: "altro" },
];

// Filamenti disponibili: Polymaker PolyTerra PLA opaco, tranne quelli in METALLIZZATI. Togli la riga quando un colore finisce.
// Due codici = filamento bicolore. Silver e Peanut hanno un codice stimato: correggilo se serve.
export const FILAMENTI = {
  "Forest Green": "#60ad70",
  "Cotton White": "#f4efeb",
  "Charcoal Black": "#2f2e30",
  "Fossil Grey": "#8a8c94",
  "Silver": "#b9bcc1",
  "Gold": "#da9f1d",
  "Savannah Yellow": "#f3c432",
  "Peanut": "#bd906b",
  "Shadow Red": ["#2f2e30", "#ed2f2e"],
  "Sakura Pink": "#eaadbd",
  "Lavender Purple": "#9572bf",
  "Sapphire Blue": "#0163a6",
};
// Polymaker Panchroma Metallic: costano di più. Il supplemento, in CHF al pezzo, vale per i portachiavi
// che usano almeno uno di questi colori. 0 = nessun supplemento.
export const METALLIZZATI = ["Silver", "Gold"];
export const SUPPLEMENTO_METALLIZZATO = 1;
