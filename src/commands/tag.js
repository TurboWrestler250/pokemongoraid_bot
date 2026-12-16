import { raids } from '../commands/raid.js';

import { getTimestamp } from "../utils/timestamp.js";

export function tagCommand(bot) {
    bot.command("tag", async (ctx) => {
        const flag = true;
        // // Controlla che il comando sia in risposta a un messaggio
        // console.assert(flag, ctx.message.reply_to_message);
        // if (!ctx.message?.reply_to_message) {
        //     return ctx.reply("❌ Devi rispondere a un messaggio di raid con /tag.");
        // }

        // Recupera le informazioni della chat
        const chat = await ctx.api.getChat(ctx.chat.id);

        // Recupera l'ultimo messaggio fissato
        const pinnedMessage = chat.pinned_message;

        if (!pinnedMessage) {
            return ctx.reply("❌ Non ci sono messaggi fissati nella chat.");
        }

        // Recupera il message_id del messaggio fissato
        const message_id = pinnedMessage.message_id;

        // Ricerca del Raid (Usando il getter)
        const raid = raids.find(r => r.getIdMessagge() === message_id);
        

        if (!raid) {
            console.log(getTimestamp(), `❌ Tentativo di tag su message_id: ${message_id}`);
            console.log(
                getTimestamp(),
                "ID Messaggio dei raid in memoria:",
                raids.map(r => r.getIdMessagge())
            );
            return ctx.reply("❌ L'ultimo messaggio fissato non è un raid valido.");
        }

        // Generazione dei Tag (Usa il getter e filtra)
        const usernames = raid.getPlayers()
            // Filtra solo quelli che hanno un username valido per il tag (@)
            .filter(p => p.username)
            // Mappa al formato @username e unisce con spazio
            .map(p => `@${p.username}`) 
            .join(' '); 

        if (!usernames) {
            // Se non ci sono utenti taggabili
            return ctx.reply("Non ci sono utenti con un username Telegram nel raid da taggare.");
        }

        // Prendi il corpo del testo come parametro
        const tagText = ctx.match?.trim();
        console.assert(flag, tagText);

        if (!tagText) {
            return ctx.reply("❌ Devi specificare il testo da inviare.");
        }

        // Risposta finale
        await ctx.reply(`${tagText}\n\n${usernames}`);
    });
}