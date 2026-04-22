import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import { extensionTokens } from "./extensionTokens.mjs";

const users = new Map();

async function ensureSeedUser() {
  const email = process.env.DEMO_EMAIL || "demo@example.com";
  const password = process.env.DEMO_PASSWORD || "demo-password-change-me";
  if (!users.has(email)) {
    const hash = await bcrypt.hash(password, 10);
    users.set(email, { id: "user_demo", email, passwordHash: hash, planId: "pro" });
  }
}

function genericAuthError() {
  return { error: "invalid_credentials" };
}

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ error: "rate_limited" });
  },
});

const extensionTokenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ error: "rate_limited" });
  },
});

authRouter.post("/login", loginLimiter, async (req, res) => {
  await ensureSeedUser();
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password) {
    return res.status(400).json(genericAuthError());
  }
  const user = users.get(email);
  const dummy = "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";
  let passwordOk = false;
  if (user) {
    passwordOk = await bcrypt.compare(password, user.passwordHash);
  } else {
    await bcrypt.compare(password, dummy);
  }
  if (!user || !passwordOk) {
    return res.status(401).json(genericAuthError());
  }
  req.session.userId = user.id;
  req.session.email = user.email;
  req.session.planId = user.planId;
  return res.json({ ok: true });
});

authRouter.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.json({ ok: true });
  });
});

authRouter.get("/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "unauthorized" });
  }
  return res.json({
    user: {
      id: req.session.userId,
      email: req.session.email,
      planId: req.session.planId,
    },
  });
});

authRouter.post("/extension-token", extensionTokenLimiter, (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "unauthorized" });
  }
  const token = crypto.randomBytes(32).toString("hex");
  const ttlMs = 24 * 60 * 60 * 1000;
  extensionTokens.set(token, {
    userId: req.session.userId,
    planId: req.session.planId,
    exp: Date.now() + ttlMs,
  });
  return res.json({
    token,
    expiresAt: new Date(Date.now() + ttlMs).toISOString(),
  });
});
