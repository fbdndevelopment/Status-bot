const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const commands = [

  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check server status'),

  new SlashCommandBuilder()
    .setName('players')
    .setDescription('View current player count'),

  new SlashCommandBuilder()
    .setName('restart')
    .setDescription('Send restart announcement')

].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {

    console.log("🔄 Resetting commands...");

    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: [] }
    );

    console.log("✅ Old commands cleared");

    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );

    console.log("✅ New commands registered");

  } catch (err) {
    console.error(err);
  }
})();
