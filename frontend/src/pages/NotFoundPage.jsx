import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <section>
      <h1>Pagina niet gevonden</h1>
      <p>Deze pagina bestaat niet.</p>
      <Link to="/projects">Naar de projecten</Link>
    </section>
  );
}
