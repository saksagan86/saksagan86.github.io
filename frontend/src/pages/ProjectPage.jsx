import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const data = await getProject(projectId, c.signal);
        if (c.signal.aborted) return;
        setProject(data);
        setStatus("success");
      } catch (err) {
        if (c.signal.aborted) return;
        if (err.status === 404) {
          setStatus("notfound");
        } else {
          setError(err.message);
          setStatus("error");
        }
      }
    }

    load();
    return () => c.abort();
  }, [projectId]);

  if (status === "loading") return <p role="status">Project laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
  if (status === "notfound") {
    return (
      <section>
        <h1>Project niet gevonden</h1>
        <p>Er bestaat geen project met id {projectId}.</p>
        <Link to="/projects">Terug naar projecten</Link>
      </section>
    );
  }

  return (
    <article>
      <h1>{project.titel}</h1>
      <p className="meta">
        {project.categorie} · {new Date(project.datum).toLocaleDateString("nl-NL")}
      </p>
      <p>{project.beschrijving}</p>
      {project.gitHubUrl && (
        <p>
          <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
            Bekijk op GitHub
          </a>
        </p>
      )}
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}
