# Wedding invitation · Farida & Flamur

Static site for GitHub Pages. No build step, no backend, no dependencies.

- `index.html`: the animated invitation (envelope, countdown, program, venue). It opens only with a valid personal link.
- `admin.html`: type the recipients' names, press **Generate**, send the link by WhatsApp or anywhere else.
- `config.js`: the public key and the list of revoked long links.
- `guests.json`: the short-link guest list (encrypted entries), written by the admin page.
- `assets/`: rose corners cut from the printed card, and the link-preview image.
- `js/invite-crypto.js`: signing and verification (WebCrypto, ECDSA P-256).
- `test/`: `npm test` (Node 20+).

## How the links work

**Short links (default):** `https://<you>.github.io/<repo>/#aB3dE5fG7h`

- The 10-character code is random (about 59 bits), so it can't be guessed.
- `guests.json` stores, per guest, `lookup(code) -> AES-GCM(name)` with the key derived from the code. The public repo shows neither names nor codes. Only someone holding a link can open its entry.
- `admin.html` writes `guests.json` through the GitHub API with a fine-grained token (Contents: read and write on this repo only). The token is stored in the browser, encrypted with the signing key. A new link goes live when GitHub Pages redeploys, usually within a minute; the admin page checks and shows **Live**.
- **Remove** in the admin history deletes the entry, which switches that link off.

**Long signed links (fallback, and links sent before short links existed):** `#<payload>.<signature>`

- The payload (name, greeting, random id) is signed with an ECDSA private key that never leaves the admin's browser. `index.html` has only the public key (`config.js`) and verifies the signature. Revoke one by adding its id to `revoked` in `config.js`.

Limits: a static site can't hide its own source, so the venue and times are readable by anyone. A guest can forward their link.

## Setup

1. Create a GitHub repo and push these files. In **Settings → Pages**, deploy from the `main` branch, root folder. (Pages from a private repo needs a paid GitHub plan. A public repo is fine, since the private key is not in it.)
2. Open `https://<you>.github.io/<repo>/admin.html`, choose a passphrase and press **Create key**.
3. Copy the `publicKey: {...},` line the page shows into `config.js`, then commit and push.
4. Reload `admin.html`. The key status should read "ready".
5. In **Settings → GitHub publishing**, paste a fine-grained GitHub token (Contents: read and write, this repo only) and press **Save and test**.
6. Enter the recipients (for example `Pranvera & Indrit Zenelaj`), choose the greeting and press **Generate link**. Use **WhatsApp**, **Share** or **Copy link**.

Also do this once: open **Settings → Encrypted key backup** and keep the backup somewhere safe. If you lose both the browser data and the backup, you can create a new key, but every old link stops working.

## Revoking a link

Short link: press **Remove** next to it in the admin history. Long link: add its id to `revoked` in `config.js` and push.

## Local development

```sh
npm run serve     # python3 -m http.server 8080
npm test
```

Open `http://localhost:8080/admin.html`. `localhost` counts as a secure origin, so WebCrypto works. Opening the HTML files directly with `file://` is not supported.

## Things to adjust

- Event details are plain HTML in `index.html`, laid out like the printed card. The program is the `.prog` list, and the countdown target is the `Date.UTC(...)` line (13:00 Albania time = 12:00 UTC in January).
- The calendar button uses 13:00 to 18:00 (`dates=` in its link). Change the end time if needed.
- The WhatsApp message wording is editable in the admin Settings.
