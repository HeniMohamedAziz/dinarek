// Telegram Bot API integration for Dinarek

import { Storage } from './storage';
import { formatCurrency } from './helpers';

const TELEGRAM_STORAGE_KEYS = {
  TOKEN: 'dinarek_tg_token',
  CHAT_ID: 'dinarek_tg_chat_id',
  AUTO_BACKUP: 'dinarek_tg_auto_backup',
  LAST_FILE_ID: 'dinarek_tg_last_file_id'
};

export const TelegramService = {
  getConfig() {
    return {
      token: Storage.get(TELEGRAM_STORAGE_KEYS.TOKEN, ''),
      chatId: Storage.get(TELEGRAM_STORAGE_KEYS.CHAT_ID, ''),
      autoBackup: Storage.get(TELEGRAM_STORAGE_KEYS.AUTO_BACKUP, false)
    };
  },

  saveConfig(token, chatId, autoBackup = false) {
    if (token !== undefined) Storage.set(TELEGRAM_STORAGE_KEYS.TOKEN, String(token || '').trim());
    if (chatId !== undefined) Storage.set(TELEGRAM_STORAGE_KEYS.CHAT_ID, String(chatId || '').trim());
    if (autoBackup !== undefined) Storage.set(TELEGRAM_STORAGE_KEYS.AUTO_BACKUP, Boolean(autoBackup));
  },

  isConfigured() {
    const { token, chatId } = this.getConfig();
    return Boolean(token && chatId);
  },

  // Test connection by sending a ping message
  async testConnection(token, chatId) {
    try {
      const cleanToken = (token || '').trim();
      const cleanChatId = (chatId || '').trim();
      if (!cleanToken || !cleanChatId) {
        return { success: false, error: 'Token and Chat ID are required' };
      }

      const url = `https://api.telegram.org/bot${cleanToken}/sendMessage`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: cleanChatId,
          text: '🟢 *Dinarek Connected Successfully!*\n\nYour personal budget tracker is now linked to this Telegram chat. Backups and financial reports will appear here.',
          parse_mode: 'Markdown'
        })
      });
      const data = await res.json();
      if (!data.ok) {
        return { success: false, error: data.description || 'Failed to send message' };
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Network error connecting to Telegram' };
    }
  },

  // Send formatted summary + JSON backup file, and auto-pin it
  async sendBackup(metrics = null, currency = 'TND') {
    const { token, chatId } = this.getConfig();
    if (!token || !chatId) {
      return { success: false, error: 'Telegram Bot Token and Chat ID are required.' };
    }

    const cleanToken = token.trim();
    const cleanChatId = chatId.trim();

    try {
      const backupJson = Storage.exportAllData();
      const now = new Date().toLocaleString();

      // Build Markdown report summary
      let reportText = `💰 *DINAREK FINANCIAL REPORT & BACKUP*\n`;
      reportText += `📅 _${now}_\n\n`;

      if (metrics) {
        const { income, expense, netBalance, savingsRate } = metrics;
        reportText += `📈 *Money Entering:* ${formatCurrency(income, currency)}\n`;
        reportText += `📉 *Money Going Back:* ${formatCurrency(expense, currency)}\n`;
        reportText += `💵 *Net Available:* ${formatCurrency(netBalance, currency)}\n`;
        reportText += `🛡️ *Savings Rate:* ${savingsRate}%\n\n`;
      }

      reportText += `💾 Attached below is your JSON backup file. Pin this message in chat or keep it to restore anytime.`;

      // Upload JSON backup as document
      const blob = new Blob([backupJson], { type: 'application/json' });
      const formData = new FormData();
      formData.append('chat_id', cleanChatId);
      formData.append('caption', reportText);
      formData.append('parse_mode', 'Markdown');
      formData.append('document', blob, `dinarek-backup-${new Date().toISOString().split('T')[0]}.json`);

      const docUrl = `https://api.telegram.org/bot${cleanToken}/sendDocument`;
      const res = await fetch(docUrl, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      let sentMessageId = null;
      let sentFileId = null;

      if (!data.ok) {
        // Fallback: If document upload failed, send as text message
        const fallbackUrl = `https://api.telegram.org/bot${cleanToken}/sendMessage`;
        const textRes = await fetch(fallbackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: cleanChatId,
            text: `${reportText}\n\n*DATA BACKUP:*\n\`\`\`json\n${backupJson}\n\`\`\``,
            parse_mode: 'Markdown'
          })
        });
        const textData = await textRes.json();
        if (!textData.ok) {
          return { success: false, error: data.description || textData.description };
        }
        sentMessageId = textData.result?.message_id;
      } else {
        sentMessageId = data.result?.message_id;
        sentFileId = data.result?.document?.file_id;
      }

      // Cache file ID locally
      if (sentFileId) {
        Storage.set(TELEGRAM_STORAGE_KEYS.LAST_FILE_ID, sentFileId);
      }

      // Auto-pin this backup in Telegram so any device can restore it instantly via getChat
      if (sentMessageId) {
        try {
          const pinUrl = `https://api.telegram.org/bot${cleanToken}/pinChatMessage`;
          await fetch(pinUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: cleanChatId,
              message_id: sentMessageId,
              disable_notification: true
            })
          });
        } catch (pinErr) {
          console.warn('Auto-pin backup error:', pinErr);
        }
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // Pull latest backup from Telegram (Checks Pinned Message, Recent Updates, or Cached File)
  async fetchLatestBackup(overrideToken = null, overrideChatId = null) {
    const config = this.getConfig();
    const token = (overrideToken || config.token || '').trim();
    const chatId = (overrideChatId || config.chatId || '').trim();

    if (!token || !chatId) {
      return { success: false, error: 'Telegram Bot Token and Chat ID are required.' };
    }

    const cleanToken = token.trim();
    const cleanChatId = chatId.trim();
    const targetChatId = cleanChatId.replace(/^@/, '');

    const downloadAndImportFile = async (fileId) => {
      try {
        const fileMetaRes = await fetch(`https://api.telegram.org/bot${cleanToken}/getFile?file_id=${encodeURIComponent(fileId)}`);
        const fileMetaData = await fileMetaRes.json();
        if (!fileMetaData.ok || !fileMetaData.result?.file_path) {
          return false;
        }
        const fileDownloadUrl = `https://api.telegram.org/file/bot${cleanToken}/${fileMetaData.result.file_path}`;
        const fileContentRes = await fetch(fileDownloadUrl);
        const contentText = await fileContentRes.text();
        const cleanContent = contentText.trim().replace(/^\uFEFF/, '');
        const importRes = Storage.importAllData(cleanContent);
        return importRes.success;
      } catch (err) {
        console.warn('Error downloading backup file:', err);
        return false;
      }
    };

    const parseAndImportText = (text) => {
      if (!text || typeof text !== 'string') return false;
      const clean = text.trim().replace(/^\uFEFF/, '');
      // 1. Markdown code block
      const codeMatch = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (codeMatch && codeMatch[1]) {
        const res = Storage.importAllData(codeMatch[1].trim());
        if (res.success) return true;
      }
      // 2. Raw JSON between { and }
      const firstBrace = clean.indexOf('{');
      const lastBrace = clean.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        const candidate = clean.slice(firstBrace, lastBrace + 1);
        const res = Storage.importAllData(candidate);
        if (res.success) return true;
      }
      return false;
    };

    // 1. Check pinned message via getChat (works across devices)
    try {
      const getChatUrl = `https://api.telegram.org/bot${cleanToken}/getChat?chat_id=${encodeURIComponent(cleanChatId)}`;
      const chatRes = await fetch(getChatUrl);
      const chatData = await chatRes.json();

      if (chatData.ok && chatData.result?.pinned_message) {
        const pinned = chatData.result.pinned_message;

        if (pinned.document?.file_id) {
          const ok = await downloadAndImportFile(pinned.document.file_id);
          if (ok) return { success: true, source: 'pinned_document' };
        }

        if (pinned.text && parseAndImportText(pinned.text)) {
          return { success: true, source: 'pinned_text' };
        }

        if (pinned.caption && parseAndImportText(pinned.caption)) {
          return { success: true, source: 'pinned_caption' };
        }
      }
    } catch (chatErr) {
      console.warn('getChat strategy check failed:', chatErr);
    }

    // 2. Fall back to recent bot updates via getUpdates
    try {
      const updatesUrl = `https://api.telegram.org/bot${cleanToken}/getUpdates?offset=-50&limit=50`;
      const res = await fetch(updatesUrl);
      const data = await res.json();

      if (data.ok && Array.isArray(data.result)) {
        for (let i = data.result.length - 1; i >= 0; i--) {
          const update = data.result[i];
          const msg = update.message || update.channel_post || update.edited_message;
          if (!msg) continue;

          const msgChatId = String(msg.chat?.id || '').replace(/^@/, '');
          const msgUsername = String(msg.chat?.username || '').toLowerCase();
          const matchesChat = !targetChatId || msgChatId === targetChatId || msgUsername === targetChatId.toLowerCase();
          if (!matchesChat) continue;

          // Check if message has document
          if (msg.document?.file_id) {
            const fileName = msg.document.file_name || '';
            const mimeType = msg.document.mime_type || '';
            const isJsonCandidate =
              /\.json$/i.test(fileName) ||
              mimeType.includes('json') ||
              /dinarek/i.test(fileName) ||
              /backup/i.test(fileName) ||
              /backup/i.test(msg.caption || '');

            if (isJsonCandidate) {
              const ok = await downloadAndImportFile(msg.document.file_id);
              if (ok) return { success: true, source: 'updates_document' };
            }
          }

          // Check if message has text or caption with JSON
          if (msg.text && parseAndImportText(msg.text)) {
            return { success: true, source: 'updates_text' };
          }
          if (msg.caption && parseAndImportText(msg.caption)) {
            return { success: true, source: 'updates_caption' };
          }
        }
      }
    } catch (updatesErr) {
      console.warn('getUpdates strategy check failed:', updatesErr);
    }

    // 3. Fall back to last cached file ID on this device
    const cachedFileId = Storage.get(TELEGRAM_STORAGE_KEYS.LAST_FILE_ID);
    if (cachedFileId) {
      try {
        const ok = await downloadAndImportFile(cachedFileId);
        if (ok) return { success: true, source: 'cached_file_id' };
      } catch (cacheErr) {
        console.warn('cached file download failed:', cacheErr);
      }
    }

    // No backup found
    return {
      success: false,
      error: 'No backup found in your Telegram chat yet.\n\nQuick fix:\n• In your Telegram chat, tap your latest backup message and choose "Pin".\n• Or forward/send the backup .json file to your bot in Telegram.\n• Or tap "Send Backup" above first to upload & auto-pin your data.'
    };
  }
};
