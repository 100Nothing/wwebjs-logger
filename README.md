# WhatsApp Message Logger (wwebjs)

This is a simple Node.js project that uses [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) to **log every incoming WhatsApp message** in the terminal.

It is intended for **safe, personal experimentation only**. The script logs messages you send to yourself, so you can test without involving other people or breaking any WhatsApp rules.

---

## Features

* Logs **contact name** (or number if unavailable).
* Logs **time** of arrival (Costa Rica timezone by default).
* Logs **message type** (text, image, audio, video, document, etc.).
* Logs **message body** if available.
* Logs **file count and mimetypes** if the message contains media.
* Includes a flag (`fromMe`) when the message comes from your own account.
* (Optional) Save received media files to a `./media/` folder.

---

## Installation

### 1. Clone this repo

```bash
git clone https://github.com/your-username/wwebjs-logger.git
cd wwebjs-logger
```

### 2. Install dependencies

This repo comes with a `package.json`, but **`node_modules` is not included**. You must install the dependencies yourself:

```bash
npm install
```

> Note: A lot of audit warnings will show up. This is due to wwebjs dependencies and Chromium usage. There will almost always be at least one sub-dependency that triggers these alerts. For this project, it is safe to ignore them. If you want to attempt fixes, run `npm audit fix`, but keep in mind it could break something.

### 3. Run the script

```bash
node index.js
```

On first run, a **QR code** will appear in the terminal. Scan it with WhatsApp -> Linked Devices -> Link a Device. Once linked, you will see:

```
WhatsApp client ready
```

---

## Example Output

```
---
From:       John Doe
Time:       14:35:22 (America/Costa_Rica)
Type:       chat
Body:       Hey, are we still on for tomorrow?
Files:      0
---

---
From:       Me (me)
Time:       14:36:01 (America/Costa_Rica)
Type:       image
Body:       My photo caption
Files:      1 - image/jpeg
---
```

> Keep in mind that the timezone is saved in a const (```const timeZone``` after required imports) inside the code and can be changed at any time to fit your local timezone.

---

## Saving Media (optional)

By default, the script does **not** save received files. If you want to save media to disk:

1. Open `index.js`.
2. Uncomment the `fs.writeFileSync(...)` lines in the message handler.
3. Received files will be stored in the `./media/` folder.

---

## Notes

* Messages you send to **yourself** are logged (useful for safe testing).
* Session persistence is handled via `LocalAuth`, so you do not need to re-scan the QR code every run.
* Delete the `.wwebjs_auth_*` folder if you want to reset/relink the account.
* Use **only for personal or test automation**. Do not use this library for spam, bulk messaging, or production business messaging — that violates WhatsApp’s terms.

For production messaging, use the [WhatsApp Business Platform (Cloud API)](https://developers.facebook.com/docs/whatsapp/).

---

## License

MIT - use it freely, but use responsibly.
