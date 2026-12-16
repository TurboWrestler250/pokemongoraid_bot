import { raids } from '../commands/raid.js';

import { getTimestamp } from "../utils/timestamp.js";

export function deleteCommand(bot) {
    bot.command("delete", async (ctx) => {
        const args = ctx.match?.trim().split(" ") || [];
        let raid;
        
        console.log(getTimestamp(), "Raid presenti:", raids.map(r => ({
            id: r.getId(),
            messageId: r.getIdMessagge()
        })));
        console.log(getTimestamp(), "Comando delete ricevuto con args:", args);

        // Modalità 1: eliminazione rispondendo al messaggio
        if (args && args[0].length === 0 && ctx.message?.reply_to_message) {
            const messageId = ctx.message.reply_to_message.message_id;

            raid = raids.find(r => r.getIdMessagge() === messageId);
        }

        // Modalità 2: eliminazione tramite ID
        else if (args && args.length === 1 && /^\d+$/.test(args)) {
            const raidId = Number(args[0]);
            raid = raids.find(r => r.getId() === raidId);
        }

        // Altre modalità di eliminazione possono essere aggiunte qui
        else if (args.length > 1 || !/^\d+$/.test(args[0])) {
            return ctx.reply("Uso: /delete [ID del raid] oppure rispondi al messaggio del raid.");
        }

        if (!raid) {
            return ctx.reply("Raid non trovato!");
        }

        const raidId = raid.getId();

        // Prova a cancellare il messaggio del raid
        try {
            await ctx.api.deleteMessage(
                ctx.chat.id,
                raid.getIdMessagge()
            );
        } catch (err) {
            console.error(getTimestamp(), "Errore cancellazione messaggio:", err);
            return ctx.reply("Errore durante la cancellazione del messaggio: ", (err.description || err.message));
        }

        raids.splice(raids.indexOf(raid), 1);
        return ctx.reply(`Raid ${raidId} eliminato con successo.`);
    });
}