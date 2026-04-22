import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await login(email, password);
      if (!res.ok) setError("Sign-in failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="glass stack" style={{ padding: 22, maxWidth: 560 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22 }}>Sign in</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Sessions use HTTP-only cookies on the API origin (proxied as <code>/api</code> in dev).
        </p>
      </div>
      <form className="stack" onSubmit={onSubmit}>
        <div className="stack">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
          />
        </div>
        <div className="stack">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
          />
        </div>
        {error ? <div className="danger">{error}</div> : null}
        <button type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
