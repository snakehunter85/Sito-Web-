// Paese, valuta e spedizione. Il paese si deduce dal fuso orario del browser, senza servizi esterni.
import { SPEDIZIONE } from "./dati.js";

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

// 1 CHF = … Usati se i cambi aggiornati non sono raggiungibili.
const CAMBI_RISERVA = {
  CHF: 1, EUR: 1.075, USD: 1.25, GBP: 0.945, PLN: 4.57, CZK: 26.1, HUF: 414, RON: 5.46, SEK: 11.8,
  DKK: 8.02, NOK: 12.6, TRY: 52.7, CAD: 1.74, MXN: 22.9, BRL: 6.67, AUD: 1.91, NZD: 2.18, JPY: 191,
  CNY: 8.87, KRW: 1806, INR: 110, SGD: 1.62, AED: 4.58, ILS: 4.09, ZAR: 21.6,
};

export const memoria = {
  leggi(k) { try { return localStorage.getItem(k); } catch { return null; } },
  scrivi(k, v) { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } },
};

let cambi = { ...CAMBI_RISERVA };
let paese = rileva();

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
try { nomi = new Intl.DisplayNames(["it"], { type: "region" }); } catch { /* browser vecchio */ }
export const nomePaese = (c = paese) => (c === "XX" ? "Altro paese" : (nomi && nomi.of(c)) || c);
export const valuta = () => PAESI[paese][0];
export const spedizione = () => SPEDIZIONE[PAESI[paese][1]];
export const elencoPaesi = () => ["CH", ...Object.keys(PAESI).filter((c) => c !== "CH" && c !== "XX")
  .sort((a, b) => nomePaese(a).localeCompare(nomePaese(b), "it")), "XX"];
export const paeseAttuale = () => paese;

function formatta(v, cur) {
  const intera = ["JPY", "KRW", "HUF"].includes(cur) || Number.isInteger(v);
  const n = new Intl.NumberFormat("it-CH", { minimumFractionDigits: intera ? 0 : 2, maximumFractionDigits: intera ? 0 : 2 }).format(v);
  return `${n} ${cur}`;
}
export const chf = (v) => formatta(Math.round(v * 100) / 100, "CHF");

// Prezzo nella valuta del visitatore. Fuori dalla Svizzera è indicativo: si paga in CHF.
export function prezzo(v) {
  const cur = valuta();
  if (cur === "CHF") return chf(v);
  const c = v * (cambi[cur] || CAMBI_RISERVA[cur]);
  return formatta(Math.abs(c) >= 100 ? Math.round(c) : Math.round(c * 100) / 100, cur);
}

const avvisa = () => window.dispatchEvent(new Event("cambiopaese"));
export function scegliPaese(c) {
  paese = PAESI[c] ? c : "XX";
  memoria.scrivi("lz-paese", paese);
  avvisa();
  aggiornaCambi();
}

// Cambi di riferimento BCE, scaricati solo a chi non paga in franchi e tenuti 12 ore.
export async function aggiornaCambi() {
  if (valuta() === "CHF") return;
  try {
    const c = JSON.parse(memoria.leggi("lz-cambi") || "null");
    if (c && Date.now() - c.ora < 12 * 3600e3) { cambi = { ...CAMBI_RISERVA, ...c.rates }; avvisa(); return; }
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=CHF");
    if (!r.ok) return;
    const { rates } = await r.json();
    cambi = { ...CAMBI_RISERVA, ...rates };
    memoria.scrivi("lz-cambi", JSON.stringify({ rates, ora: Date.now() }));
    avvisa();
  } catch { /* restano i cambi di riserva */ }
}
