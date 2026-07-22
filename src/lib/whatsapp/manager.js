import { makeWASocket, DisconnectReason, fetchLatestBaileysVersion, initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';
import pino from 'pino';
import { prisma } from '@/helpers/db';
import { processAndReply } from '@/lib/ai/aiHandler';
import { generateCataloguePDF } from '@/lib/whatsapp/pdfGenerator';

const logger = pino({ level: 'silent' });

/**
 * Custom Prisma Auth State for Baileys.
 * Serializes and saves the auth state into the WhatsAppSession JSON column.
 */
const usePrismaAuthState = async (userId) => {
  let session = await prisma.whatsAppSession.findUnique({ where: { userId } });
  
  let creds;
  let keys = {};
  
  if (session && session.data) {
    const parsed = JSON.parse(JSON.stringify(session.data), BufferJSON.reviver);
    creds = parsed.creds || initAuthCreds();
    keys = parsed.keys || {};
  } else {
    creds = initAuthCreds();
  }

  const saveState = async () => {
    const data = JSON.parse(JSON.stringify({ creds, keys }, BufferJSON.replacer));
    await prisma.whatsAppSession.upsert({
      where: { userId },
      update: { data },
      create: { userId, data, status: 'DISCONNECTED' }
    });
  };

  return {
    state: {
      creds,
      keys: {
        get: (type, ids) => {
          const key = keys[type] || {};
          return ids.reduce((dict, id) => {
            let value = key[id];
            if (value) {
              if (type === 'app-state-sync-key') {
                value = {
                  ...value,
                  // Ensure protocol buffers are handled correctly if needed, but BufferJSON handles most
                };
              }
              dict[id] = value;
            }
            return dict;
          }, {});
        },
        set: (data) => {
          for (const _key in data) {
            const key = _key;
            keys[key] = keys[key] || {};
            Object.assign(keys[key], data[key]);
          }
          saveState();
        }
      }
    },
    saveCreds: () => saveState()
  };
};

class WhatsAppManager {
  constructor() {
    this.sessions = new Map();
    this.qrCodes = new Map();
    this.processing = new Set();
    this.pollCache = new Map();
  }

  async getSessionStatus(userId) {
    const session = await prisma.whatsAppSession.findUnique({ where: { userId } });
    if (!session) return 'DISCONNECTED';
    
    if (session.status === 'CONNECTED' && !this.sessions.has(userId)) {
      // Reconnect automatically if they were connected in DB but not in memory
      this.connect(userId).catch(console.error);
    }
    
    return session.status;
  }

  getQRCode(userId) {
    return this.qrCodes.get(userId) || null;
  }

  async connect(userId) {
    if (this.sessions.has(userId)) return;

    const { state, saveCreds } = await usePrismaAuthState(userId);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
      version,
      logger,
      printQRInTerminal: false,
      auth: state,
      generateHighQualityLinkPreview: true,
      browser: ['Whatssap Bot System', 'Chrome', '10.0'],
    });

    this.sessions.set(userId, sock);

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.qrCodes.set(userId, qr);
        await prisma.whatsAppSession.upsert({
          where: { userId },
          update: { status: 'QR_READY' },
          create: { userId, status: 'QR_READY' }
        });
      }

      if (connection === 'close') {
        this.qrCodes.delete(userId);
        this.sessions.delete(userId);
        const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
        
        if (shouldReconnect) {
          setTimeout(() => this.connect(userId), 5000);
        } else {
          await prisma.whatsAppSession.update({
            where: { userId },
            data: { status: 'DISCONNECTED', data: null }
          });
        }
      } else if (connection === 'open') {
        this.qrCodes.delete(userId);
        await prisma.whatsAppSession.upsert({
          where: { userId },
          update: { status: 'CONNECTED' },
          create: { userId, status: 'CONNECTED' }
        });
      }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      for (const msg of messages) {
        if (!msg.message || msg.key.fromMe) continue;

        // Ignore Broadcasts, Status, Channels, and Groups
        if (msg.key.remoteJid?.includes('@broadcast') || 
            msg.key.remoteJid?.includes('@newsletter') || 
            msg.key.remoteJid?.includes('@g.us')) {
          continue;
        }

        const pushName = msg.pushName;
        // User requested: do not reply or display messages for Unknown names (often channels)
        if (!pushName || pushName === 'Unknown') {
          continue;
        }

        const rawJid = msg.key.participant || msg.participant || msg.key.remoteJid;
        const body = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        
        if (!body) continue;
        await this.handleIncomingText(sock, userId, rawJid, pushName, body);
      }
    });

  }

  async handleIncomingText(sock, userId, rawJid, pushName, body) {
    if (this.processing.has(rawJid)) {
      const config = await prisma.botConfig.findUnique({ where: { userId } });
      const lang = config?.botLanguage || 'en';
      const spamMsgs = {
        ar: "⏳ يرجى الانتظار لحظة، أقوم بمعالجة رسالتك السابقة...",
        fr: "⏳ Veuillez patienter un instant, je traite votre dernier message...",
        en: "⏳ Please wait a moment, I am processing your last message..."
      };
      const langKey = lang.toLowerCase().startsWith('ar') ? 'ar' : lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
      await sock.sendMessage(rawJid, { text: spamMsgs[langKey] });
      return;
    }
    
    this.processing.add(rawJid);
    
    try {
      const customerPhone = rawJid.split('@')[0].split(':')[0];
      
      let conversation = await prisma.botConversation.findUnique({
        where: { userId_customerPhone: { userId, customerPhone } }
      });

      if (!conversation) {
        conversation = await prisma.botConversation.create({
          data: { userId, customerPhone, pushName }
        });
      }

      const historyRaw = await prisma.botMessage.findMany({
        where: { conversationId: conversation.id },
        orderBy: { timestamp: 'desc' },
        take: 6
      });
      const chatHistory = historyRaw.reverse().map(m => ({ role: m.role, content: m.body }));

      await prisma.botMessage.create({
        data: { conversationId: conversation.id, role: 'user', body }
      });
      
      console.log("Passing message to AI Handler...");
      const aiReply = await processAndReply(userId, customerPhone, body, pushName, chatHistory);
      
      if (aiReply) {
        let savedBody = "[Multimedia Message]";
        
        if (aiReply.texts && aiReply.texts.length > 0) {
          for (const msg of aiReply.texts) {
            await sock.sendMessage(rawJid, { text: msg });
          }
          savedBody = aiReply.texts.join('\n\n');
        } else if (aiReply.text) {
          await sock.sendMessage(rawJid, { text: aiReply.text });
          savedBody = aiReply.text;
        }
        
        if (aiReply.intent === 'CATALOGUE_REQ') {
          try {
            const pdfBuffer = await generateCataloguePDF(userId);
            if (pdfBuffer) {
              await sock.sendMessage(rawJid, { 
                document: pdfBuffer, 
                mimetype: 'application/pdf', 
                fileName: 'Our_Catalogue.pdf' 
              });
            } else {
              await sock.sendMessage(rawJid, { text: "We don't have a catalogue set up yet." });
            }
          } catch (e) {
            console.error("Failed to send PDF", e);
          }
        }

        await prisma.botMessage.create({
          data: {
            conversationId: conversation.id,
            role: 'assistant',
            body: savedBody
          }
        });
      }
    } catch (error) {
      console.error('Failed to handle incoming text:', error);
    } finally {
      this.processing.delete(rawJid);
    }
  }

  async disconnect(userId) {
    const sock = this.sessions.get(userId);
    if (sock) {
      sock.logout();
      this.sessions.delete(userId);
    }
    this.qrCodes.delete(userId);
    await prisma.whatsAppSession.update({
      where: { userId },
      data: { status: 'DISCONNECTED', data: null }
    });
  }
}

// Attach to global to survive Next.js HMR
if (!global.whatsappManager) {
  global.whatsappManager = new WhatsAppManager();
}

export const whatsappManager = global.whatsappManager;
