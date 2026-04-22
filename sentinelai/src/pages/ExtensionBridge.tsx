import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiExtensionToken } from "../lib/authApi";

const MESSAGE_SOURCE = "sentinelai-extension-bridge";

export function ExtensionBridge() {
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<"idle" | "working" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !user) return;

    let cancelled = false;
    (async () => {
      setStatus("working");
      setMessage(null);
      const res = await apiExtensionToken();
      if (cancelled) return;
      if ("error" in res) {
        setStatus("error");
        setMessage("Could not mint an extension token. Are you signed in?");
        return;
      }

      window.postMessage(
        {
          source: MESSAGE_SOURCE,
          type: "SENTINEL_EXTENSION_TOKEN",
          token: res.token,
          expiresAt: res.expiresAt,
        },
        window.location.origin,
      );

      setStatus("sent");
      setMessage("Token sent to the Browser Shield extension (if installed). You can close this tab.");
    })();

    return () => {
      cancelled = true;
    };
  }, [loading, user]);

  if (!loading && !user) return <Navigate to="/login" replace />;

  return (
    <div className="glass stack" style={{ padding: 22 }}>
      <h1 style={{ margin: 0, fontSize: 22 }}>Link Browser Shield extension</h1>
      <p className="muted">
        This uses your existing cookie session to mint a short-lived extension token. It does not embed the token in
        the URL.
      </p>
      <div className="muted">
        Status:{" "}
        <strong>
          {loading || status === "idle" || status === "working"
            ? "Working…"
            : status === "sent"
              ? "Done"
              : "Error"}
        </strong>
      </div>
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}
