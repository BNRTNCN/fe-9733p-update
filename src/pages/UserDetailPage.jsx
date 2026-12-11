import { useState, useEffect } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { usersApi, postsApi, albumsApi, todosApi } from "../api";

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const TAB_FETCHERS = {
  posts: (userId) => postsApi.getByUserId(userId),
  albums: (userId) => albumsApi.getByUserId(userId),
  todos: (userId) => todosApi.getByUserId(userId),
};

export default function UserDetailPage() {
  const loadedUser = useLoaderData();
  const [userEdits, setUserEdits] = useState(null);
  const user = userEdits && userEdits.id === loadedUser.id ? userEdits : loadedUser;

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user.name,
    email: user.email,
    companyName: user.company?.name || "",
  });
  const [savingUser, setSavingUser] = useState(false);
  const [userFeedback, setUserFeedback] = useState(null);

  const [activeTab, setActiveTab] = useState("posts");
  const [reloadCount, setReloadCount] = useState(0);
  const [tabState, setTabState] = useState({ key: null, data: [], error: null });

  const requestKey = `${loadedUser.id}:${activeTab}:${reloadCount}`;
  const loading = tabState.key !== requestKey;
  const tabData = loading ? [] : tabState.data;
  const tabError = loading ? null : tabState.error;

  useEffect(() => {
    let isMounted = true;
    const currentKey = `${loadedUser.id}:${activeTab}:${reloadCount}`;

    const fetchTabData = async () => {
      try {
        const fetcher = TAB_FETCHERS[activeTab];
        const data = fetcher ? await fetcher(loadedUser.id) : [];
        if (isMounted) {
          setTabState({ key: currentKey, data, error: null });
        }
      } catch (err) {
        if (isMounted) {
          setTabState({
            key: currentKey,
            data: [],
            error: err instanceof Error ? err.message : "Veriler yüklenemedi.",
          });
        }
      }
    };

    fetchTabData();
    return () => {
      isMounted = false;
    };
  }, [loadedUser.id, activeTab, reloadCount]);

  const handleOpenEdit = () => {
    setEditForm({
      name: user.name,
      email: user.email,
      companyName: user.company?.name || "",
    });
    setEditing((v) => !v);
    setUserFeedback(null);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim()) return;

    setSavingUser(true);
    setUserFeedback(null);
    try {
      const payload = {
        ...user,
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        company: {
          ...user.company,
          name: editForm.companyName.trim() || user.company?.name || "",
        },
      };
      const updated = await usersApi.update(user.id, payload);
      setUserEdits({ ...payload, ...updated, id: user.id });
      setEditing(false);
      setUserFeedback({
        type: "success",
        text: "Profil bilgileri API'ye gönderildi ve güncellendi.",
      });
    } catch (err) {
      setUserFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Profil güncellenemedi.",
      });
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleTodo = async (todo) => {
    const nextCompleted = !todo.completed;
    setTabState((prev) => ({
      ...prev,
      data: prev.data.map((item) =>
        item.id === todo.id ? { ...item, completed: nextCompleted } : item
      ),
    }));

    try {
      await todosApi.update(todo.id, { completed: nextCompleted });
    } catch {
      setTabState((prev) => ({
        ...prev,
        data: prev.data.map((item) =>
          item.id === todo.id ? { ...item, completed: todo.completed } : item
        ),
      }));
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <Link to="/users" className="btn btn-outline">
          ← Tüm Kullanıcılara Dön
        </Link>
        <button onClick={handleOpenEdit} className="btn btn-outline">
          {editing ? "✕ İptal" : "✎ Profili Düzenle"}
        </button>
      </div>

      {userFeedback && (
        <div className={`status-banner ${userFeedback.type === "error" ? "error" : ""}`}>
          {userFeedback.text}
        </div>
      )}

      {editing && (
        <form onSubmit={handleUpdateUser} className="form-card">
          <h3>Profili Güncelle</h3>
          <div className="form-grid">
            <input
              type="text"
              className="form-input"
              placeholder="Ad Soyad"
              value={editForm.name}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              type="email"
              className="form-input"
              placeholder="E-posta"
              value={editForm.email}
              onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              type="text"
              className="form-input"
              placeholder="Şirket"
              value={editForm.companyName}
              onChange={(e) => setEditForm((prev) => ({ ...prev, companyName: e.target.value }))}
            />
          </div>
          <div className="form-actions">
            <button type="button" onClick={() => setEditing(false)} className="btn btn-outline">
              İptal
            </button>
            <button type="submit" disabled={savingUser} className="btn btn-primary">
              {savingUser ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
            </button>
          </div>
        </form>
      )}

      <div className="hero-card">
        <div className="hero-banner" style={{ justifyContent: "flex-end", alignItems: "flex-start" }}>
          <span className="user-id-pill">Üye #{String(user.id).padStart(2, "0")}</span>
        </div>

        <div className="hero-body" style={{ paddingTop: 0 }}>
          <div className="user-avatar-ring">{getInitials(user.name)}</div>

          <h1 className="page-title" style={{ marginBottom: "4px" }}>{user.name}</h1>
          <span className="user-handle">@{user.username.toLowerCase()}</span>

          <div className="user-meta-box" style={{ flexDirection: "row", flexWrap: "wrap", gap: "20px", marginBottom: 0 }}>
            <div className="user-meta-row"><span>✉</span><span>{user.email}</span></div>
            <div className="user-meta-row"><span>◈</span><span>{user.company?.name}</span></div>
          </div>
        </div>
      </div>

      <div role="tablist" className="tablist">
        <button
          role="tab"
          aria-selected={activeTab === "posts"}
          onClick={() => setActiveTab("posts")}
          className={`tab-btn ${activeTab === "posts" ? "active" : ""}`}
        >
          📝 Posts
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "albums"}
          onClick={() => setActiveTab("albums")}
          className={`tab-btn ${activeTab === "albums" ? "active" : ""}`}
        >
          🖼️ Albums
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "todos"}
          onClick={() => setActiveTab("todos")}
          className={`tab-btn ${activeTab === "todos" ? "active" : ""}`}
        >
          ✅ Todos
        </button>
      </div>

      {loading && <div className="loader-text">⏳ Yükleniyor...</div>}

      {!loading && tabError && (
        <div className="user-meta-box" style={{ textAlign: "center", padding: "24px", gap: "12px", alignItems: "center" }}>
          <span style={{ color: "var(--danger)" }}>⚠ {tabError}</span>
          <button onClick={() => setReloadCount((c) => c + 1)} className="btn btn-outline">
            Tekrar Dene
          </button>
        </div>
      )}

      {!loading && !tabError && activeTab === "posts" && (
        <div className="list-stack">
          {tabData.map((post) => (
            <Link key={post.id} to={`/users/${user.id}/posts/${post.id}`} className="modern-item">
              <div>
                <span className="user-id-pill" style={{ marginRight: "10px" }}>#{post.id}</span>
                <strong style={{ color: "var(--text-main)" }}>{post.title}</strong>
              </div>
              <span className="btn btn-outline" style={{ padding: "5px 12px", fontSize: "0.8rem" }}>Oku →</span>
            </Link>
          ))}
        </div>
      )}

      {!loading && !tabError && activeTab === "albums" && (
        <div className="grid-cards">
          {tabData.map((album) => (
            <div key={album.id} className="user-card" style={{ minHeight: "auto" }}>
              <div className="user-card-banner" style={{ height: "54px" }}>
                <span className="user-id-pill">Albüm #{album.id}</span>
              </div>
              <div className="user-card-body" style={{ paddingTop: "18px" }}>
                <h3 className="user-name" style={{ marginBottom: "16px" }}>📁 {album.title}</h3>
                <div className="user-card-footer">
                  <Link to={`/users/${user.id}/albums/${album.id}`} className="btn btn-primary" style={{ width: "100%" }}>
                    Fotoğrafları Gör →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !tabError && activeTab === "todos" && (
        <div className="list-stack">
          {tabData.map((todo) => (
            <div key={todo.id} className="modern-item">
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggleTodo(todo)}
                  style={{ width: "18px", height: "18px", accentColor: "var(--primary)", cursor: "pointer" }}
                />
                <span style={{ textDecoration: todo.completed ? "line-through" : "none", color: todo.completed ? "var(--text-muted)" : "var(--text-main)" }}>
                  {todo.title}
                </span>
              </label>
              <span className="user-id-pill" style={{ color: todo.completed ? "#4ade80" : "#fbbf24" }}>
                {todo.completed ? "✓ Tamamlandı" : "◷ Bekliyor"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
