import { useEffect, useState } from "react";
import { getProjects } from "../api/projects.js";
import ProjectCard from "../components/ProjectCard.jsx";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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
  }, []);

  if (status === "loading") return <p role="status">Projecten laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
  if (status === "empty") return <p>Er zijn nog geen projecten.</p>;

  return (
    <section aria-labelledby="projecten-titel">
      <h1 id="projecten-titel">Projecten</h1>
      <div className="cards">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
