# Layer Zero

Sito per il servizio di stampa 3D. HTML, CSS e JavaScript, senza installazioni né build.

## Cosa modificare

| Cosa | Dove |
|---|---|
| Prezzi, sconti, spedizione, colori, email, pagamenti | `js/dati.js` |
| Testi della pagina | `index.html` |
| Note legali e privacy (completare le parti evidenziate) | `legale.html` |
| Colori e aspetto del sito | inizio di `stile.css` |

La riga sotto il listino in `index.html` ripete i supplementi: aggiornala se cambi le percentuali in `js/dati.js`.

## Provarlo sul computer

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Aprendo `index.html` con un doppio clic l'anteprima 3D non funziona.

## Pubblicarlo

1. Completa `legale.html`.
2. Su GitHub: **Settings > Pages > Source: GitHub Actions**. Con un repository privato serve un piano GitHub a pagamento.
3. **Actions > Pubblica il sito > Run workflow**. La pubblicazione parte solo a mano.
4. Invia una richiesta di prova: FormSubmit manda un'email con un link da cliccare per attivare il modulo.

## Pagamento di un preventivo

Ogni email di richiesta contiene il link da mandare al cliente, con importo e numero già inseriti:
`…/?paga=IMPORTO&rif=NUMERO#pagamento`

L'importo è sempre in CHF. Il cliente può scegliere gli euro: la conversione usa il cambio BCE del giorno.
Con `&valuta=EUR` la pagina si apre già in euro. Il margine di cambio si imposta in `js/dati.js` (`EURO`).

## Licenze

three.js: MIT (`vendor/three/LICENSE`). Fira Sans: SIL OFL (`assets/fonts/OFL.txt`).
