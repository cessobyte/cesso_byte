// ═══════════════════════════════════════════════════════════════
// API BACKEND SICURA - Vercel Serverless Function
// Gestisce tutte le chiamate a Telegram in modo sicuro
// Le credenziali sono nelle variabili d'ambiente (nascoste)
// ═══════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  // Abilita CORS per permettere chiamate dal frontend
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // Gestisci richieste OPTIONS (preflight)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Accetta solo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Leggi le credenziali dalle variabili d'ambiente (SICURE)
  const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  const ADMIN_TELEGRAM_USER_ID = process.env.ADMIN_TELEGRAM_USER_ID;

  // Verifica che le credenziali esistano
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID || !ADMIN_TELEGRAM_USER_ID) {
    return res.status(500).json({ 
      error: 'Server configuration error',
      message: 'Variabili d\'ambiente mancanti'
    });
  }

  try {
    const { action, ...params } = req.body;

    // ─────────────────────────────────────────────────────────────
    // AZIONE: Invia messaggio a Telegram
    // ─────────────────────────────────────────────────────────────
    if (action === 'sendMessage') {
      const response = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: params.text,
            parse_mode: params.parse_mode || 'HTML',
            disable_web_page_preview: params.disable_web_page_preview || false
          })
        }
      );

      const data = await response.json();
      
      if (!data.ok) {
        return res.status(400).json({ error: 'Telegram API error', details: data });
      }

      return res.status(200).json({ success: true, data });
    }

    // ─────────────────────────────────────────────────────────────
    // AZIONE: Ottieni aggiornamenti da Telegram
    // ─────────────────────────────────────────────────────────────
    if (action === 'getUpdates') {
      const offset = params.offset || 0;
      const response = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${offset}&limit=100`
      );

      const data = await response.json();
      
      if (!data.ok) {
        return res.status(400).json({ error: 'Telegram API error', details: data });
      }

      return res.status(200).json({ success: true, data });
    }

    // ─────────────────────────────────────────────────────────────
    // AZIONE: Verifica se l'utente è admin
    // ─────────────────────────────────────────────────────────────
    if (action === 'checkAdmin') {
      const userId = params.userId;
      const isAdmin = userId === ADMIN_TELEGRAM_USER_ID;
      
      return res.status(200).json({ 
        success: true, 
        isAdmin
        // NON inviare mai adminId al frontend!
      });
    }

    // ─────────────────────────────────────────────────────────────
    // AZIONE: Ottieni configurazione (senza credenziali sensibili)
    // ─────────────────────────────────────────────────────────────
    if (action === 'getConfig') {
      return res.status(200).json({ 
        success: true,
        chatId: TELEGRAM_CHAT_ID,
        adminId: ADMIN_TELEGRAM_USER_ID
        // NON inviare mai il BOT_TOKEN al frontend!
      });
    }

    // Azione non riconosciuta
    return res.status(400).json({ 
      error: 'Invalid action',
      message: `Azione '${action}' non supportata`
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
}
