const apiBase = () => import.meta.env.VITE_API_URL || "";

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function apiLogin(email: string, password: string): Promise<{ ok: true } | { error: string }> {
  const res = await fetch(`${apiBase()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  const data = (await parseJson(res)) as { ok?: boolean; error?: string } | null;
  if (!res.ok) return { error: data?.error || "request_failed" };
  return { ok: true };
}

export async function apiLogout(): Promise<void> {
  await fetch(`${apiBase()}/api/auth/logout`, { method: "POST", credentials: "include" });
}

export async function apiMe(): Promise<{
  user: { id: string; email: string; planId: string };
} | null> {
  const res = await fetch(`${apiBase()}/api/auth/me`, { credentials: "include" });
  if (!res.ok) return null;
  return (await parseJson(res)) as { user: { id: string; email: string; planId: string } };
}

export async function apiExtensionToken(): Promise<{ token: string; expiresAt: string } | { error: string }> {
  const res = await fetch(`${apiBase()}/api/auth/extension-token`, {
    method: "POST",
    credentials: "include",
  });
  const data = (await parseJson(res)) as { token?: string; expiresAt?: string; error?: string } | null;
  if (!res.ok) return { error: data?.error || "request_failed" };
  if (!data?.token || !data?.expiresAt) return { error: "invalid_response" };
  return { token: data.token, expiresAt: data.expiresAt };
}
