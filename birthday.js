const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports = {
  config: {
    name: "birthday",
    aliases: ["bday", "hbd"],
    version: "2.1.0",
    author: "E'wr Sajib", Author change korle thapamu //
    countDown: 5,
    role: 0,
    shortDescription: "Generate a futuristic neon birthday card with glowing crown & custom wish",
    category: "love",
    guide: {
      en: "{pn} @mention or reply to a message"
    }
  },

  onStart: async function (context) {
    await this.processBirthdayWish(context);
  },

  onChat: async function (context) {
    const event = context.event;
    if (!event || !event.body) return;

    const bodyLower = event.body.trim().toLowerCase();
    const triggers = ["birthday", "hbd", "bday", "happy birthday"];
    const isTriggered = triggers.some(trig => bodyLower.startsWith(trig));

    if (isTriggered) {
      await this.processBirthdayWish(context);
    }
  },

  processBirthdayWish: async function (context) {
    const api = context.api;
    const event = context.event;
    const message = context.message;
    const usersData = context.usersData;

    const threadID = event.threadID;
    const messageID = event.messageID;
    const senderID = event.senderID;

    try {
      // 1. Identify Target UID dynamically
      let targetID = senderID;
      if (event.mentions && Object.keys(event.mentions).length > 0) {
        targetID = Object.keys(event.mentions)[0];
      } else if (event.type === "message_reply" && event.messageReply) {
        targetID = event.messageReply.senderID;
      }

      api.setMessageReaction("🎂", messageID, () => {}, true);

      // 2. Fetch Actual Facebook Account Names
      let senderName = "Special Friend";
      let targetName = "Birthday Star";

      try {
        if (usersData && usersData.getName) {
          senderName = await usersData.getName(senderID) || senderName;
          targetName = await usersData.getName(targetID) || targetName;
        }
      } catch (e) {
        console.error("Name fetch error from usersData:", e);
      }

      if (senderName === "Special Friend" || targetName === "Birthday Star") {
        try {
          const userInfo = await api.getUserInfo([senderID, targetID]);
          if (userInfo[senderID]?.name) senderName = userInfo[senderID].name;
          if (userInfo[targetID]?.name) targetName = userInfo[targetID].name;
        } catch (err) {
          console.error("API UserInfo fetch error:", err);
        }
      }

      const cleanSender = senderName.replace(/[^a-zA-Z0-9]/g, "");
      const cleanTarget = targetName.replace(/[^a-zA-Z0-9]/g, "");

      // 3. Fetch Avatars from API
      const targetAvatarUrl = `https://waguri-chan-cover-api.vercel.app/avatar/${targetID}?size=1000`;
      const senderAvatarUrl = `https://waguri-chan-cover-api.vercel.app/avatar/${senderID}?size=1000`;

      const targetImg = await loadImage(targetAvatarUrl);
      const senderImg = await loadImage(senderAvatarUrl);

      // 4. Canvas Matrix Setup
      const width = 1000;
      const height = 600;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');

      // Neon Palette Definition
      const neonPink = "#ff007f";
      const neonPurple = "#9d00ff";
      const neonBlue = "#00f0ff";

      // Futuristic Background Gradient
      const bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, "#0d001a");
      bgGradient.addColorStop(0.35, "#2a004f");
      bgGradient.addColorStop(0.7, "#4a005f");
      bgGradient.addColorStop(1, "#001f3f");
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Cyber Grid Background Overlay
      ctx.strokeStyle = "rgba(0, 240, 255, 0.12)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      // Nano Neon Glowing Banana Curve Wave Accents
      ctx.save();
      ctx.shadowColor = neonPink;
      ctx.shadowBlur = 25;
      ctx.strokeStyle = neonPink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.bezierCurveTo(50, 100, 300, 500, 950, 100);
      ctx.stroke();

      ctx.shadowColor = neonBlue;
      ctx.shadowBlur = 25;
      ctx.strokeStyle = neonBlue;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.bezierCurveTo(50, 500, 700, 100, 950, 500);
      ctx.stroke();
      ctx.restore();

      // Outer Neon Cyber Border
      ctx.save();
      ctx.shadowColor = neonPurple;
      ctx.shadowBlur = 20;
      ctx.strokeStyle = neonPurple;
      ctx.lineWidth = 6;
      ctx.strokeRect(15, 15, width - 30, height - 30);
      ctx.restore();

      // 5. Render Target Avatar (Center)
      const targetX = 500;
      const targetY = 250;
      const targetRadius = 110;

      // Outer Glowing Ring
      ctx.save();
      ctx.shadowColor = neonBlue;
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(targetX, targetY, targetRadius + 8, 0, Math.PI * 2);
      ctx.fillStyle = neonBlue;
      ctx.fill();
      ctx.restore();

      // Target Avatar Circular Clipping
      ctx.save();
      ctx.beginPath();
      ctx.arc(targetX, targetY, targetRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(targetImg, targetX - targetRadius, targetY - targetRadius, targetRadius * 2, targetRadius * 2);
      ctx.restore();

      // 6. Royal Crown Placement
      ctx.save();
      ctx.shadowColor = "#ffd700";
      ctx.shadowBlur = 25;
      ctx.fillStyle = "#ffd700";
      const crownBaseY = targetY - targetRadius + 10;
      ctx.beginPath();
      ctx.moveTo(targetX - 70, crownBaseY);
      ctx.lineTo(targetX - 85, crownBaseY - 60);
      ctx.lineTo(targetX - 35, crownBaseY - 25);
      ctx.lineTo(targetX, crownBaseY - 80);
      ctx.lineTo(targetX + 35, crownBaseY - 25);
      ctx.lineTo(targetX + 85, crownBaseY - 60);
      ctx.lineTo(targetX + 70, crownBaseY);
      ctx.closePath();
      ctx.fill();

      // Crown Jewels Accent
      ctx.fillStyle = neonPink;
      ctx.beginPath();
      ctx.arc(targetX, crownBaseY - 80, 8, 0, Math.PI * 2);
      ctx.arc(targetX - 85, crownBaseY - 60, 6, 0, Math.PI * 2);
      ctx.arc(targetX + 85, crownBaseY - 60, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7. Render Sender Avatar (Bottom Left)
      const senderX = 110;
      const senderY = 490;
      const senderRadius = 50;

      ctx.save();
      ctx.shadowColor = neonPink;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(senderX, senderY, senderRadius + 4, 0, Math.PI * 2);
      ctx.fillStyle = neonPink;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(senderX, senderY, senderRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(senderImg, senderX - senderRadius, senderY - senderRadius, senderRadius * 2, senderRadius * 2);
      ctx.restore();

      // 8. Text Elements Processing
      ctx.textAlign = "center";

      // Main Banner
      ctx.save();
      ctx.shadowColor = neonPink;
      ctx.shadowBlur = 20;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 42px sans-serif";
      ctx.fillText("HAPPY BIRTHDAY", 500, 70);
      ctx.restore();

      // Target Account Name Printed on Canvas
      ctx.save();
      ctx.shadowColor = neonBlue;
      ctx.shadowBlur = 15;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px sans-serif";
      const displayTargetName = targetName.length > 20 ? targetName.substring(0, 20) + "..." : targetName;
      ctx.fillText(displayTargetName.toUpperCase(), 500, 400);
      ctx.restore();

      // Neon Hashtags
      ctx.save();
      ctx.shadowColor = neonPurple;
      ctx.shadowBlur = 12;
      ctx.fillStyle = neonBlue;
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(`#${cleanSender || "User"}Wish #${cleanTarget || "Target"}`, 500, 440);
      ctx.restore();

      // Floating Emojis
      ctx.font = "38px sans-serif";
      ctx.fillText("🎂", 220, 250);
      ctx.fillText("🍰", 780, 250);
      ctx.fillText("🎉", 180, 130);
      ctx.fillText("🎈", 820, 130);

      // Save Canvas Frame to Temp Folder
      const cacheDir = path.join(process.cwd(), "tmp");
      fs.ensureDirSync(cacheDir);
      const filePath = path.join(cacheDir, `bday_${targetID}_${Date.now()}.png`);

      const buffer = canvas.toBuffer("image/png");
      fs.writeFileSync(filePath, buffer);

      // 9. Build 15+ Lines Wish Caption with Dynamic Target Mention
      const wishCaption = 
        `🎉 ═════ 🎂 HAPPY BIRTHDAY 🎂 ═════ 🎉\n\n` +
        `👑 Dearest @${targetName},\n\n` +
        `✨ Today is a truly extraordinary day as we celebrate you!\n` +
        `🌟 May your life be continuously blessed with love, joy, and peace.\n` +
        `💖 Wishing you 365 days of boundless laughter and good health.\n` +
        `🚀 May your journey ahead shine brighter than the stars above.\n` +
        `🎁 May all your secret dreams and desires come true effortlessly.\n` +
        `🌈 May your life be filled with vibrant pink, purple, and blue moments!\n` +
        `🍰 Eat extra cake today and make memories that last forever.\n` +
        `💎 Always remember how precious and important you are to all of us.\n` +
        `🎈 Keep smiling brightly and spreading your positivity everywhere.\n` +
        `💫 May success follow every step you take in your amazing life.\n` +
        `👑 Wear your crown proudly as the absolute royalty of the day!\n\n` +
        `🎉 HAVE AN ABSOLUTELY ROYAL & MAGICAL BIRTHDAY! 🎉\n\n` +
        `──────────────────────────────\n` +
        `💖 Sent With Love By: @${senderName}\n` +
        `🎂 Special Royal Wish For: @${targetName}\n` +
        `──────────────────────────────`;

      const mentions = [
        { tag: `@${targetName}`, id: targetID },
        { tag: `@${senderName}`, id: senderID }
      ];

      api.sendMessage(
        {
          body: wishCaption,
          mentions: mentions,
          attachment: fs.createReadStream(filePath)
        },
        threadID,
        () => {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        },
        messageID
      );

    } catch (error) {
      console.error(error);
      api.sendMessage("❌ Failed to process birthday card engine.", threadID, messageID);
    }
  }
};
