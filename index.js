// index.js

console.log('- wwebjs-logger v1.0.0\n\n- Starting up. Wait for QR code, ready signal or error if any.\n');

try {
    // npm install whatsapp-web.js qrcode-terminal
    const fs = require('fs');
    const path = require('path');
    const qrcode = require('qrcode-terminal');
    const { Client, LocalAuth } = require('whatsapp-web.js');

    // Small config
    const timeZone = 'America/Costa_Rica';
    
    const client = new Client({
        authStrategy: new LocalAuth(), // persists session to avoid re-scanning QR each run
        puppeteer: { headless: true } // change to false if you want to see the browser
    });
    
    client.on('qr', qr => {
        console.log('- Scan this QR (or open the link) to log in:');
        qrcode.generate(qr, { small: true });
    });
    
    client.on('ready', () => {
        console.log('- ✅ WhatsApp client ready\n\n- From now on, messages will be logged in the terminal.\n');
    });
    
    // Utility: ensure ./media exists for saving media
    const MEDIA_DIR = path.join(__dirname, 'media');
    if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR);
    
    // Main message handler
    client.on('message', async msg => {
        try {
            // Who: try to resolve contact information
            let contactName = 'Unknown';
            try {
                const contact = await msg.getContact();
                // prefer pushname/name/shortName/number
                contactName = contact.pushname || contact.name || contact.shortName || contact.number || msg.from;
            } catch (e) {
                // fallback to msg.from if getContact fails
                contactName = msg.from || 'Unknown';
            }
    
            // Time: message.timestamp is seconds since epoch
            const date = new Date((msg.timestamp || Date.now() / 1000) * 1000);
            const timeStr = date.toLocaleTimeString('en-US', {
                timeZone: timeZone, // user's timezone (Costa Rica)
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
    
            // FromMe flag (true if the message was sent by this logged-in account)
            const fromMe = !!msg.fromMe;
    
            // Type: whatsapp-web.js sets msg.type (common values: 'chat', 'image', 'video', 'document', 'ptt', etc.)
            let messageType = msg.type || 'unknown';
    
            // Body / text: for text messages it's msg.body; for media messages it may be msg.caption
            let bodyText = msg.body || msg.caption || '';
    
            // Files: check msg.hasMedia and try to download metadata
            let fileCount = 0;
            let fileTypes = []; // array of mimetypes (strings)
    
            if (msg.hasMedia) {
                // We will count this as one file (WhatsApp messages usually have a single media payload)
                try {
                    const media = await msg.downloadMedia(); // returns { data, mimetype, filename }
                    if (media && media.mimetype) {
                        fileCount = 1;
                        fileTypes.push(media.mimetype);
    
                        // OPTIONAL: save the media to ./media (uncomment to enable saving)
                        // const ext = media.mimetype.split('/')[1].split(';')[0] || 'bin';
                        // const filename = `${Date.now()}.${ext}`;
                        // fs.writeFileSync(path.join(MEDIA_DIR, filename), Buffer.from(media.data, 'base64'));
                    }
                } catch (err) {
                    // If download fails, still mark that media exists
                    fileCount = 1;
                    fileTypes.push('(unknown/missing on download)');
                }
            }
    
            // Compose and print the log line
            console.log('---');
            console.log(`From:       ${contactName} ${fromMe ? '(me)' : ''}`);
            console.log(`Time:       ${timeStr} (${timeZone})`);
            console.log(`Type:       ${messageType}`);
            if (bodyText) console.log(`Body:       ${bodyText}`);
            console.log(`Files:      ${fileCount} ${fileTypes.length ? `- ${fileTypes.join(', ')}` : ''}`);
            console.log('---\n');
        } catch (err) {
            console.error(`- Error handling message: ${err}\n`);
        }
    });
    
    client.initialize();
} catch (err) {
    console.error(`- Error ocurred during initialization: ${err}\n`);
    console.log('- Terminating...');
    process.exit(1);
}

// End
