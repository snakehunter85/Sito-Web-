// Immagini dei lavori che hanno una pagina propria, con collegamento.
import { LAVORI } from "./dati.js";
import { t } from "./testi.js";
import { crea } from "./comune.js";

export function mosaico(elenco, escluso) {
  for (const [chiave, l] of Object.entries(LAVORI)) {
    if (!l.pagina || chiave === escluso) continue;
    const cifra = crea("b");
    cifra.dataset.chf = l.da;
    elenco.append(crea("li", {}, crea("a", { href: `${l.pagina}.html` },
      crea("img", { src: `assets/lavori/${l.pagina}-piccola.jpg`, alt: "", loading: "lazy", width: 640, height: 480 }),
      crea("strong", { textContent: t(l.nome) }), crea("span", {}, `${t("da")} `, cifra))));
  }
}
