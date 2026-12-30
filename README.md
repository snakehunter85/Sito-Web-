# Layer Zero

Sito per il servizio di stampa 3D. HTML, CSS e JavaScript, senza installazioni né build.

## Cosa modificare

| Cosa | Dove |
|---|---|
| Prezzi, sconti, spedizione, colori, email | `js/dati.js` |
| Testi della pagina | `index.html` |
| Condizioni di vendita | `condizioni.html` e `condizioni-fr.html` |
| Note legali e privacy | `legale.html` e `legale-fr.html` |
| Colori e aspetto del sito | inizio di `stile.css` |

La riga sotto il listino in `index.html` ripete i supplementi: aggiornala se cambi le percentuali in `js/dati.js`.

## Provarlo sul computer

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Aprendo `index.html` con un doppio clic l'anteprima 3D non funziona.

## Pubblicarlo

1. Fai controllare `legale.html` e `condizioni.html`.
2. Su GitHub: **Settings > Pages > Source: GitHub Actions**. Con un repository privato serve un piano GitHub a pagamento.
3. **Actions > Pubblica il sito > Run workflow**. La pubblicazione parte solo a mano.
4. Invia una richiesta di prova: FormSubmit manda un'email con un link da cliccare per attivare il modulo.

## Rispondere a un preventivo

1. Arriva la richiesta; il cliente riceve una conferma automatica con una copia dei dati.
2. Apri `risposta.html` sul sito pubblicato e incolla il testo dell'email: numero, stima, nome, email e lingua si compilano da soli.
3. Correggi il prezzo se serve e premi "Apri l'email pronta". Il link di pagamento è già dentro, diverso per ogni cliente.
4. Prima di stampare, controlla su Stripe che importo e numero corrispondano: il cliente può modificare l'importo.

I link Stripe di base sono in `js/dati.js` (`STRIPE`).

`risposta.html` non è collegata dal sito, ma chi ne conosce l'indirizzo può aprirla. Non contiene dati riservati.
Il margine sul cambio in euro si imposta in `js/dati.js` (`EURO`).

## Lingue

Italiano e francese sono scritti a mano. Se cambi un testo italiano, aggiorna il francese in `js/testi.js` e in `legale-fr.html`.
Chi ha il browser in francese vede subito il francese. Le altre lingue usano Google Traduttore.

## Spedizione

I paesi serviti sono in `js/dati.js` (`PAESI_SPEDIZIONE`), per ora solo la Svizzera.

## Licenze

three.js: MIT (`vendor/three/LICENSE`). Fira Sans: SIL OFL (`assets/fonts/OFL.txt`).
