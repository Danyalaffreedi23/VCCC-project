import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PLANS, SERVICES } from "../data/catalog";

export function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="stack" style={{ gap: 18 }}>
      <section className="glass stack" style={{ padding: 22 }}>
        <h1 style={{ margin: 0, fontSize: 28, letterSpacing: 0.2 }}>Browser Shield</h1>
        <p className="muted" style={{ margin: 0 }}>
          {SERVICES.browser_shield.description}
        </p>
        <div className="row">
          {loading ? (
            <span className="muted">Loading session…</span>
          ) : user ? (
            <>
              <span className="muted">
                Signed in as <strong>{user.email}</strong> (
                {user.planId in PLANS ? PLANS[user.planId as keyof typeof PLANS].name : user.planId})
              </span>
              <Link to="/extension/link">
                <button type="button">Link Chrome extension</button>
              </Link>
            </>
          ) : (
            <Link to="/login">
              <button type="button">Sign in to continue</button>
            </Link>
          )}
        </div>
      </section>

      <section className="glass stack" style={{ padding: 22 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>Plans</h2>
        <div className="stack" style={{ gap: 12 }}>
          {(Object.keys(PLANS) as Array<keyof typeof PLANS>).map((id) => (
            <div key={id} className="stack" style={{ gap: 6 }}>
              <div style={{ fontWeight: 700 }}>{PLANS[id].name}</div>
              <div className="muted">{PLANS[id].tagline}</div>
              <div className="muted">{PLANS[id].browserShield}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
