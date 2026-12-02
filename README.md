# Wedding invitation · Farida & Flamur

Static site for GitHub Pages. No build step, no backend, no dependencies.

- `index.html`: the animated invitation (envelope, countdown, program, venue). It opens only with a valid personal link.
- `admin.html`: password-protected page that lists, creates and deletes invitations.
- `guests.json`: the invitation data (encrypted), written by the admin page.
- `config.js`: only used by older signed links.
- `assets/og.jpg`: the WhatsApp/social link-preview image (a screenshot of the page).
- `js/invite-crypto.js`: link encoding, plus checks for the older link formats.
- `test/`: `npm test` (Node 20+).

## How the links work

Open `admin.html` and enter the admin password. The page lists every invitation, and has **Generate link**, **Copy**, **WhatsApp** and **Delete**.

There are two sides, chosen by the password: the bride's and the groom's. Each side has its own invitation list and its own one-time GitHub setup. A guest link remembers its side, and the invitation is signed "Miranda & Fahrian Halili" (bride) or "Halil Ndreaj" (groom). The WhatsApp message is signed the same way.

- A link looks like `https://<you>.github.io/<repo>/#aB3dE5fG7h` (a random 10-character code).
- Everything lives in `guests.json` in this repo:
  - `guests`: one entry per link, `lookup(code) -> AES-GCM(name)`. The invitation page reads this. Deleting an entry switches that link off.
  - `kdf`, `list`, `vault` (bride's side) and the same three under `groom`: each side's admin data, encrypted with a key derived from that side's password.
  - `list`: the invitations (codes, names, dates).
  - `vault`: a fine-grained GitHub token (Contents: read and write, this repo only), encrypted the same way. The admin page uses it to save changes through the GitHub API.
- A new or deleted link takes effect when GitHub Pages redeploys, usually within a minute. The admin page shows when a new link is live.
- First login: if `vault` is missing, the admin page asks for a GitHub token once and saves it.

Not high security: the password-check hash is in `admin.html` and the password is short. Changing the password means re-encrypting `list` and `vault` and updating `PW_HASH` (SHA-256 of `ff-admin:<password>`).

Older link formats still open: name links (`#<base64url(name)>`) and signed long links (`#payload.signature`, checked against `publicKey` in `config.js`).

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
