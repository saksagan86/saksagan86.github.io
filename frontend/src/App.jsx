import { NavLink, Route, Routes } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <>
      <header className="site-header">
        <p className="logo">Portfolio</p>
        <nav aria-label="Hoofdmenu">
          <NavLink to="/projects">Projecten</NavLink>
          <NavLink to="/blog">Blog</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/blog" element={<BlogpostsPage />} />
          <Route path="/blog/:blogpostId" element={<BlogpostPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>Portfolio – WPFW 2026</p>
      </footer>
    </>
  );
}
