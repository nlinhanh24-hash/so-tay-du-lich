// Shared group passcode check. The passcode lives only in the APP_PASSCODE environment variable.
const crypto = require("crypto");

function ok(req) {
  const given = String(req.headers["x-passcode"] || "");
  const need = String(process.env.APP_PASSCODE || "");
  if (!need || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(need);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { ok };
