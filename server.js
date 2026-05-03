const express = require('express');
const { Client } = require('whatsapp-web.js');

const app = express();
app.use(express.json());
app.use(express.static('.'));

// 🔥 Railway PORT FIX
const PORT = process.env.PORT || 3000;

let client;
let latestCode = "Click GET CODE";

app.post('/start', async (req, res) => {

    client = new Client({
        puppeteer: { headless: true }
    });

    client.on('code', (code) => {
        latestCode = code;
        console.log("PAIR CODE:", code);
    });

    client.on('ready', () => {
        latestCode = "✅ BOT CONNECTED";
    });

    await client.initialize();

    res.send("Generating Code...");
});

app.get('/code', (req, res) => {
    res.send(latestCode);
});

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});