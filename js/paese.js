// Paese, valuta e spedizione. Il paese si deduce dal fuso orario del browser, senza servizi esterni.
import { SPEDIZIONE, PAESI_SPEDIZIONE, EURO } from "./dati.js";

// codice paese: [valuta, zona di spedizione]
const PAESI = {
  CH: ["CHF", "ch"], LI: ["CHF", "ch"],
  IT: ["EUR", "eu"], SM: ["EUR", "eu"], VA: ["EUR", "eu"],
  AT: ["EUR", "eu"], BE: ["EUR", "eu"], BG: ["EUR", "eu"], CY: ["EUR", "eu"], HR: ["EUR", "eu"],
  DE: ["EUR", "eu"], EE: ["EUR", "eu"], ES: ["EUR", "eu"], FI: ["EUR", "eu"], FR: ["EUR", "eu"],
  GR: ["EUR", "eu"], IE: ["EUR", "eu"], LT: ["EUR", "eu"], LU: ["EUR", "eu"], LV: ["EUR", "eu"],
  MT: ["EUR", "eu"], NL: ["EUR", "eu"], PT: ["EUR", "eu"], SI: ["EUR", "eu"], SK: ["EUR", "eu"],
  CZ: ["CZK", "eu"], DK: ["DKK", "eu"], HU: ["HUF", "eu"], PL: ["PLN", "eu"], RO: ["RON", "eu"], SE: ["SEK", "eu"],
  GB: ["GBP", "europa"], NO: ["NOK", "europa"], TR: ["TRY", "europa"],
  US: ["USD", "mondo"], CA: ["CAD", "mondo"], MX: ["MXN", "mondo"], BR: ["BRL", "mondo"],
  AU: ["AUD", "mondo"], NZ: ["NZD", "mondo"], JP: ["JPY", "mondo"], CN: ["CNY", "mondo"],
  KR: ["KRW", "mondo"], IN: ["INR", "mondo"], SG: ["SGD", "mondo"], AE: ["AED", "mondo"],
  IL: ["ILS", "mondo"], ZA: ["ZAR", "mondo"],
  XX: ["USD", "mondo"], // altro paese
};

const FUSI = {
  "Europe/Rome": "IT", "Europe/San_Marino": "SM", "Europe/Vatican": "VA", "Europe/Vienna": "AT",
  "Europe/Brussels": "BE", "Europe/Sofia": "BG", "Asia/Nicosia": "CY", "Europe/Nicosia": "CY",
  "Europe/Zagreb": "HR", "Europe/Berlin": "DE", "Europe/Tallinn": "EE", "Europe/Madrid": "ES",
  "Atlantic/Canary": "ES", "Europe/Helsinki": "FI", "Europe/Paris": "FR", "Europe/Athens": "GR",
  "Europe/Dublin": "IE", "Europe/Vilnius": "LT", "Europe/Luxembourg": "LU", "Europe/Riga": "LV",
  "Europe/Malta": "MT", "Europe/Amsterdam": "NL", "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT",
  "Europe/Ljubljana": "SI", "Europe/Bratislava": "SK", "Europe/Prague": "CZ", "Europe/Copenhagen": "DK",
  "Europe/Budapest": "HU", "Europe/Warsaw": "PL", "Europe/Bucharest": "RO", "Europe/Stockholm": "SE",
  "Europe/Zurich": "CH", "Europe/Vaduz": "LI", "Europe/London": "GB", "Europe/Oslo": "NO", "Europe/Istanbul": "TR",
  "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
  "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA",
  "America/Mexico_City": "MX", "America/Cancun": "MX", "America/Tijuana": "MX", "America/Monterrey": "MX",
  "America/Sao_Paulo": "BR", "America/Manaus": "BR", "America/Fortaleza": "BR", "America/Recife": "BR",
  "Pacific/Auckland": "NZ", "Asia/Tokyo": "JP", "Asia/Shanghai": "CN", "Asia/Seoul": "KR",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Singapore": "SG", "Asia/Dubai": "AE",
  "Asia/Jerusalem": "IL", "Africa/Johannesburg": "ZA",
};

// 1 CHF = … del 29/12/2026. Usati solo se i cambi aggiornati non sono raggiungibili.
const CAMBI_RISERVA = {
  CHF: 1, EUR: 1.082, USD: 1.1536, GBP: 0.9026, PLN: 4.7987, CZK: 26.557, HUF: 395.31, RON: 5.7884, SEK: 12.1597,
  DKK: 8.0889, NOK: 11.5164, TRY: 59.617, CAD: 1.6594, MXN: 22.954, BRL: 6.5531, AUD: 1.7729, NZD: 2.1498, JPY: 187.81,
  CNY: 7.6978, KRW: 1535.81, INR: 107.95, SGD: 1.5001, AED: 4.237, ILS: 3.8296, ZAR: 20.633,
};

export const memoria = {
  leggi(k) { try { return localStorage.getItem(k); } catch { return null; } },
  scrivi(k, v) { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } },
};

let cambi = { ...CAMBI_RISERVA };
let dataCambi = "";
const rilevato = rileva();
let paese = PAESI_SPEDIZIONE.includes(rilevato) ? rilevato : PAESI_SPEDIZIONE[0];

function rileva() {
  const salvato = memoria.leggi("lz-paese");
  if (salvato && PAESI[salvato]) return salvato;
  let fuso = "";
  try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* niente fuso */ }
  if (FUSI[fuso]) return FUSI[fuso];
  for (const l of navigator.languages || []) {
    const c = (l.split("-")[1] || "").toUpperCase();
    if (PAESI[c]) return c;
  }
  if (fuso.startsWith("America/")) return "US";
  if (fuso.startsWith("Australia/")) return "AU";
  return fuso && fuso !== "UTC" ? "XX" : "CH";
}

let nomi = null;
try { nomi = new Intl.DisplayNames([window.LINGUA || "it"], { type: "region" }); } catch { /* browser vecchio */ }
export const nomePaese = (c = paese) => (c === "XX" ? "Altro paese" : (nomi && nomi.of(c)) || c);
export const valuta = () => PAESI[paese][0];
export const spedizione = () => SPEDIZIONE[PAESI[paese][1]];
export const elencoPaesi = () => PAESI_SPEDIZIONE;
export const paeseAttuale = () => paese;

function formatta(v, cur) {
  const intera = ["JPY", "KRW", "HUF"].includes(cur) || Number.isInteger(v);
  const n = new Intl.NumberFormat("it-CH", { minimumFractionDigits: intera ? 0 : 2, maximumFractionDigits: intera ? 0 : 2 }).format(v);
  return `${n} ${cur}`;
}
export const chf = (v) => formatta(Math.round(v * 100) / 100, "CHF");

// Importo in euro, al centesimo, con l'eventuale margine di cambio. Vale per listino, preventivo e pagamento.
export const inEuro = (v) => Math.round(v * cambi.EUR * (1 + EURO.margine) * 100) / 100;
export const euro = (v) => formatta(v, "EUR");
// Cambio applicato; "data" è vuota quando si usa quello di riserva.
export const cambioEuro = () => ({ valore: (cambi.EUR * (1 + EURO.margine)).toFixed(4), data: dataCambi.split("-").reverse().join(".") });

// Prezzo nella valuta del visitatore. Si paga in CHF o in EUR: le altre valute sono indicative.
export function prezzo(v) {
  const cur = valuta();
  if (cur === "CHF") return chf(v);
  if (cur === "EUR") return euro(inEuro(v));
  const c = v * (cambi[cur] || CAMBI_RISERVA[cur]);
  return formatta(Math.abs(c) >= 100 ? Math.round(c) : Math.round(c * 100) / 100, cur);
}

const avvisa = () => window.dispatchEvent(new Event("cambiopaese"));
export function scegliPaese(c) {
  paese = PAESI_SPEDIZIONE.includes(c) ? c : PAESI_SPEDIZIONE[0];
  memoria.scrivi("lz-paese", paese);
  avvisa();
}

// Cambi di riferimento BCE, tenuti in memoria 6 ore.
export async function aggiornaCambi() {
  try {
    const c = JSON.parse(memoria.leggi("lz-cambi") || "null");
    if (c && c.date && Date.now() - c.ora < 6 * 3600e3) { cambi = { ...CAMBI_RISERVA, ...c.rates }; dataCambi = c.date; avvisa(); return; }
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=CHF");
    if (!r.ok) return;
    const { rates, date } = await r.json();
    if (!(rates.EUR > 0)) return;
    dataCambi = date;
    cambi = { ...CAMBI_RISERVA, ...rates };
    memoria.scrivi("lz-cambi", JSON.stringify({ rates, date, ora: Date.now() }));
    avvisa();
  } catch { /* restano i cambi di riserva */ }
}
