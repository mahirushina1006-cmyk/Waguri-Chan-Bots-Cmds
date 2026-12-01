/**
 * scripts/cmds/uptime.js  (Discord version)
 * Show bot uptime, ping and system stats
 */

const os = require("os");
const { EmbedBuilder } = require("discord.js");

function formatTime(totalSeconds) {
  totalSeconds = Math.floor(totalSeconds);
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}

module.exports = {
  config: {
    name: "uptime",
    aliases: ["up", "runtime"],
    version: "1.0.0",
    author: "Sajib",
    role: 0,
    countDown: 5,
    category: "system",
    shortDescription: { en: "Show bot uptime and stats" },
    guide: { en: "{p}{n}" }
  },

  onStart: async function ({ event, message }) {
    const msg = message || event;
    const client = msg.client;

    try {
      const sent = Date.now();
      const botUptime = formatTime(process.uptime());
      const sysUptime = formatTime(os.uptime());

      const mem = process.memoryUsage();
      const usedMB = (mem.rss / 1024 / 1024).toFixed(1);
      const totalGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);

      const wsPing = client?.ws?.ping >= 0 ? `${Math.round(client.ws.ping)}ms` : "N/A";
      const servers = client?.guilds?.cache?.size ?? "N/A";
      const users = client?.users?.cache?.size ?? "N/A";

      const embed = new EmbedBuilder()
        .setTitle("⏱️ Bot Uptime")
        .setColor(0x57f287)
        .addFields(
          { name: "🤖 Bot Uptime", value: botUptime, inline: true },
          { name: "🖥️ System Uptime", value: sysUptime, inline: true },
          { name: "📡 WebSocket Ping", value: wsPing, inline: true },
          { name: "💾 Memory (RSS)", value: `${usedMB} MB / ${totalGB} GB`, inline: true },
          { name: "🌐 Servers", value: String(servers), inline: true },
          { name: "👥 Cached Users", value: String(users), inline: true },
          { name: "⚙️ Node.js", value: process.version, inline: true },
          { name: "💻 Platform", value: `${os.platform()} (${os.arch()})`, inline: true }
        )
        .setFooter({ text: `Requested by ${msg.author?.username || "user"}` })
        .setTimestamp();

      const reply = await msg.reply({ embeds: [embed] });

      // Add API latency (message round-trip) after sending
      try {
        const roundTrip = Date.now() - sent;
        embed.addFields({ name: "⚡ Response Time", value: `${roundTrip}ms`, inline: true });
        await reply.edit({ embeds: [embed] });
      } catch (_) {}

      return reply;
    } catch (error) {
      console.error("[UPTIME] Error:", error);
      return msg.reply("❌ Failed to fetch uptime info.");
    }
  }
};