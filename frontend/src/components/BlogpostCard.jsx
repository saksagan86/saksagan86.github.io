import { Link } from "react-router";

// children: optionele beheerknoppen die de pagina meegeeft.
export default function BlogpostCard({ blogpost, children }) {
  const datum = new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL");

  return (
    <article className="card">
      <h2>{blogpost.titel}</h2>
      <p className="meta">{datum}</p>
      <Link to={`/blog/${blogpost.id}`}>Lees blogpost</Link>
      {children}
    </article>
  );
}
