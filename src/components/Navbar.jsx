import { NavLink, Link } from "react-router-dom";
import { useFavoritesStore } from "../store/useFavoritesStore";
import { useThemeStore } from "../store/useThemeStore";

export default function Navbar() {
  const photosCount = useFavoritesStore((state) => state.photos.length);
  const postsCount = useFavoritesStore((state) => state.posts.length);
  const totalCount = photosCount + postsCount;
  const { theme, toggleTheme } = useThemeStore();

  const navClass = ({ isActive }) => `nav-link ${isActive ? "active-nav" : ""}`;

  return (
    <nav className="navbar">
      {/* Marka Logosu */}
      <Link to="/users" className="navbar-brand">
        <span className="brand-icon">◈</span>
        <span>SocialHub</span>
      </Link>

      {/* Sağ Menü Alanı */}
      <div className="navbar-links">
        <NavLink to="/users" className={navClass}>
          ✦ Üyeler
        </NavLink>
        <NavLink to="/posts" className={navClass}>
          📝 Postlar
        </NavLink>
        <NavLink to="/albums" className={navClass}>
          🖼️ Albümler
        </NavLink>
        <NavLink to="/todos" className={navClass}>
          ✅ Todolar
        </NavLink>

        <span className="nav-divider" />

        <NavLink to="/favorites" className={navClass}>
          <span>♥ Koleksiyonum</span>
          <span className="nav-count">({totalCount})</span>
        </NavLink>

        <span className="nav-divider" />

        <button onClick={toggleTheme} className="theme-btn">
          {theme === "light" ? "🌙 Gece" : "☀️ Gündüz"}
        </button>
      </div>
    </nav>
  );
}
