# Wedding invitation · Farida & Flamur

Static site for GitHub Pages. No build step, no backend, no dependencies.

- `index.html`: the animated invitation (envelope, countdown, program, venue). It opens only with a valid personal link.
- `admin.html`: type the recipients' names, press **Generate**, send the link by WhatsApp or anywhere else.
- `config.js`: the public key and the list of revoked links.
- `js/invite-crypto.js`: signing and verification (WebCrypto, ECDSA P-256).
- `test/`: `npm test` (Node 20+).

## How the protected links work

A link looks like `https://<you>.github.io/<repo>/#<payload>.<signature>`.

- The payload holds the recipients' name, the greeting and a random id. It is signed with a **private key** that never leaves your browser (stored encrypted with your passphrase).
- `index.html` contains only the **public key** and verifies the signature in the visitor's browser. A link that was edited, made by someone else or revoked shows a "not valid" screen and never reveals the invitation.
- The data sits after `#`, so it is not sent to the server or recorded in GitHub's logs, and WhatsApp's link preview stays generic.

What this protects: nobody can forge or alter a link, and you can switch off any single link. What it can't do: a static site can't hide its own source, so someone who reads the page source can still find the venue and times. A guest can also forward their link. If you need either blocked, add a small backend (for example a Cloudflare Worker) later.

## Setup

1. Create a GitHub repo and push these files. In **Settings → Pages**, deploy from the `main` branch, root folder. (Pages from a private repo needs a paid GitHub plan. A public repo is fine, since the private key is not in it.)
2. Open `https://<you>.github.io/<repo>/admin.html`, choose a passphrase and press **Create key**.
3. Copy the `publicKey: {...},` line the page shows into `config.js`, then commit and push.
4. Reload `admin.html`. The key status should read "ready".
5. Enter the recipients (for example `Pranvera & Indrit Zenelaj`), choose the greeting and press **Generate link**. Use **WhatsApp**, **Share** or **Copy link**.

Also do this once: open **Settings → Encrypted key backup** and keep the backup somewhere safe. If you lose both the browser data and the backup, you can create a new key, but every old link stops working.

## Revoking a link

Each generated link has an id (shown in the history list). Add it to `revoked` in `config.js` and push.

## Local development

```sh
npm run serve     # python3 -m http.server 8080
npm test
```

Open `http://localhost:8080/admin.html`. `localhost` counts as a secure origin, so WebCrypto works. Opening the HTML files directly with `file://` is not supported.

## Things to adjust

- Event details are plain HTML in `index.html`. The program is the `.times` list, and the countdown target is the `Date.UTC(...)` line (13:00 Albania time = 12:00 UTC in January).
- The calendar button uses 13:00 to 18:00 (`dates=` in its link). Change the end time if needed.
- The WhatsApp message wording is editable in the admin Settings.
