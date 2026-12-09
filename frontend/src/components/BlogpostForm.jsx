import { useState } from "react";

const vandaag = () => new Date().toISOString().slice(0, 10);

// blogpost is null bij een nieuwe blogpost, anders de blogpost die je wijzigt.
export default function BlogpostForm({ blogpost, onSave, onCancel, busy }) {
  const [titel, setTitel] = useState(blogpost?.titel ?? "");
  const [inhoud, setInhoud] = useState(blogpost?.inhoud ?? "");
  const [publicatiedatum, setPublicatiedatum] = useState(
    blogpost?.publicatiedatum?.slice(0, 10) ?? vandaag(),
  );
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    // React controleert de invoer; de API controleert daarna opnieuw.
    if (titel.trim() === "") return setError("Vul een titel in.");
    if (inhoud.trim() === "") return setError("Vul de inhoud in.");

    await onSave({
      titel: titel.trim(),
      inhoud: inhoud.trim(),
      publicatiedatum,
    });
  }

  return (
    <form className="beheer-form" onSubmit={submit} noValidate>
      <h2>{blogpost ? "Blogpost wijzigen" : "Nieuwe blogpost"}</h2>
      {error && <p role="alert" className="melding fout">{error}</p>}

      <label htmlFor="blogpost-titel">Titel</label>
      <input
        id="blogpost-titel"
        value={titel}
        maxLength={100}
        onChange={(e) => setTitel(e.target.value)}
      />

      <label htmlFor="blogpost-inhoud">Inhoud</label>
      <textarea
        id="blogpost-inhoud"
        rows={6}
        value={inhoud}
        onChange={(e) => setInhoud(e.target.value)}
      />

      <label htmlFor="blogpost-datum">Publicatiedatum</label>
      <input
        id="blogpost-datum"
        type="date"
        value={publicatiedatum}
        onChange={(e) => setPublicatiedatum(e.target.value)}
      />

      <div className="acties">
        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Opslaan"}
        </button>
        <button type="button" className="secundair" onClick={onCancel} disabled={busy}>
          Annuleren
        </button>
      </div>
    </form>
  );
}
