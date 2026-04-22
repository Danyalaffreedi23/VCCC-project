"use strict";
(() => {
  // extension/src/sw.ts
  var DEFAULT_API_BASE = "http://127.0.0.1:8787";
  async function getApiBase() {
    const { apiBase } = await chrome.storage.local.get("apiBase");
    return typeof apiBase === "string" && apiBase.length > 0 ? apiBase.replace(/\/$/, "") : DEFAULT_API_BASE;
  }
  async function getToken() {
    const { extensionToken } = await chrome.storage.session.get("extensionToken");
    return typeof extensionToken === "string" && extensionToken.length > 0 ? extensionToken : null;
  }
  async function apiFetch(path, init) {
    const base = await getApiBase();
    const token = await getToken();
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(`${base}${path}`, { ...init, headers });
  }
  async function postAgentEvents(items) {
    const token = await getToken();
    if (!token) return { ok: false, status: 401 };
    const batchId = globalThis.crypto.randomUUID();
    const res = await apiFetch("/api/agent/events", {
      method: "POST",
      body: JSON.stringify({ batchId, items })
    });
    return { ok: res.ok, status: res.status };
  }
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "SAVE_EXTENSION_TOKEN") {
      void chrome.storage.session.set({ extensionToken: message.token }).then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
      return true;
    }
    if (message?.type === "QUEUE_AGENT_EVENT") {
      void postAgentEvents([message.item]).then((r) => sendResponse(r)).catch(() => sendResponse({ ok: false, status: 0 }));
      return true;
    }
    return false;
  });
  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name !== "policy_refresh") return;
    const token = await getToken();
    if (!token) return;
    const res = await apiFetch("/api/agent/policy", { method: "GET" });
    if (!res.ok) return;
    const policy = await res.json().catch(() => ({}));
    await chrome.storage.local.set({ lastPolicyVersion: policy?.version ?? null, lastPolicyAt: Date.now() });
  });
  chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create("policy_refresh", { periodInMinutes: 30 });
  });
})();
