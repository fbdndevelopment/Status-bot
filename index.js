const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  AttachmentBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const axios = require("axios");

const TOKEN = process.env.TOKEN;

// ===== SERVER SETTINGS =====
const SERVER_IP = "COMING SOON!"; // example: 123.456.78.90:30120
const CFX_CONNECT = "https://cfx.re/join/XXXXX"; // put real join code
const DISCORD_LINK = "https://discord.gg/qpxYHyg5XR";
const TEBEX_STORE = "forbidden-london-rp.tebex.io"; // 🔥 PUT YOUR TEBEX LINK HERE

// ===== CLIENT =====
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});


// ===== READY EVENT =====
client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  const commands = [
    new SlashCommandBuilder()
      .setName("status")
      .setDescription("Check Forbidden London server status")
      .toJSON()
  ];

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {

    console.log("🗑 Clearing old commands...");

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: [] }
    );

    console.log("✅ Old commands cleared");

    console.log("📌 Registering new command...");

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log("✅ Slash command ready");

  } catch (err) {
    console.error(err);
  }
});


// ===== SLASH COMMAND =====
client.on("interactionCreate", async interaction => {

  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "status") return;

  await interaction.deferReply();

  try {

    let players = "0/0";
    let statusText = "🔴 Offline";

    try {

      const playersRes = await axios.get(
        `http://${SERVER_IP}/players.json`,
        { timeout: 8000 }
      );

      const infoRes = await axios.get(
        `http://${SERVER_IP}/info.json`,
        { timeout: 8000 }
      );

      const maxPlayers = infoRes.data.vars?.sv_maxClients || 110;

      players = `${playersRes.data.length}/${maxPlayers}`;
      statusText = "🟢 Online";

    } catch (error) {

      console.log("FiveM fetch error:", error.message);
      statusText = "🔴 Offline";

    }

    const color = statusText.includes("Online")
      ? "#0ea5ff"
      : "#ff2b2b";

    const logo = new AttachmentBuilder("./forbidden-logo.png");
    const banner = new AttachmentBuilder("./forbidden-banner.png");

    const embed = new EmbedBuilder()
      .setColor(color)
      .setAuthor({
        name: "Forbidden London RP",
        iconURL: "attachment://forbidden-logo.png"
      })
      .setDescription("**London’s Most Immersive Roleplay Experience**")
      .addFields(
        {
          name: "📊 STATUS",
          value: `\`\`\`${statusText}\`\`\``
        },
        {
          name: "👥 PLAYERS",
          value: `\`\`\`${players}\`\`\``
        },
        {
          name: "🎮 F8 CONNECT",
          value: `\`\`\`connect ${SERVER_IP}\`\`\``
        },
        {
          name: "⏱️ UPTIME",
          value: `\`\`\`Server Monitoring Active\`\`\``
        }
      )
      .setImage("attachment://forbidden-banner.png")
      .setFooter({
        text: "Forbidden London RP • Server Status"
      })
      .setTimestamp();

    // ===== BUTTONS =====
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("🚀 Connect")
        .setStyle(ButtonStyle.Link)
        .setURL(CFX_CONNECT),

      new ButtonBuilder()
        .setLabel("🛒 Store")
        .setStyle(ButtonStyle.Link)
        .setURL(TEBEX_STORE),

      new ButtonBuilder()
        .setLabel("💬 Discord")
        .setStyle(ButtonStyle.Link)
        .setURL(DISCORD_LINK)
    );

    await interaction.editReply({
      embeds: [embed],
      files: [logo, banner],
      components: [row]
    });

  } catch (err) {
    console.log(err);
    await interaction.editReply("❌ Error fetching server data.");
  }

});

client.login(TOKEN);
