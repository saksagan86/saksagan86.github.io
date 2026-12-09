import { useEffect, useState } from "react";
import {
  createBlogpost,
  deleteBlogpost,
  getBlogposts,
  updateBlogpost,
} from "../api/blogposts.js";
import { useAuth } from "../auth/AuthContext.js";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";

export default function BlogpostsPage() {
  const { user, canEdit } = useAuth();
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // Beheer: undefined = formulier dicht, null = nieuwe blogpost, object = wijzigen.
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
  }, [versie]);

  function openForm(blogpost) {
    setMessage("");
    setActionError("");
    setEditing(blogpost);
  }

  async function saveBlogpost(values) {
    const isNieuw = editing === null;
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      if (isNieuw) await createBlogpost(values);
      else await updateBlogpost(editing.id, values);
      setEditing(undefined);
      setMessage(isNieuw ? "Blogpost toegevoegd." : "Blogpost gewijzigd.");
      setVersie((v) => v + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBlogpost(blogpost) {
    if (!window.confirm(`Blogpost '${blogpost.titel}' verwijderen?`)) return;
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      await deleteBlogpost(blogpost.id);
      setMessage("Blogpost verwijderd.");
      setVersie((v) => v + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="blog-titel">
      <div className="pagina-kop">
        <h1 id="blog-titel">Blog</h1>
        {canEdit && editing === undefined && (
          <button type="button" onClick={() => openForm(null)}>
            Nieuwe blogpost
          </button>
        )}
      </div>

      {user && !canEdit && (
        <p className="hulp">
          Je bent ingelogd als Gast: je kunt alles bekijken. Alleen een Editor of Admin kan
          blogposts beheren.
        </p>
      )}

      {message && <p role="status" className="melding succes">{message}</p>}
      {actionError && <p role="alert" className="melding fout">{actionError}</p>}

      {canEdit && editing !== undefined && (
        <BlogpostForm
          key={editing?.id ?? "nieuw"}
          blogpost={editing}
          busy={busy}
          onSave={saveBlogpost}
          onCancel={() => setEditing(undefined)}
        />
      )}

      {status === "loading" && <p role="status">Blogposts laden...</p>}
      {status === "error" && <p role="alert">Ophalen mislukt: {error}</p>}
      {status === "empty" && <p>Er zijn nog geen blogposts.</p>}
      {status === "success" && (
        <div className="cards">
          {blogposts.map((blogpost) => (
            <BlogpostCard key={blogpost.id} blogpost={blogpost}>
              {canEdit && (
                <div className="acties">
                  <button type="button" onClick={() => openForm(blogpost)} disabled={busy}>
                    Wijzigen
                  </button>
                  <button
                    type="button"
                    className="gevaar"
                    onClick={() => removeBlogpost(blogpost)}
                    disabled={busy}
                  >
                    Verwijderen
                  </button>
                </div>
              )}
            </BlogpostCard>
          ))}
        </div>
      )}
    </section>
  );
}
