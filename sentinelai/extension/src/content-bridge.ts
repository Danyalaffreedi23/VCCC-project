const PAGE_SOURCE = "sentinelai-extension-bridge";

window.addEventListener("message", (event: MessageEvent) => {
  if (event.source !== window) return;
  if (event.origin !== window.location.origin) return;
  const data = event.data as { source?: string; type?: string; token?: string; expiresAt?: string };
  if (!data || data.source !== PAGE_SOURCE) return;
  if (data.type !== "SENTINEL_EXTENSION_TOKEN" || typeof data.token !== "string") return;

  void chrome.runtime.sendMessage({
    type: "SAVE_EXTENSION_TOKEN",
    token: data.token,
    expiresAt: typeof data.expiresAt === "string" ? data.expiresAt : "",
  });
});

function clipboardClassification(ev: ClipboardEvent): string {
  const types = ev.clipboardData ? Array.from(ev.clipboardData.types) : [];
  if (!types.length) return "empty";
  return `mime:${types.sort().join("|")}`;
}

document.addEventListener(
  "paste",
  (ev) => {
    void chrome.runtime.sendMessage({
      type: "QUEUE_AGENT_EVENT",
      item: {
        type: "paste",
        classification: clipboardClassification(ev),
        urlHost: location.hostname,
        metadata: { signal: "paste_mime_types_only" },
      },
    });
  },
  true,
);
