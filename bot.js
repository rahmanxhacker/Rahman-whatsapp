const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const OWNER_NUMBER = "923139621501@c.us";

// Bad Words
const BAD_WORDS = ["madarchod","gandu","bc","mc"];

let userXP = {};
let spamTracker = {};

const client = new Client({
    authStrategy: new LocalAuth()
});

// QR
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

// READY
client.on('ready', () => {
    console.log('PRO BOT READY 🚀');
});

// 👋 JOIN
client.on('group_join', async (notification) => {
    const chat = await notification.getChat();
    const user = notification.recipientIds[0];
    let members = chat.participants.length;

    let msg = `*╭ׂ┄─ׅ─ׂ┄─ׂ┄─ׅ─ׂ┄─ׂ┄─ׅ─ׂ┄──*
*│  ̇─̣─̇─̣〘 ωєℓ¢σмє 〙̣─̇─̣─̇*
*├┅┅┅┅┈┈┈┈┈┈┈┈┈┅┅┅◆*
*│❀ нєу @${user.split('@')[0]}!*
*│❀ ${chat.name}*
*├┅┅┅┅┈┈┈┈┈┈┈┈┈┅┅┅◆*
*│● ѕтαу ѕαfє αɴ∂ fσℓℓσω*
*│● тнє gʀσυᴘѕ ʀᴜℓєѕ!*
*│● ᴊσιɴєᴅ ${members}*
*│● ©ᴘσωєʀєᴅ ву RAHMAN X HACKER*
*╰┉┉┉┉┈┈┈┈┈┈┈┈┉┉┉᛫᛭*`;

    chat.sendMessage(msg, { mentions: [user] });
});

// 🚪 LEAVE LOG
client.on('group_leave', async (notification) => {
    const chat = await notification.getChat();
    const user = notification.recipientIds[0];

    chat.sendMessage(`❌ @${user.split('@')[0]} left the group`, {
        mentions: [user]
    });
});

// 📩 MESSAGE SYSTEM
client.on('message', async (message) => {

    if (!message.from.endsWith('@g.us')) return;

    const chat = await message.getChat();
    const sender = message.author;
    const text = message.body.toLowerCase();

    // OWNER SAFE
    if (sender === OWNER_NUMBER) return;

    // 🔥 XP SYSTEM
    if (!userXP[sender]) userXP[sender] = 0;
    userXP[sender] += 5;

    let level = Math.floor(userXP[sender] / 100);

    if (userXP[sender] % 100 === 0) {
        message.reply(`🎉 Level Up!\nLevel: ${level}`);
    }

    // 🚫 ANTI-LINK (MAIN FEATURE)
    if (
        text.includes("http") ||
        text.includes("www") ||
        text.includes("chat.whatsapp.com")
    ) {
        await message.delete(true);
        await chat.removeParticipants([sender]);
        return;
    }

    // 🤬 BAD WORD FILTER
    for (let word of BAD_WORDS) {
        if (text.includes(word)) {
            await message.delete(true);
            await chat.removeParticipants([sender]);
            return;
        }
    }

    // ⚡ ANTI-SPAM
    if (!spamTracker[sender]) {
        spamTracker[sender] = { count: 0 };
    }

    spamTracker[sender].count++;

    if (spamTracker[sender].count > 5) {
        await chat.removeParticipants([sender]);
        return;
    }

    setTimeout(() => {
        if (spamTracker[sender]) spamTracker[sender].count = 0;
    }, 10000);

    // 🤖 AUTO REPLY
    if (text === "hi" || text === "hello") {
        message.reply("👋 Welcome! Follow rules.");
    }

    // 📊 LEVEL CHECK
    if (text === ".level") {
        message.reply(`⭐ XP: ${userXP[sender]}\n🏆 Level: ${level}`);
    }

    // 🖼️ STICKER MAKER
    if (message.hasMedia) {
        const media = await message.downloadMedia();
        if (media.mimetype.includes("image")) {
            chat.sendMessage(media, { sendMediaAsSticker: true });
        }
    }

    // 👑 OWNER COMMANDS
    if (sender === OWNER_NUMBER) {

        // TAG ALL
        if (text === ".tagall") {
            let members = chat.participants;
            let msg = "📢 TAG ALL\n\n";
            let mentions = [];

            members.forEach(m => {
                mentions.push(m.id._serialized);
                msg += `@${m.id.user}\n`;
            });

            chat.sendMessage(msg, { mentions });
        }

        // SAY
        if (text.startsWith(".say ")) {
            chat.sendMessage(message.body.slice(5));
        }

        // KICK
        if (text.startsWith(".kick ")) {
            let num = text.replace(".kick ", "") + "@c.us";
            await chat.removeParticipants([num]);
        }
    }
});

client.initialize();