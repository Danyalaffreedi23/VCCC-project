import { Router } from "express";
import rateLimit from "express-rate-limit";
import { extensionTokens } from "./extensionTokens.mjs";

export const agentRouter = Router();

const agentLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

const eventsLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

function resolveActor(req) {
  if (req.session?.userId) {
    return { userId: req.session.userId, planId: req.session.planId || "free" };
  }
  const h = req.headers.authorization || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  const token = m?.[1]?.trim();
  if (!token) return null;
  const row = extensionTokens.get(token);
  if (!row || row.exp <= Date.now()) {
    if (row) extensionTokens.delete(token);
    return null;
  }
  return { userId: row.userId, planId: row.planId || "free" };
}

agentRouter.use(agentLimiter);

agentRouter.get("/policy", (req, res) => {
  const actor = resolveActor(req);
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  const version = "2026-04-12";
  const rules = [
    {
      id: "paste-classify",
      action: "classify_only",
      description: "Classify paste events; never upload raw clipboard text.",
    },
    {
      id: "block-high-risk-domains",
      action: "warn",
      patterns: ["*.example-leak.test"],
    },
  ];

  return res.json({
    version,
    planId: actor.planId,
    rules,
    signature: "dev-unsigned",
  });
});

const ALLOWED_EVENT_TYPES = new Set(["paste", "copy", "navigation", "heartbeat"]);

agentRouter.post("/events", eventsLimiter, (req, res) => {
  const actor = resolveActor(req);
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  const body = req.body;
  if (!body || typeof body !== "object") {
    return res.status(400).json({ error: "invalid_body" });
  }
  const batchId = typeof body.batchId === "string" ? body.batchId : "";
  const items = Array.isArray(body.items) ? body.items : null;
  if (!batchId || batchId.length > 128 || !items) {
    return res.status(400).json({ error: "invalid_body" });
  }
  if (items.length === 0 || items.length > 50) {
    return res.status(400).json({ error: "invalid_batch_size" });
  }

  for (const it of items) {
    if (!it || typeof it !== "object") {
      return res.status(400).json({ error: "invalid_item" });
    }
    const type = typeof it.type === "string" ? it.type : "";
    if (!ALLOWED_EVENT_TYPES.has(type)) {
      return res.status(400).json({ error: "invalid_event_type" });
    }
    if (typeof it.classification !== "string" || it.classification.length > 64) {
      return res.status(400).json({ error: "invalid_classification" });
    }
    if (it.urlHost != null && typeof it.urlHost !== "string") {
      return res.status(400).json({ error: "invalid_url_host" });
    }
    if (it.urlHost && it.urlHost.length > 253) {
      return res.status(400).json({ error: "invalid_url_host" });
    }
    if (it.metadata != null && typeof it.metadata !== "object") {
      return res.status(400).json({ error: "invalid_metadata" });
    }
    const forbiddenKeys = ["clipboard", "secret", "password", "token"];
    const metaKeys = it.metadata && typeof it.metadata === "object" ? Object.keys(it.metadata) : [];
    for (const k of metaKeys) {
      if (forbiddenKeys.includes(k.toLowerCase())) {
        return res.status(400).json({ error: "metadata_not_allowed" });
      }
    }
  }

  return res.status(200).json({ ok: true, accepted: items.length, batchId });
});
