# Layer Zero

Sito per il servizio di stampa 3D. HTML, CSS e JavaScript, senza installazioni né build.

## Cosa modificare

| Cosa | Dove |
|---|---|
| Prezzi, sconti, spedizione, colori, email | `js/dati.js` |
| Testi delle pagine | `index.html`, `crea.html` (portachiavi), `ordina.html` (preventivi e prezzi), `esempi.html` (progetti), `portachiavi.html`, `targhette.html`, `regali.html`, `litofanie.html`, `ricambi.html`, `contenitori.html` (una per lavoro, immagini in `assets/lavori/`), `colori.html`, `come-funziona.html` |
| Progetti da mostrare | `PROGETTI` in `js/dati.js`, immagini in `assets/progetti/` |
| Menu e piè di pagina | uguali in ogni pagina: cambiali in tutte |
| Condizioni di vendita | `condizioni.html` e `condizioni-fr.html` |
| Note legali e privacy | `legale.html` e `legale-fr.html` |
| Colori e aspetto del sito | inizio di `stile.css` |

La riga sotto il listino in `ordina.html` ripete i supplementi: aggiornala se cambi le percentuali in `js/dati.js`.

## Provarlo sul computer

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Aprendo `index.html` con un doppio clic l'anteprima 3D non funziona.

## Pubblicarlo

1. Fai controllare `legale.html` e `condizioni.html`.
2. Su GitHub: **Settings > Pages > Source: GitHub Actions**. Con un repository privato serve un piano GitHub a pagamento.
3. **Actions > Pubblica il sito > Run workflow**. La pubblicazione parte solo a mano.
4. Modulo: con `MODULO` vuoto in `js/dati.js` il cliente invia dalla propria posta. Con il link di Basin la richiesta arriva da sola. Se cambi servizio, aggiorna anche la privacy in `legale.html` e `legale-fr.html`.

## Ordini e preventivi

**Portachiavi** (fino a 20 pezzi, non urgenti): il cliente li mette nel carrello (`carrello.html`), scrive l'indirizzo e paga. Ricevi un'email "Ordine LZ-…".
Controlla su Stripe che il pagamento ci sia, con lo stesso importo e numero, poi stampa. Il limite è `subitoFinoA` in `js/dati.js`.

**Altri lavori:** ricevi un'email "Preventivo LZ-…". Apri `risposta.html`, incolla il testo dell'email, controlla il prezzo e invia. Ogni tanto guarda la cartella Spam di Basin: per quelle richieste non arriva l'email.

Il cliente può modificare l'importo nella pagina di Stripe: confrontalo sempre con l'ordine prima di stampare.

I link Stripe di base sono in `js/dati.js` (`STRIPE`).

`risposta.html` non è collegata dal sito, ma chi ne conosce l'indirizzo può aprirla. Non contiene dati riservati.
Il margine sul cambio in euro si imposta in `js/dati.js` (`EURO`).

## I miei progetti

`progetti.html` è l'area del titolare: clienti, prezzi, acconti, stato e foto dei lavori. Non è collegata dal sito.
I dati stanno solo nel browser di chi la usa (`js/archivio.js`), mai su GitHub: scarica ogni tanto una copia di sicurezza.
Dopo averla aperta una volta, su quel computer compare in cima al sito la barra verde "I miei progetti".

## Lingue

Italiano e francese sono scritti a mano. Se cambi un testo italiano, aggiorna il francese in `js/testi.js` e in `legale-fr.html`.
Chi ha il browser in francese vede subito il francese. Le altre lingue usano Google Traduttore.

## Spedizione

I paesi serviti sono in `js/dati.js` (`PAESI_SPEDIZIONE`), per ora solo la Svizzera.

## Licenze

three.js: MIT (`vendor/three/LICENSE`). Fira Sans: SIL OFL (`assets/fonts/OFL.txt`).
