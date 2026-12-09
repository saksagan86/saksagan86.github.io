import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="card">
      <h2>{project.titel}</h2>
      <p className="meta">{project.categorie}</p>
      <Link to={`/projects/${project.id}`}>Bekijk project</Link>
    </article>
  );
}
