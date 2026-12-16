// Importa le librerie necessarie
import dotenv from 'dotenv';

import { Bot } from "grammy";
// import { Message } from "grammy/types";
// import bosses from './ScrapedDuck/boss-names.json' assert { type: 'json' };
// import ScrapedDuck from 'ScrapedDuck';

export const commands = ["raid", "raids", "info", "tag"];

import { noteCommand } from "./commands/note.js";
import { raidCommand } from "./commands/raid.js";
import { raidsCommand } from "./commands/raids.js";
import { deleteCommand } from "./commands/delete.js";
import { tagCommand } from "./commands/tag.js";
import { infoCommand } from "./commands/info.js";

import { callback } from "./utils/callback.js";
import { readGoogleSheet } from "./utils/gyms.js";
import { listenerCommands } from "./utils/listenerCommands.js";

import { getTimestamp } from "./utils/timestamp.js";

dotenv.config();

// Leggi il JSON
// const rawData = fs.readFileSync('./ScrapedDuck/boss-names.json', 'utf-8');
// const bosses = JSON.parse(rawData);

// Prima di far partire il bot, carica le palestre
await readGoogleSheet();

let bot;
if (process.env.NODE_ENV === "production") {
    bot = new Bot(process.env.BOT_TOKEN_PRODUCTION);
    await bot.api.setWebhook("https://pokemongoraid-bot.on.shiper.app/" + process.env.BOT_TOKEN);
    console.log(getTimestamp(), "Bot avviato in modalità webhook (production)");
} else if (process.env.NODE_ENV === "development") {
    bot = new Bot(process.env.BOT_TOKEN_DEVELOPMENT, { polling: true });
    console.log(getTimestamp(), "Bot avviato in modalità polling (development)");
} else console.log(getTimestamp(), "Errore nell'acquisizione della variabile NODE_ENV");

// const allowedUsers = [471651426];
// const allowedGroups = [-4915341478];
// bot.use(async (ctx, next) => {
//   if (!isProduction) {
//     if (!allowedUsers.includes(ctx.from.id) || !allowedGroups.includes(ctx.chat.id)) return; // filtra
//   }
//   await next(); // passa al prossimo handler (comando, message, ecc.)
// });

// Gestione globale degli errori
bot.catch((err) => {
    console.error(getTimestamp(), "Error while handling update:", err);
});

// COMANDI del bot
await listenerCommands(bot);
raidCommand(bot);
callback(bot);
tagCommand(bot);
noteCommand(bot);
deleteCommand(bot);
// raidsCommand(bot);
infoCommand(bot);

bot.start({ drop_pending_updates: true });
console.log(getTimestamp(), "Bot avviato!");