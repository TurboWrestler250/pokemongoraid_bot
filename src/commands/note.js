import { formatRaid } from "../utils/formatRaid.js";
import { raids } from './raid.js';
import { raidKeyboard } from "../utils/keyboards.js";

import { getTimestamp } from "../utils/timestamp.js";

export function noteCommand(bot) {
    bot.command("note", async (ctx) => {
        // Recupera le informazioni della chat
        const chat = await ctx.api.getChat(ctx.chat.id);

        // Recupera l'ultimo messaggio fissato
        const pinnedMessage = chat.pinned_message;

        if (!pinnedMessage) {
            return ctx.reply("❌ Non ci sono messaggi fissati nella chat.");
        }

        // Recupera il message_id del messaggio fissato
        const message_id = pinnedMessage.message_id;

        const newNote = ctx.match?.trim();
        if (!newNote) {
            return ctx.reply("❌ Devi fornire il nuovo testo per le note.");
        }

        // // Trova il raid corrispondente al messaggio reply
        // const raidEntry = Array.from(raids.values()).find(r => raidMessageMap.get(r.id) === message_id);
        // console.log(getTimestamp(), raidEntry);

        // if (!raidEntry) {
        //     return ctx.reply("❌ Questo messaggio non è un raid valido.", {
        //         reply_to_message_id: ctx.message?.message_id
        //     });
        // }

        // // Recupera il raidId corrispondente al messaggio
        // const raidId = Array.from(raidMessageMap.entries()).find(([key, value]) => value === message_id)?.[0];

        // if (!raidId) {
        // 	return ctx.reply("❌ Non ho trovato l'ID del raid associato.", {
        // 		reply_to_message_id: ctx.message?.message_id
        // 	});
        // }

        // Ricerca del Raid (Usando il getter)
        const raid = raids.find(r => r.getIdMessagge() === message_id);

        if (!raid) {
            return ctx.reply("❌ Non ho trovato un raid associato al messaggio fissato.");
        }

        // Aggiorna le note
        raid.setNotes(newNote);

        // Rigenera il testo del raid
        const updatedText = await formatRaid(raid);

        try {
            // Aggiorna il messaggio originale
            await ctx.api.editMessageText(
                ctx.chat.id,
                message_id,
                updatedText,
                {
                    reply_markup: raidKeyboard(raid.getId()),
                    parse_mode: "Markdown",
                    disable_web_page_preview: true
                }
            );

            // Conferma all'utente
            await ctx.reply("✅ Note aggiornate con successo!");
        } catch (error) {
            console.error(getTimestamp(), "Error updating raid notes:", error);
            await ctx.reply("❌ Impossibile aggiornare le note del raid.");
        }
    });
}

function escapeMarkdownV2(text/*: string*/)/*: string*/ {
    return text.replace(/[-[\]{}()*+?.,\\^$|#\s!]/g, '\\$&');
}