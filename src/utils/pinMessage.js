import { getTimestamp } from "../utils/timestamp.js";

export async function pinMessage(ctx, messageId) {
  const warning =
    `Non ho i permessi per fissare questo messaggio ${messageId} nella chat. È possibile modificare questo valore nella lista permessi`;

  try {
    // Nelle chat private non serve essere amministratori
    if (ctx.chat.type !== "private") {
      const member = await ctx.getChatMember(ctx.me.id);

      // Verifica che il bot sia amministratore
      if (member.status !== "administrator" && member.status !== "creator") {
        await ctx.reply(warning);
        return false;
      }

      // Il proprietario dispone di tutti i permessi
      if (member.status !== "creator") {
        // Nei supergruppi e nei canali verifica il permesso specifico
        if (
          (ctx.chat.type === "supergroup" || ctx.chat.type === "channel") &&
          member.can_pin_messages !== true
        ) {
          await ctx.reply(warning);
          return false;
        }
      }
    }

    // Tenta di fissare il messaggio
    await ctx.pinChatMessage(messageId);

    return true;

  } catch (err) {
    console.error(getTimestamp(), `Errore durante il pin del messaggio ${messageId}:`, err);

    await ctx.reply(warning);
    return false;
  }
}
