// Shared notebook storage. One table (entries) holds links, reviews, trips and prefs as JSON.
const { ok } = require("../lib/auth");

const KINDS = ["links", "reviews", "trips", "prefs"];
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function supa(path, opts) {
  const base = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetch(base + "/rest/v1/" + path, {
    ...opts,
    headers: {
      apikey: key,
      // Khoá kiểu mới (sb_secret_...) không phải JWT: chỉ gửi qua apikey. Khoá cũ (service_role, eyJ...) gửi cả hai.
      ...(String(key).startsWith("sb_") ? {} : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      ...((opts && opts.headers) || {}),
    },
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!ok(req)) return res.status(401).json({ error: "auth", code: "auth" });
  if (!(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) || !(process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    return res.status(500).json({ error: "Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_KEY", code: "config" });
  }
  try {
    if (req.method === "GET") {
      const r = await supa("entries?select=kind,id,data&order=updated_at.desc&limit=5000");
      if (!r.ok) return res.status(502).json({ error: "Supabase " + r.status + ": " + (await r.text().catch(() => "")).slice(0, 300), code: "upstream_error" });
      return res.status(200).json({ rows: await r.json() });
    }
    if (req.method === "POST") {
      const b = req.body || {};
      if (!KINDS.includes(b.kind) || !ID_RE.test(String(b.id || ""))) {
        return res.status(400).json({ error: "Dữ liệu gửi lên chưa đúng", code: "bad_request" });
      }
      if (b.op === "delete") {
        const r = await supa("entries?kind=eq." + b.kind + "&id=eq." + encodeURIComponent(b.id), {
          method: "DELETE",
          headers: { Prefer: "return=minimal" },
        });
        if (!r.ok) return res.status(502).json({ error: "Supabase " + r.status, code: "upstream_error" });
        return res.status(200).json({ ok: true });
      }
      if (b.op === "set") {
        if (!b.data || typeof b.data !== "object" || JSON.stringify(b.data).length > 200000) {
          return res.status(400).json({ error: "Dữ liệu quá lớn hoặc sai dạng", code: "bad_request" });
        }
        const r = await supa("entries?on_conflict=kind,id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify([{ kind: b.kind, id: b.id, data: b.data, updated_at: new Date().toISOString() }]),
        });
        if (!r.ok) return res.status(502).json({ error: "Supabase " + r.status, code: "upstream_error" });
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "op không hợp lệ", code: "bad_request" });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(502).json({ error: "Không nối được Supabase", code: "upstream_error" });
  }
};
