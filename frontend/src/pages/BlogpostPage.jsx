import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  const { blogpostId } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const data = await getBlogpost(blogpostId, c.signal);
        if (c.signal.aborted) return;
        setBlogpost(data);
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
  }, [blogpostId]);

  if (status === "loading") return <p role="status">Blogpost laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
  if (status === "notfound") {
    return (
      <section>
        <h1>Blogpost niet gevonden</h1>
        <p>Er bestaat geen blogpost met id {blogpostId}.</p>
        <Link to="/blog">Terug naar blog</Link>
      </section>
    );
  }

  return (
    <article>
      <h1>{blogpost.titel}</h1>
      <p className="meta">
        {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}
      </p>
      <p className="inhoud">{blogpost.inhoud}</p>
      <Link to="/blog">Terug naar blog</Link>
    </article>
  );
}
