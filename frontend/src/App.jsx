import { useEffect, useState } from "react";
import { getProjects } from "./api/projects.js";

export default function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function laadProjecten() {
      try {
        const data = await getProjects(controller.signal);
        setProjects(data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    laadProjecten();
    return () => controller.abort();
  }, []);

  if (loading) return <p>Projecten laden...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (projects.length === 0) return <p>Er zijn nog geen projecten.</p>;

  return (
    <main>
      <h1>Projecten</h1>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <strong>{project.titel}</strong> – {project.categorie}
          </li>
        ))}
      </ul>
    </main>
  );
}
