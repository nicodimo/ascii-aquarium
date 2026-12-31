/* Login con Google + salvataggio dell'acquario nel cloud (Firebase Auth + Firestore).
   Modulo opzionale: se Firebase non e' configurato l'acquario funziona comunque, salvando sul browser.
   Va servito da http(s) (es. Firebase Hosting oppure http://localhost), non aperto come file. */
const FB = '11.0.2';
const CDN = `https://www.gstatic.com/firebasejs/${FB}/`;
const cfg = window.FIREBASE_CONFIG || {};
const configured = !!cfg.apiKey && !JSON.stringify(cfg).includes('INSERISCI_QUI');
const PUSH_EVERY_MS = 60000;   // al massimo un salvataggio nel cloud al minuto (piu' uno quando chiudi/nascondi la pagina)

const API = { configured, user: null, login() {}, logout() {} };
window.AQ_CLOUD = API;
const AQ = window.AQ;

if (!configured) {
  AQ.setAccount(null, 'Firebase non configurato');
} else {
  try {
    const [{ initializeApp }, A, S] = await Promise.all([
      import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
    const app = initializeApp(cfg), auth = A.getAuth(app), db = S.getFirestore(app);
    const provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
    let synced = false, lastPush = 0, pushing = false, lastSig = '';
    const ref = uid => S.doc(db, 'acquari', uid);

    async function push(force) {
      const u = auth.currentUser; if (!u || !synced || pushing) return;
      const now = Date.now(); if (!force && now - lastPush < PUSH_EVERY_MS) return;
      const data = JSON.stringify(AQ.serialize()); const sig = data.replace(/"ts":\d+,?/, ''); if (!force && sig === lastSig) return;
      pushing = true;
      try { await S.setDoc(ref(u.uid), { data, xp: Math.floor(AQ.serialize().xp || 0), updated: S.serverTimestamp() }); lastPush = now; lastSig = sig; }
      catch (e) { console.error('salvataggio cloud', e); }
      pushing = false;
    }
    async function pull(u) {
      synced = false; AQ.setAccount(u, 'sincronizzo...');
      try {
        const snap = await S.getDoc(ref(u.uid));
        const local = AQ.serialize();
        if (snap.exists()) {
          const cloud = JSON.parse(snap.data().data);
          if ((cloud.xp || 0) > (local.xp || 0) && AQ.restore(cloud)) AQ.toast('Acquario caricato dal cloud.');
          else AQ.toast('Acquario salvato nel cloud.');
        } else AQ.toast('Primo accesso: acquario salvato nel cloud.');
        synced = true; await push(true); AQ.setAccount(u, 'cloud attivo');
      } catch (e) {
        console.error('lettura cloud', e); AQ.setAccount(u, 'errore cloud (vedi regole Firestore)');
        AQ.toast('Errore di sincronizzazione: controlla le regole di Firestore (firestore.rules).');
      }
    }
    API.login = async () => {
      try { await A.signInWithPopup(auth, provider); }
      catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { try { await A.signInWithRedirect(auth, provider); } catch (e2) { AQ.toast('Login non riuscito: ' + (e2.code || e2.message)); } }
        else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
          AQ.toast(e.code === 'auth/unauthorized-domain' ? 'Dominio non autorizzato: aggiungilo in Firebase > Authentication > Impostazioni > Domini autorizzati.' : 'Login non riuscito: ' + (e.code || e.message));
        }
      }
    };
    API.logout = async () => { await push(true); synced = false; await A.signOut(auth); AQ.toast('Disconnesso. L\'acquario resta salvato su questo browser.'); };
    A.onAuthStateChanged(auth, u => { API.user = u; if (u) pull(u); else { synced = false; AQ.setAccount(null, ''); } });
    window.addEventListener('aq:saved', () => push(false));
    document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); });
    AQ.setAccount(null, '');
  } catch (e) {
    console.error('Firebase non caricato', e);
    API.configured = false; AQ.setAccount(null, 'Firebase non raggiungibile (offline o pagina aperta come file)');
  }
}
