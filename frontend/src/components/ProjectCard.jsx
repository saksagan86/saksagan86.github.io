import { Link } from "react-router";

// children: optionele beheerknoppen die de pagina meegeeft.
export default function ProjectCard({ project, children }) {
  return (
    <article className="card">
      <h2>{project.titel}</h2>
      <p className="meta">{project.categorie}</p>
      <Link to={`/projects/${project.id}`}>Bekijk project</Link>
      {children}
    </article>
  );
}
