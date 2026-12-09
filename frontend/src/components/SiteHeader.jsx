import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.js";

export default function SiteHeader() {
  const { user, checking, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await logout();
      navigate("/projects");
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="site-header">
      <p className="logo">Portfolio</p>
      <nav aria-label="Hoofdmenu">
        <NavLink to="/projects">Projecten</NavLink>
        <NavLink to="/blog">Blog</NavLink>
      </nav>

      <div className="account">
        {checking ? null : user ? (
          <>
            <span>
              {user.email} ({user.rollen.join(", ")})
            </span>
            <button type="button" onClick={handleLogout} disabled={busy}>
              Uitloggen
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Inloggen</NavLink>
            <NavLink to="/register">Registreren</NavLink>
          </>
        )}
      </div>
    </header>
  );
}
