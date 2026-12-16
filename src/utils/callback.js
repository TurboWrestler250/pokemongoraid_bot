import { formatRaid } from "../utils/formatRaid.js";
import { pinMessage } from "../utils/pinMessage.js";
import { raidKeyboard } from "../utils/keyboards.js";

import { raids } from '../commands/raid.js';

import { getTimestamp } from "../utils/timestamp.js";

const refreshCooldown = new Map(); // userId -> timestamp ultimo uso

export function callback(bot) {
    bot.on("callback_query:data", async (ctx) => {
        const [action, raidId, icon] = ctx.callbackQuery.data.split(":");
        if (!raidId) return ctx.answerCallbackQuery("RaidId non trovato!");

        const raid = raids.find(r => r.getId() === Number(raidId));

        // Controlla se il raid esiste ancora
        // avvio il codice, creo un raid, stop il progetto, riavvio, schiaccio un pulsante inline e genera errore
        if (!raid) {
            console.log(getTimestamp(), `Raid non trovato per ID: ${raidId}`);
            return ctx.answerCallbackQuery({
                text: "❌ Questo raid non è più disponibile.",
                show_alert: true
            });
        }

        console.log(getTimestamp(), ctx.callbackQuery.data, raid.getId());

        const userId = ctx.from.id;
        const name = ctx.from.first_name;
        const username = ctx.from.username;

        if (action === "join") {
            return handleJoin(raid, userId, name, username, icon, ctx);

        } else if (action === "leave") {
            return handleLeave(raid, userId, name, username, icon, ctx);

        } else if (action === "refresh") {
            const now = Date.now();
            const lastUse = refreshCooldown.get(userId) || 0;

            // 15 secondi di attesa
            if (now - lastUse < 15000) {
                const remaining = Math.ceil((15000 - (now - lastUse)) / 1000);
                return ctx.answerCallbackQuery({
                    text: `⏳ Puoi aggiornare di nuovo tra ${remaining} secondi.`,
                    show_alert: true
                });
            }

            // Salva il nuovo timestamp
            refreshCooldown.set(userId, now);

            return sendUpdateMessage(ctx, raid);
        }
    })
};

function handleJoin(raid, userId, name, username, icon, ctx) {
    // Usa il metodo findPlayer della classe Raid
    const players = raid.findPlayer(userId);

    if (!players) {
        // Aggiungi un nuovo player usando il metodo addPlayer
        raid.addPlayer({ userId, name, username, icon, count: 1 });
        return sendUpdateMessage(ctx, raid);
    } else {
        // Aggiorna il player esistente
        if (players.icon === icon) {
            raid.updatePlayer(userId, { count: players.count + 1 });
            return updateMessage(ctx, raid);
        } else {
            raid.updatePlayer(userId, { icon, count: players.count });
            return updateMessage(ctx, raid);
        }
    }
}

function handleLeave(raid, userId, name, username, icon, ctx) {
    // Usa il metodo findPlayer della classe Raid
    const players = raid.findPlayer(userId);

    if (!players) {
        // Aggiungi un nuovo player usando il metodo addPlayer
        raid.addPlayer({ userId, name, username, icon, count: 1 });
        return sendUpdateMessage(ctx, raid);
    } else if (players.count > 1) {
        // Decrementa il contatore
        raid.updatePlayer(userId, { count: players.count - 1 });
        return updateMessage(ctx, raid);
    } else if (players.count === 1 && players.icon !== icon) {
        // Aggiorna l'icona del giocatore
        raid.updatePlayer(userId, { icon });
        return updateMessage(ctx, raid);
    } else {
        return ctx.answerCallbackQuery({ 
            text: "Non sei iscritto a questo raid.",
            show_alert: true
        });
    }
}

// solo modifica il messaggio raid
async function updateMessage(ctx, raid) {
    try {
        // Invia il nuovo messaggio aggiornato
        const newMessage = await ctx.api.editMessageText(
            ctx.chat.id,
            raid.getIdMessagge(),
            await formatRaid(raid),
            {
                reply_markup: raidKeyboard(raid.getId()),
                parse_mode: "Markdown",
                disable_web_page_preview: true,
            }
            );

        return ctx.answerCallbackQuery({
            text: "🔄 Raid aggiornato!"
        });

    } catch (err) {
        console.error(getTimestamp(), "Errore durante il refresh:", err);

        return ctx.answerCallbackQuery({
            text: "❌ Errore durante l'aggiornamento del raid.",
            show_alert: true
        });
    }
}

// modifica e invio il nuovo messaggio raid aggiornato
async function sendUpdateMessage(ctx, raid) {
    try {
        // Invia il nuovo messaggio aggiornato
        const newMessage = await ctx.reply(await formatRaid(raid), {
            reply_markup: raidKeyboard(raid.getId()),
            parse_mode: "Markdown",
            disable_web_page_preview: true
        });

        // Aggiorna l'ID del messaggio associato al raid
        raid.setIdMessage(newMessage.message_id);

        // Cancella il messaggio raid originale
        await ctx.deleteMessage();

        // Fissa nuovamente il messaggio
        await pinMessage(ctx, newMessage.message_id);

        return ctx.answerCallbackQuery({
            text: "🔄 Raid aggiornato!"
        });

    } catch (err) {
        console.error(getTimestamp(), "Errore durante il refresh:", err);

        return ctx.answerCallbackQuery({
            text: "❌ Errore durante l'aggiornamento del raid.",
            show_alert: true
        });
    }
}