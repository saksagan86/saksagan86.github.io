import { useEffect, useState } from "react";
import { getBlogposts } from "../api/blogposts.js";
import BlogpostCard from "../components/BlogpostCard.jsx";

export default function BlogpostsPage() {
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      try {
        const data = await getBlogposts(c.signal);
        if (c.signal.aborted) return;
        setBlogposts(data);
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

  if (status === "loading") return <p role="status">Blogposts laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
  if (status === "empty") return <p>Er zijn nog geen blogposts.</p>;

  return (
    <section aria-labelledby="blog-titel">
      <h1 id="blog-titel">Blog</h1>
      <div className="cards">
        {blogposts.map((blogpost) => (
          <BlogpostCard key={blogpost.id} blogpost={blogpost} />
        ))}
      </div>
    </section>
  );
}
