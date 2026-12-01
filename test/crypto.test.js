const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/invite-crypto.js');

test('valid token verifies and returns the name', async () => {
  const keys = await C.generateKeyPair();
  const { token } = await C.createToken({ name: '  Pranvera & Indrit   Zenelaj ', greeting: 'Të nderuar' }, keys.privateJwk);
  const p = await C.verifyToken(token, keys.publicJwk);
  assert.equal(p.name, 'Pranvera & Indrit Zenelaj');
  assert.equal(p.greeting, 'Të nderuar');
  assert.ok(p.id.length >= 10);
});

test('greeting is preserved', async () => {
  const keys = await C.generateKeyPair();
  const { token } = await C.createToken({ name: 'Arben', greeting: 'I nderuar' }, keys.privateJwk);
  assert.equal((await C.verifyToken(token, keys.publicJwk)).greeting, 'I nderuar');
});

test('tampering with the name is rejected', async () => {
  const keys = await C.generateKeyPair();
  const { token } = await C.createToken({ name: 'Arben' }, keys.privateJwk);
  const [body, sig] = token.split('.');
  const json = JSON.parse(Buffer.from(body, 'base64url').toString());
  json.n = 'Someone Else';
  const forged = Buffer.from(JSON.stringify(json)).toString('base64url') + '.' + sig;
  assert.equal(await C.verifyToken(forged, keys.publicJwk), null);
});

test('token signed with another key is rejected', async () => {
  const a = await C.generateKeyPair();
  const b = await C.generateKeyPair();
  const { token } = await C.createToken({ name: 'Arben' }, b.privateJwk);
  assert.equal(await C.verifyToken(token, a.publicJwk), null);
});

test('garbage input is rejected without throwing', async () => {
  const keys = await C.generateKeyPair();
  for (const bad of ['', 'abc', 'a.b', 'a.b.c', null, undefined, '....']) {
    assert.equal(await C.verifyToken(bad, keys.publicJwk), null);
  }
});

test('every link is unique even for the same name', async () => {
  const keys = await C.generateKeyPair();
  const a = await C.createToken({ name: 'Arben' }, keys.privateJwk);
  const b = await C.createToken({ name: 'Arben' }, keys.privateJwk);
  assert.notEqual(a.token, b.token);
  assert.notEqual(a.payload.id, b.payload.id);
});

test('empty and oversized names are refused', async () => {
  const keys = await C.generateKeyPair();
  await assert.rejects(C.createToken({ name: '   ' }, keys.privateJwk));
  await assert.rejects(C.createToken({ name: 'x'.repeat(121) }, keys.privateJwk));
});

test('private key wrap/unwrap round trip and wrong passphrase', async () => {
  const keys = await C.generateKeyPair();
  const blob = await C.wrapKeys(keys, 'correct horse battery');
  assert.equal(JSON.stringify(blob).includes(keys.privateJwk.d), false);
  const back = await C.unwrapKeys(blob, 'correct horse battery');
  const { token } = await C.createToken({ name: 'Test' }, back.privateJwk);
  assert.ok(await C.verifyToken(token, keys.publicJwk));
  await assert.rejects(C.unwrapKeys(blob, 'wrong passphrase'), /Wrong passphrase/);
});
