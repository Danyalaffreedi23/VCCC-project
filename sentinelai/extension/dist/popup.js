"use strict";
(() => {
  // extension/src/popup.ts
  var DEFAULT_API = "http://127.0.0.1:8787";
  var BRIDGE_PATH = "/extension/link";
  function setStatus(text) {
    const el = document.getElementById("status");
    if (el) el.innerHTML = `<code>${text}</code>`;
  }
  async function load() {
    const { apiBase } = await chrome.storage.local.get("apiBase");
    const input = document.getElementById("apiBase");
    if (input) input.value = typeof apiBase === "string" && apiBase.length > 0 ? apiBase : DEFAULT_API;
  }
  async function saveApiBase() {
    const input = document.getElementById("apiBase");
    if (!input) return;
    const v = input.value.trim().replace(/\/$/, "");
    await chrome.storage.local.set({ apiBase: v.length ? v : DEFAULT_API });
    setStatus("saved_api_base");
  }
  async function openBridge() {
    const tab = await chrome.tabs.create({ url: `http://localhost:5173${BRIDGE_PATH}` });
    setStatus(`opened_tab:${tab.id ?? "?"}`);
  }
  async function refreshPolicy() {
    setStatus("fetching_policy");
    const { extensionToken } = await chrome.storage.session.get("extensionToken");
    if (typeof extensionToken !== "string" || !extensionToken.length) {
      setStatus("missing_token");
      return;
    }
    const { apiBase } = await chrome.storage.local.get("apiBase");
    const base = typeof apiBase === "string" && apiBase.length > 0 ? apiBase.replace(/\/$/, "") : DEFAULT_API;
    const res = await fetch(`${base}/api/agent/policy`, {
      headers: { Authorization: `Bearer ${extensionToken}`, Accept: "application/json" }
    });
    setStatus(res.ok ? `policy_ok:${res.status}` : `policy_err:${res.status}`);
  }
  document.getElementById("save")?.addEventListener("click", () => void saveApiBase());
  document.getElementById("openBridge")?.addEventListener("click", () => void openBridge());
  document.getElementById("refreshPolicy")?.addEventListener("click", () => void refreshPolicy());
  void load();
})();
