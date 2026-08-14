const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
    config: {
        name: "cockroach",
        aliases: ["roach", "tepok"],
        version: "1.3",
        author: "E'wr Sajib",
        countDown: 5,
        role: 0,
        description: {
            en: "Overlay target DP on cockroach face with perfectly aligned left position"
        },
        category: "fun",
        guide: {
            en: "   {pn} [@mention | reply]"
        }
    },

    onStart: async function ({ event, message }) {
        try {
            let targetID;
            
            if (Object.keys(event.mentions).length > 0) {
                targetID = Object.keys(event.mentions)[0];
            } else if (event.messageReply && event.messageReply.senderID) {
                targetID = event.messageReply.senderID;
            } else {
                targetID = event.senderID;
            }

            const avatarUrl = `https://waguri-chan-cover-api.vercel.app/avatar/${targetID}?size=1000`;
            const cockroachImgUrl = "https://i.imgur.com/DoPX7SS.jpeg";

            const cacheDir = path.join(__dirname, "cache");
            await fs.ensureDir(cacheDir);
            const outputPath = path.join(cacheDir, `cockroach_${targetID}_${Date.now()}.png`);

            const [baseImg, avatarImg] = await Promise.all([
                loadImage(cockroachImgUrl),
                loadImage(avatarUrl).catch(() => loadImage("https://i.imgur.com/5h8A6R1.png"))
            ]);

            const width = baseImg.width;
            const height = baseImg.height;

            const canvas = createCanvas(width, height);
            const ctx = canvas.getContext("2d");

            // Draw base cockroach template
            ctx.drawImage(baseImg, 0, 0, width, height);

            // Larger avatar size and shifted to the left to match cockroach face
            const avatarSize = Math.round(width * 0.28);
            const x = Math.round(width * 0.08); // Shifted further left
            const y = Math.round(height * 0.12); // Vertically aligned over cockroach head

            // Clip circular DP
            ctx.save();
            ctx.beginPath();
            ctx.arc(x + avatarSize / 2, y + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2, true);
            ctx.closePath();
            ctx.clip();

            // Render profile image
            ctx.drawImage(avatarImg, x, y, avatarSize, avatarSize);
            ctx.restore();

            const buffer = canvas.toBuffer("image/png");
            fs.writeFileSync(outputPath, buffer);

            return message.reply(
                {
                    body: "🪳 Here is the perfectly aligned cockroach face! 😂",
                    attachment: fs.createReadStream(outputPath)
                },
                () => {
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                }
            );

        } catch (error) {
            console.error("Cockroach command error:", error);
            return message.reply("❌ An error occurred while generating the cockroach image.");
        }
    }
};