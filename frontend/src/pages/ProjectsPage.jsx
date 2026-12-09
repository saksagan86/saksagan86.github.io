import { useEffect, useState } from "react";
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../api/projects.js";
import { useAuth } from "../auth/AuthContext.js";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";

export default function ProjectsPage() {
  const { user, canEdit } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // Beheer: undefined = formulier dicht, null = nieuw project, object = wijzigen.
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // Een hogere versie laat het effect de lijst opnieuw ophalen.
  const [versie, setVersie] = useState(0);

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      try {
        const data = await getProjects(c.signal);
        if (c.signal.aborted) return;
        setProjects(data);
        setStatus(data.length ? "success" : "empty");
      } catch (err) {
        if (c.signal.aborted) return;
        setError(err.message);
        setStatus("error");
      }
    }

    load();
    return () => c.abort();
  }, [versie]);

  function openForm(project) {
    setMessage("");
    setActionError("");
    setEditing(project);
  }

  async function saveProject(values) {
    const isNieuw = editing === null;
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      if (isNieuw) await createProject(values);
      else await updateProject(editing.id, values);
      setEditing(undefined);
      setMessage(isNieuw ? "Project toegevoegd." : "Project gewijzigd.");
      setVersie((v) => v + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Project '${project.titel}' verwijderen?`)) return;
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      await deleteProject(project.id);
      setMessage("Project verwijderd.");
      setVersie((v) => v + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="projecten-titel">
      <div className="pagina-kop">
        <h1 id="projecten-titel">Projecten</h1>
        {canEdit && editing === undefined && (
          <button type="button" onClick={() => openForm(null)}>
            Nieuw project
          </button>
        )}
      </div>

      {user && !canEdit && (
        <p className="hulp">
          Je bent ingelogd als Gast: je kunt alles bekijken. Alleen een Editor of Admin kan
          projecten beheren.
        </p>
      )}

      {message && <p role="status" className="melding succes">{message}</p>}
      {actionError && <p role="alert" className="melding fout">{actionError}</p>}

      {canEdit && editing !== undefined && (
        <ProjectForm
          key={editing?.id ?? "nieuw"}
          project={editing}
          busy={busy}
          onSave={saveProject}
          onCancel={() => setEditing(undefined)}
        />
      )}

      {status === "loading" && <p role="status">Projecten laden...</p>}
      {status === "error" && <p role="alert">Ophalen mislukt: {error}</p>}
      {status === "empty" && <p>Er zijn nog geen projecten.</p>}
      {status === "success" && (
        <div className="cards">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project}>
              {canEdit && (
                <div className="acties">
                  <button type="button" onClick={() => openForm(project)} disabled={busy}>
                    Wijzigen
                  </button>
                  <button
                    type="button"
                    className="gevaar"
                    onClick={() => removeProject(project)}
                    disabled={busy}
                  >
                    Verwijderen
                  </button>
                </div>
              )}
            </ProjectCard>
          ))}
        </div>
      )}
    </section>
  );
}
