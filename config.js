/*
 * Site configuration (public, committed to the repo).
 *
 * publicKey: paste the public key shown on admin.html after you create your signing key.
 *            Only links signed with the matching private key will open the invitation.
 * revoked:   list of link ids (shown in the admin history) that should stop working.
 */
window.INVITE_CONFIG = {
  publicKey: {"kty":"EC","crv":"P-256","x":"bWnCBRqz5woPijqD8z3H7idPGtZIZLYr0hhiLvHhIPc","y":"SY17jhzpBbwmdJ_nq0OYe3oQoSSUfU8PpFyXjtMlpOg"},
  revoked: []
};
