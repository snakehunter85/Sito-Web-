// Pagina Colori: una bobina per ogni filamento; toccandola si prova sul portachiavi.
import { FILAMENTI, METALLIZZATI } from "./dati.js";
import { t } from "./testi.js";
import { $, crea } from "./comune.js";
import {} from "./base.js";

// Disegno di una bobina con il filo del colore scelto; il bicolore alterna i due fili.
function bobina(codice) {
  const c = [].concat(codice), righe = Array.from({ length: 17 }, (_, i) =>
    `<rect x="${26 + i * 4}" y="${i % 2 ? 13 : 12}" width="4.2" height="${i % 2 ? 74 : 76}" rx="1.8" fill="${c[i % c.length]}"/><rect x="${29 + i * 4}" y="14" width="0.9" height="72" fill="#000" opacity=".16"/>`).join("");
  return `<svg viewBox="0 0 120 100" aria-hidden="true">${righe}<rect x="26" y="12" width="68" height="20" fill="#fff" opacity=".13"/><rect x="26" y="66" width="68" height="22" fill="#000" opacity=".13"/>
    <rect x="13" y="3" width="13" height="94" rx="4" fill="#a98258"/><rect x="94" y="3" width="13" height="94" rx="4" fill="#a98258"/><rect x="22" y="3" width="4" height="94" fill="#8a6843"/><rect x="94" y="3" width="4" height="94" fill="#8a6843"/></svg>`;
}
for (const [nome, codice] of Object.entries(FILAMENTI)) {
  const b = crea("a", { href: `crea.html?base=${encodeURIComponent(nome)}`, innerHTML: bobina(codice) });
  b.append(crea("span", { className: "notranslate", textContent: nome }));
  if (Array.isArray(codice)) b.append(crea("small", { textContent: t("bicolore, nero e rosso") }));
  if (METALLIZZATI.includes(nome)) b.append(crea("small", { textContent: t("metallizzato") }));
  $("bobine").append(crea("li", {}, b));
}
