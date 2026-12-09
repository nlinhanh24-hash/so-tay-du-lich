// Gửi một prompt (kèm ảnh chụp màn hình nếu có) tới Gemini API. Khoá API chỉ nằm ở server.
const { ok } = require("../lib/auth");

// Có thể đổi model bằng biến môi trường nếu Google ra bản mới hoặc bạn muốn bản mạnh hơn.
const MODELS = {
  quick: process.env.MODEL_QUICK || "gemini-2.5-flash",
  default: process.env.MODEL_DEFAULT || "gemini-2.5-flash",
  complex: process.env.MODEL_COMPLEX || "gemini-2.5-flash",
};

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!ok(req)) return res.status(401).json({ error: "auth", code: "auth" });
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "Thiếu GEMINI_API_KEY", code: "config" });
  }

  const b = req.body || {};
  const prompt = String(b.prompt || "");
  if (!prompt || prompt.length > 60000) {
    return res.status(400).json({ error: "Nội dung gửi AI trống hoặc quá dài", code: "bad_request" });
  }
  const tier = MODELS[b.tier] ? b.tier : "default";
  const images = (Array.isArray(b.images) ? b.images : []).slice(0, 4);
  for (const d of images) {
    if (typeof d !== "string" || d.length > 1500000 || !/^[A-Za-z0-9+/=]+$/.test(d)) {
      return res.status(400).json({ error: "Ảnh không hợp lệ", code: "image_rejected" });
    }
  }
  const parts = images
    .map((d) => ({ inline_data: { mime_type: "image/jpeg", data: d } }))
    .concat([{ text: prompt }]);

  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      maxOutputTokens: tier === "quick" ? 2048 : 16384,
      // Việc nhanh (phân loại link): tắt "suy nghĩ" cho rẻ và nhanh.
      ...(tier === "quick" ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  };
  // Xếp lịch trình: cho Gemini tra Google Search (giờ mở cửa, khoảng cách...). Tắt bằng GEMINI_SEARCH=off.
  if (b.search === true && process.env.GEMINI_SEARCH !== "off") {
    body.tools = [{ google_search: {} }];
  }

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(MODELS[tier]) + ":generateContent",
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify(body),
      }
    );
    if (r.status === 429) return res.status(429).json({ error: "AI đang bị giới hạn lượt", code: "rate_limited" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(502).json({ error: (j.error && j.error.message) || "AI lỗi " + r.status, code: "upstream_error" });
    }
    const cand = (j.candidates || [])[0];
    const text = cand && cand.content && cand.content.parts
      ? cand.content.parts.filter((x) => typeof x.text === "string" && !x.thought).map((x) => x.text).join("\n")
      : "";
    if (!text) {
      const why = (j.promptFeedback && j.promptFeedback.blockReason) || (cand && cand.finishReason) || "trống";
      return res.status(502).json({ error: "AI không trả lời được (" + why + ")", code: "upstream_error" });
    }
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "Không nối được AI", code: "upstream_error" });
  }
};
