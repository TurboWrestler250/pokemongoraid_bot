import { dataPokemon } from '../utils/dataPokemon.js';
import { getTimestamp } from "../utils/timestamp.js";

export function infoCommand(bot) {
    bot.command("info", async (ctx) => {
        const args = ctx.match?.split(" ") || [];

        if (args.length !== 1) return ctx.reply("Uso: /raid [pokemon]");

        try {
            const pokemon = await dataPokemon(args[0]);
            const types = formatPokemonTypes(pokemon.types);
                                        
            await ctx.reply(`
\*${pokemon.name.charAt(0).toUpperCase()+pokemon.name.slice(1)}\*
Pokedex ID: #${pokemon.id}
Types: ${types}

[link al database](${`https://db.pokemongohub.net/pokemon/${pokemon.id}`})
                `.trim(), {
                    parse_mode: "markdown"
                });
        } catch (err) {
            console.error(getTimestamp(), "Error in infoCommand:", err);
            await ctx.reply("❌ Pokémon non trovato.");
        }

        function formatPokemonTypes(types) {
            const pokemonTypes = {
                normal: "⚪Normale",
                fire: "🔥Fuoco",
                water: "💧Acqua",
                grass: "🌿Erba",
                electric: "⚡Elettro",
                ice: "❄️Ghiaccio",
                fighting: "👊Lotta",
                poison: "☠️Veleno",
                ground: "⛰️Terra",
                flying: "🪁Volante",
                psychic: "🔮Psico",
                bug: "🐛Coleottero",
                rock: "🗿Roccia",
                ghost: "👻Spettro",
                dragon: "🐉Drago",
                dark: "🌑Buio",
                steel: "⚙️Acciaio",
                fairy: "🧚Folletto"
            };

            return types
                .sort((a, b) => a.slot - b.slot)
                .map(type => pokemonTypes[type.type.name] ?? type.type.name)
                .join(" / ");
        }
    });
}