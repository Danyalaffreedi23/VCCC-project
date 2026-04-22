import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div>
      <header className="nav glass">
        <div className="nav-brand">SentinelAI</div>
        <nav className="nav-links">
          <Link to="/">Home</Link>
          {user ? (
            <>
              <Link to="/extension/link">Link extension</Link>
              <button type="button" className="secondary" onClick={() => void logout()}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
