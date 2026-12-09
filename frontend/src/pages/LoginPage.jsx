import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.js";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Melding die de registratiepagina meestuurt.
  const message = location.state?.message;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ email, wachtwoord });
      navigate("/projects");
    } catch (err) {
      setError(
        err.status === 401 ? "E-mailadres of wachtwoord klopt niet." : err.message,
      );
      setWachtwoord("");
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return <p>Je bent ingelogd als {user.email}.</p>;
  }

  return (
    <section className="form-page">
      <h1>Inloggen</h1>
      {message && <p role="status" className="melding succes">{message}</p>}
      {error && <p role="alert" className="melding fout">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">E-mailadres</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="wachtwoord">Wachtwoord</label>
        <input
          id="wachtwoord"
          type="password"
          autoComplete="current-password"
          value={wachtwoord}
          onChange={(e) => setWachtwoord(e.target.value)}
          required
        />

        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Inloggen"}
        </button>
      </form>

      <p>
        Nog geen account? <Link to="/register">Registreer hier</Link>.
      </p>
    </section>
  );
}
