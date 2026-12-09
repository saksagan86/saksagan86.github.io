import { useState } from "react";

const vandaag = () => new Date().toISOString().slice(0, 10);

// project is null bij een nieuw project, anders het project dat je wijzigt.
export default function ProjectForm({ project, onSave, onCancel, busy }) {
  const [titel, setTitel] = useState(project?.titel ?? "");
  const [beschrijving, setBeschrijving] = useState(project?.beschrijving ?? "");
  const [categorie, setCategorie] = useState(project?.categorie ?? "");
  const [gitHubUrl, setGitHubUrl] = useState(project?.gitHubUrl ?? "");
  const [datum, setDatum] = useState(project?.datum?.slice(0, 10) ?? vandaag());
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    // React controleert de invoer; de API controleert daarna opnieuw.
    if (titel.trim() === "") return setError("Vul een titel in.");
    if (beschrijving.trim() === "") return setError("Vul een beschrijving in.");
    if (categorie.trim() === "") return setError("Vul een categorie in.");
    if (gitHubUrl.trim() !== "" && !/^https?:\/\//.test(gitHubUrl.trim())) {
      return setError("De GitHub-link moet beginnen met http:// of https://.");
    }

    await onSave({
      titel: titel.trim(),
      beschrijving: beschrijving.trim(),
      categorie: categorie.trim(),
      gitHubUrl: gitHubUrl.trim() || null,
      datum,
    });
  }

  return (
    <form className="beheer-form" onSubmit={submit} noValidate>
      <h2>{project ? "Project wijzigen" : "Nieuw project"}</h2>
      {error && <p role="alert" className="melding fout">{error}</p>}

      <label htmlFor="project-titel">Titel</label>
      <input
        id="project-titel"
        value={titel}
        maxLength={100}
        onChange={(e) => setTitel(e.target.value)}
      />

      <label htmlFor="project-beschrijving">Beschrijving</label>
      <textarea
        id="project-beschrijving"
        rows={4}
        value={beschrijving}
        maxLength={1000}
        onChange={(e) => setBeschrijving(e.target.value)}
      />

      <label htmlFor="project-categorie">Categorie</label>
      <input
        id="project-categorie"
        value={categorie}
        maxLength={50}
        onChange={(e) => setCategorie(e.target.value)}
      />

      <label htmlFor="project-github">GitHub-link (optioneel)</label>
      <input
        id="project-github"
        type="url"
        value={gitHubUrl}
        onChange={(e) => setGitHubUrl(e.target.value)}
      />

      <label htmlFor="project-datum">Datum</label>
      <input
        id="project-datum"
        type="date"
        value={datum}
        onChange={(e) => setDatum(e.target.value)}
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
