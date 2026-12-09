import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.js";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register({ email, wachtwoord });
      navigate("/login", {
        state: { message: "Account aangemaakt met de rol Gast. Log nu in." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-page">
      <h1>Registreren</h1>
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
          autoComplete="new-password"
          aria-describedby="wachtwoord-hulp"
          value={wachtwoord}
          onChange={(e) => setWachtwoord(e.target.value)}
          required
        />
        <p id="wachtwoord-hulp" className="hulp">
          Minstens 6 tekens, met een hoofdletter, kleine letter, cijfer en leesteken.
        </p>

        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Account aanmaken"}
        </button>
      </form>

      <p>
        Al een account? <Link to="/login">Log hier in</Link>.
      </p>
    </section>
  );
}
