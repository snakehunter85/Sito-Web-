// Campioni tondi dei filamenti, usati nella pagina iniziale e in quella dei portachiavi.
import { FILAMENTI, METALLIZZATI } from "./dati.js";
import { crea } from "./comune.js";

export function bobine(contenitore, nome, scelto, elenco = Object.keys(FILAMENTI)) {
  for (const [colore, codice] of Object.entries(FILAMENTI)) {
    if (!elenco.includes(colore)) continue;
    const r = crea("input", { type: "radio", name: nome, value: colore, checked: colore === scelto });
    const l = crea("label", { title: colore }, r, crea("span", { className: "solo-lettore", textContent: colore }));
    l.style.setProperty("--filo", METALLIZZATI.includes(colore) ? lucido(codice) : sfumatura(codice));
    contenitore.append(l);
  }
}
const sfumatura = (c) => (Array.isArray(c) ? `linear-gradient(100deg, ${c[0]} 50%, ${c[1]} 50%)` : `linear-gradient(${c}, ${c})`);
const lucido = (c) => `linear-gradient(125deg, color-mix(in srgb, ${c} 75%, #000), ${c} 35%, color-mix(in srgb, ${c} 25%, #fff) 50%, ${c} 65%, color-mix(in srgb, ${c} 75%, #000))`;
