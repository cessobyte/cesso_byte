// ═══════════════════════════════════════════════════════════════
// CONFIG.JS SICURO - Frontend
// Non contiene credenziali, chiama il backend
// ═══════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════
// ⚠️ OBBLIGATORIO: Sostituisci con il tuo URL Vercel dopo il deploy!
// Esempio: https://streamitalia-abc123.vercel.app/api/telegram
// ═══════════════════════════════════════════════════════════════
const API_BASE_URL = 'https://INSERISCI-QUI-IL-TUO-URL-VERCEL.vercel.app/api/telegram';

if (API_BASE_URL.includes('INSERISCI-QUI')) {
  console.error('❌ ERRORE: Configura API_BASE_URL in config-frontend.js con il tuo URL Vercel!');
}

// ─────────────────────────────────────────────────────────────
// FUNZIONE: Invia messaggio a Telegram (tramite backend)
// ─────────────────────────────────────────────────────────────
window.sendTelegramMessage = async function(text, options = {}) {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendMessage',
        text: text,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview: options.disable_web_page_preview || false
      })
    });

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Errore nell\'invio del messaggio');
    }

    return data;
  } catch (error) {
    console.error('Errore sendTelegramMessage:', error);
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────
// FUNZIONE: Ottieni aggiornamenti da Telegram (tramite backend)
// ─────────────────────────────────────────────────────────────
window.getTelegramUpdates = async function(offset = 0) {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'getUpdates',
        offset: offset
      })
    });

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Errore nel recupero degli aggiornamenti');
    }

    return data.data;
  } catch (error) {
    console.error('Errore getTelegramUpdates:', error);
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────
// FUNZIONE: Verifica se l'utente è admin (tramite backend)
// ─────────────────────────────────────────────────────────────
window.checkIfAdmin = async function(userId) {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'checkAdmin',
        userId: userId
      })
    });

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Errore nella verifica admin');
    }

    return data.isAdmin;
  } catch (error) {
    console.error('Errore checkIfAdmin:', error);
    return false;
  }
};

// ─────────────────────────────────────────────────────────────
// FUNZIONE: Ottieni configurazione (tramite backend)
// ─────────────────────────────────────────────────────────────
window.getConfig = async function() {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'getConfig'
      })
    });

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Errore nel recupero della configurazione');
    }

    // Imposta variabili globali per compatibilità con il codice esistente
    window.TELEGRAM_CHAT_ID = data.chatId;
    window.ADMIN_TELEGRAM_USER_ID = data.adminId;
    window.TELEGRAM_BOT_TOKEN = 'PROTECTED'; // Placeholder, non il vero token

    return data;
  } catch (error) {
    console.error('Errore getConfig:', error);
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────
// INIZIALIZZAZIONE: Carica la configurazione all'avvio
// ─────────────────────────────────────────────────────────────
(async function initConfig() {
  try {
    await window.getConfig();
    console.log('✅ Configurazione caricata dal backend sicuro');
  } catch (error) {
    console.error('❌ Errore caricamento configurazione:', error);
    alert('Errore di connessione al server. Riprova più tardi.');
  }
})();

// ═══════════════════════════════════════════════════════════════
// COMPATIBILITÀ: Variabili globali (per il codice esistente)
// ═══════════════════════════════════════════════════════════════
// Le variabili TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID e 
// ADMIN_TELEGRAM_USER_ID vengono impostate da getConfig()
