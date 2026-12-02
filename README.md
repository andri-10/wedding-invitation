# Wedding invitation · Farida & Flamur

Static site for GitHub Pages. No build step, no backend, no dependencies.

- `index.html`: the animated invitation (envelope, countdown, program, venue). It opens only with a valid personal link.
- `admin.html`: password-protected page; type a guest name, press **Generate link**, send it.
- `config.js`, `guests.json`: only used by older link formats that were already sent.
- `assets/og.jpg`: the WhatsApp/social link-preview image (a screenshot of the page).
- `js/invite-crypto.js`: link encoding, plus checks for the older link formats.
- `test/`: `npm test` (Node 20+).

## How the links work

Open `admin.html`, enter the admin password, type a guest name and press **Generate link**. Send it with **Copy** or **WhatsApp**.

A link looks like `https://<you>.github.io/<repo>/#UHJhbnZlcmEgJiBJbmRyaXQgWmVuZWxhaQ`: the name, base64url-encoded so it isn't readable or casually edited. Nothing is stored anywhere and links work instantly.

This is deliberately **not secure**: anyone who decodes a link can make one with another name, and the admin password only keeps casual visitors out (its SHA-256 hash is in `admin.html`). To change the password, replace `PW_HASH` with the SHA-256 of `ff-admin:<new password>`.

Older link formats still open: signed long links (`#payload.signature`, checked against `publicKey` in `config.js`) and 10-character codes listed in `guests.json`.

## Local development

```sh
npm run serve     # python3 -m http.server 8080
npm test
```

Open `http://localhost:8080/admin.html`. `localhost` counts as a secure origin, so WebCrypto works. Opening the HTML files directly with `file://` is not supported.

## Things to adjust

- Event details are plain HTML in `index.html`, following the printed card. The gold roses are drawn in JS (`FLORA` in `index.html`). The program is the `.prog` list, and the countdown target is the `Date.UTC(...)` line (13:00 Albania time = 12:00 UTC in January).
- The calendar button uses 13:00 to 18:00 (`dates=` in its link). Change the end time if needed.
- The WhatsApp message wording is the `msg` line in `admin.html`.
