/*
 * invite-crypto.js
 * Signed invitation links using ECDSA P-256 (WebCrypto).
 *
 *  - The admin page holds the PRIVATE key (encrypted with a passphrase in localStorage).
 *  - The invitation page ships only the PUBLIC key (config.js) and verifies tokens.
 *  - A token is  base64url(payload JSON) + "." + base64url(signature).
 *    Changing even one character of the name invalidates the signature.
 */
(function (root) {
  'use strict';

  var cr = root.crypto || (typeof require === 'function' ? require('node:crypto').webcrypto : null);
  var subtle = cr && cr.subtle;
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  var KEY_ALG = { name: 'ECDSA', namedCurve: 'P-256' };
  var SIGN_ALG = { name: 'ECDSA', hash: 'SHA-256' };
  var PBKDF2_ITERATIONS = 310000;
  var GREETINGS = ['Të nderuar', 'I nderuar', 'E nderuar'];

  function b64u(buf) {
    var bytes = new Uint8Array(buf), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function unb64u(str) {
    str = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    var s = atob(str), bytes = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes;
  }

  function randomBytes(n) { return cr.getRandomValues(new Uint8Array(n)); }
  function randomId() { return b64u(randomBytes(8)); }

  function cleanName(name) {
    return String(name || '').replace(/\s+/g, ' ').trim();
  }

  async function generateKeyPair() {
    var kp = await subtle.generateKey(KEY_ALG, true, ['sign', 'verify']);
    var priv = await subtle.exportKey('jwk', kp.privateKey);
    var pub = await subtle.exportKey('jwk', kp.publicKey);
    return {
      privateJwk: priv,
      publicJwk: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y }
    };
  }

  /** Create a signed token. payload: { name, greeting? } */
  async function createToken(input, privateJwk) {
    var name = cleanName(input.name);
    if (!name) throw new Error('Recipient name is required');
    if (name.length > 120) throw new Error('Recipient name is too long (max 120 characters)');
    var g = GREETINGS.indexOf(input.greeting) >= 0 ? GREETINGS.indexOf(input.greeting) : 0;
    var payload = { v: 1, n: name, g: g, id: randomId(), t: Date.now() };
    var key = await subtle.importKey('jwk', privateJwk, KEY_ALG, false, ['sign']);
    var body = enc.encode(JSON.stringify(payload));
    var sig = await subtle.sign(SIGN_ALG, key, body);
    return { token: b64u(body) + '.' + b64u(sig), payload: payload };
  }

  /** Returns { name, greeting, id, issuedAt } or null if the token is not valid. */
  async function verifyToken(token, publicJwk) {
    try {
      var parts = String(token || '').split('.');
      if (parts.length !== 2) return null;
      var body = unb64u(parts[0]);
      var sig = unb64u(parts[1]);
      var key = await subtle.importKey('jwk', publicJwk, KEY_ALG, false, ['verify']);
      var ok = await subtle.verify(SIGN_ALG, key, sig, body);
      if (!ok) return null;
      var p = JSON.parse(dec.decode(body));
      if (!p || p.v !== 1 || typeof p.n !== 'string' || typeof p.id !== 'string') return null;
      return { name: p.n, greeting: GREETINGS[p.g] || GREETINGS[0], id: p.id, issuedAt: p.t };
    } catch (e) {
      return null;
    }
  }

  async function deriveKey(passphrase, salt, iterations) {
    var base = await subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  /** Encrypt the private key with a passphrase. Safe to store or back up as JSON. */
  async function wrapKeys(keys, passphrase) {
    var salt = randomBytes(16), iv = randomBytes(12);
    var k = await deriveKey(passphrase, salt, PBKDF2_ITERATIONS);
    var ct = await subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify(keys.privateJwk)));
    return { v: 1, iter: PBKDF2_ITERATIONS, salt: b64u(salt), iv: b64u(iv), ct: b64u(ct), pub: keys.publicJwk };
  }

  async function unwrapKeys(blob, passphrase) {
    try {
      var k = await deriveKey(passphrase, unb64u(blob.salt), blob.iter);
      var pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64u(blob.iv) }, k, unb64u(blob.ct));
      return { privateJwk: JSON.parse(dec.decode(pt)), publicJwk: blob.pub };
    } catch (e) {
      throw new Error('Wrong passphrase');
    }
  }

  function samePublicKey(a, b) {
    return !!a && !!b && a.x === b.x && a.y === b.y && a.crv === b.crv;
  }

  var api = {
    available: !!subtle,
    GREETINGS: GREETINGS,
    generateKeyPair: generateKeyPair,
    createToken: createToken,
    verifyToken: verifyToken,
    wrapKeys: wrapKeys,
    unwrapKeys: unwrapKeys,
    samePublicKey: samePublicKey,
    cleanName: cleanName
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.InviteCrypto = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
