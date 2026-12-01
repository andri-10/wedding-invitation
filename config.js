/*
 * Site configuration (public, committed to the repo).
 *
 * publicKey: paste the public key shown on admin.html after you create your signing key.
 *            Only links signed with the matching private key will open the invitation.
 * revoked:   list of link ids (shown in the admin history) that should stop working.
 */
window.INVITE_CONFIG = {
  publicKey: null,
  revoked: []
};
