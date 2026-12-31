# Acquario ASCII — versione con login Google

## Dove metti il tuo token Firebase
**Un solo posto: `firebase-config.js`** — sostituisci i sei `INSERISCI_QUI` con i valori della tua app Web
(console.firebase.google.com → Impostazioni progetto → Generali → Le tue app → Configurazione SDK).

## Da fare una volta nella console Firebase
1. **Authentication → Metodo di accesso → Google → Abilita.**
2. **Authentication → Impostazioni → Domini autorizzati:** aggiungi il dominio da cui apri l'acquario (`localhost` c'e' gia').
3. **Firestore Database → Crea database**, poi scheda *Regole* → incolla il contenuto di `firestore.rules` → Pubblica.

## Come avviarlo
Il login Google NON funziona aprendo `index.html` con doppio click: serve un indirizzo http(s).
- In locale: apri un terminale nella cartella e lancia `python -m http.server 8000`, poi vai su http://localhost:8000
- Online (anche per usarlo da smartphone): `firebase deploy` (usa `firebase.json`; Hosting + regole Firestore) e apri l'indirizzo `.web.app`.

Senza configurare Firebase l'acquario funziona lo stesso (salva sul browser, login disattivato).

## Cose da ritoccare
Tutto in cima a `index.html`, nel blocco script:
- `RARE_CFG` — quando arrivano i pesci rari (xp / ore, probabilita')
- `EVO_PROB`, `EVO_DELAY` — probabilita' e ritardo delle evoluzioni
- `EVOS` — le mutazioni di ogni specie (e i loro nomi)
