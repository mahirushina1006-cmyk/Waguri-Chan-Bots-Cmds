const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "profile2",
    aliases: ["pp2", "dp2", "pfp2"],
    version: "1.0.3",
    author: "E'wr Sajib",
    countDown: 5,
    role: 0,
    shortDescription: "Get user profile picture and cover photo using new Vercel API",
    category: "user",
    guide: {
      en: "{pn} [@mention | reply | user ID | leave blank]"
    }
  },

  onStart: async function ({ message, event, api, usersData, args }) {
    await this.processProfile({ message, event, api, usersData, args });
  },

  onChat: async function ({ message, event, api, usersData }) {
    if (!event.body) return;
    const args = event.body.trim().split(/\s+/);
    const commandName = args[0].toLowerCase();
    const validCommands = ["profile2", "pp2", "dp2", "pfp2"];

    // Trigger command without prefix
    if (validCommands.includes(commandName)) {
      const commandArgs = args.slice(1);
      await this.processProfile({ message, event, api, usersData, args: commandArgs });
    }
  },

  processProfile: async function ({ message, event, api, usersData, args }) {
    try {
      let targetID;

      // Handle mention, reply, UID argument, or self
      if (Object.keys(event.mentions).length > 0) {
        targetID = Object.keys(event.mentions)[0];
      } else if (event.messageReply && event.messageReply.senderID) {
        targetID = event.messageReply.senderID;
      } else if (args && args[0] && !isNaN(args[0])) {
        targetID = args[0];
      } else {
        targetID = event.senderID;
      }

      api.setMessageReaction("🖼️", event.messageID);

      const userName = await usersData.getName(targetID) || "User";
      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);

      const avatarPath = path.join(cacheDir, `avatar_${targetID}_${Date.now()}.png`);
      const coverPath = path.join(cacheDir, `cover_${targetID}_${Date.now()}.png`);

      const attachments = [];

      // Helper function to safely fetch image buffers with user-agent
      const fetchBuffer = async (url) => {
        const res = await axios.get(url, {
          responseType: "arraybuffer",
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
          }
        });
        return Buffer.from(res.data);
      };

      // 1. Fetch Profile Picture using the new Vercel API with fallback to Graph API
      const avatarEndpoints = [
        `https://waguri-chan-cover-api.vercel.app/avatar/${targetID}?size=1000`,
        `https://graph.facebook.com/${targetID}/picture?height=1000&width=1000&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`
      ];

      let avatarBuffer = null;
      for (const endpoint of avatarEndpoints) {
        try {
          avatarBuffer = await fetchBuffer(endpoint);
          if (avatarBuffer && avatarBuffer.length > 0) break;
        } catch (err) {
          // Try next endpoint
        }
      }

      if (avatarBuffer) {
        await fs.writeFile(avatarPath, avatarBuffer);
        attachments.push(fs.createReadStream(avatarPath));
      }

      // 2. Fetch Cover Photo (Trying Vercel Cover route first, then Graph API fallback)
      const coverEndpoints = [
        `https://waguri-chan-cover-api.vercel.app/cover/${targetID}`,
        `https://waguri-chan-cover-api.vercel.app/cover?uid=${targetID}`
      ];

      let coverBuffer = null;
      for (const endpoint of coverEndpoints) {
        try {
          coverBuffer = await fetchBuffer(endpoint);
          if (coverBuffer && coverBuffer.length > 0) break;
        } catch (err) {
          // Try next cover endpoint
        }
      }

      // If Vercel cover routes fail, fetch via Facebook Graph API
      if (!coverBuffer) {
        try {
          const ACCESS_TOKEN = "6628568379|c1e620fa708a1d5696fb991c1bde5662";
          const coverApiUrl = `https://graph.facebook.com/${targetID}?fields=cover&access_token=${ACCESS_TOKEN}`;
          const coverRes = await axios.get(coverApiUrl);

          if (coverRes.data && coverRes.data.cover && coverRes.data.cover.source) {
            coverBuffer = await fetchBuffer(coverRes.data.cover.source);
          }
        } catch (err) {
          // Cover photo might be missing or restricted
        }
      }

      if (coverBuffer && coverBuffer.length > 0) {
        await fs.writeFile(coverPath, coverBuffer);
        attachments.push(fs.createReadStream(coverPath));
      }

      if (attachments.length === 0) {
        return message.reply("❌ Unable to retrieve profile assets for this user.");
      }

      const hasCover = attachments.length > 1;
      const replyText = `👤 Name: ${userName}\n🆔 ID: ${targetID}\n\n🖼️ Media: ${hasCover ? "Profile Picture & Cover Photo" : "Profile Picture"}`;

      await message.reply({
        body: replyText,
        mentions: [{ tag: userName, id: targetID }],
        attachment: attachments
      });

      // Cleanup cached files after sending
      setTimeout(() => {
        if (fs.existsSync(avatarPath)) fs.unlinkSync(avatarPath);
        if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
      }, 15000);

    } catch (error) {
      console.error("Profile2 execution runtime failure:", error);
      return message.reply("❌ An error occurred while processing the profile command.");
    }
  }
};
