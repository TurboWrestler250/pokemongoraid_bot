import { formatRaid } from "../utils/formatRaid.js";
import { pinMessage } from "../utils/pinMessage.js";
import { raidKeyboard } from "../utils/keyboards.js";

import { raids } from '../commands/raid.js';

const refreshCooldown = new Map(); // userId -> timestamp ultimo uso

export function callback(bot) {
    bot.on("callback_query:data", async (ctx) => {
        const [action, raidId, icon] = ctx.callbackQuery.data.split(":");
        if (!raidId) return ctx.answerCallbackQuery("RaidId non trovato!");

        const raid = raids.find(r => r.getId() === Number(raidId));

        console.log(ctx.callbackQuery.data, raid.getId());

        if (!raid) {
            console.log(`Raid non trovato per ID: ${raidId} e message_id: ${raid.getId()}`);
            return ctx.answerCallbackQuery("Raid non trovato!");
        }

        const userId = ctx.from.id;
        const name = ctx.from.first_name;
        const username = ctx.from.username;

        if (action === "join") {
            handleJoin(raid, userId, name, username, icon);
            return sendUpdateMessage(raidId, ctx, raid);

        } else if (action === "leave") {
            handleLeave(raid, userId, icon, ctx);
            return sendUpdateMessage(raidId, ctx, raid);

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

            return sendUpdateMessage(raidId, ctx, raid);
        }
    })
};

function handleJoin(raid, userId, name, username, icon) {
    // Usa il metodo findPlayer della classe Raid
    let players = raid.findPlayer(userId);

    if (!players) {
        // Aggiungi un nuovo player usando il metodo addPlayer
        raid.addPlayer({ userId, name, username, icon, count: 1 });
    } else {
        // Aggiorna il player esistente
        if (players.icon === icon) {
            raid.updatePlayer(userId, { count: players.count + 1 });
        } else {
            raid.updatePlayer(userId, { icon, count: players.count + 1 });
        }
    }
}

function handleLeave(raid,  userId, icon, ctx) {
    // Usa il metodo findPlayer della classe Raid
    const players = raid.findPlayer(userId);

    if (!players) {
        return [icon, 0];
    }


    if (players.count > 1) {
        // Decrementa il contatore
        raid.updatePlayer(userId, { count: players.count - 1 });
    } else if (players.count === 1 && players.icon !== icon) {
            // Aggiorna l'icona del giocatore
            raid.updatePlayer(userId, { icon });
    } else {
        return ctx.answerCallbackQuery({ 
            text: "Non sei iscritto a questo raid.",
            show_alert: true
        });
    }

    return [icon, players.count];
}

async function sendUpdateMessage(raidId, ctx, raid) {
    try {
        // Invia il nuovo messaggio aggiornato
        const newMessage = await ctx.reply(await formatRaid(raid), {
            reply_markup: raidKeyboard(raidId),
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
        console.error("Errore durante il refresh:", err);

        return ctx.answerCallbackQuery({
            text: "❌ Errore durante l'aggiornamento del raid.",
            show_alert: true
        });
    }
}