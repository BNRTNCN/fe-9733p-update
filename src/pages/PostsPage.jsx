import { useMemo, useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { postsApi } from "../api";
import { useFavoritesStore } from "../store/useFavoritesStore";

export default function PostsPage() {
  const { posts, users } = useLoaderData();
  const [postsList, setPostsList] = useState(posts);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState({
    userId: String(users[0]?.id ?? 1),
    title: "",
    body: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { toggleFavoritePost, isPostFavorite } = useFavoritesStore();

  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return postsList.filter((post) => {
      const matchesUser =
        selectedUserId === "all" || String(post.userId) === selectedUserId;
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.body.toLowerCase().includes(query);
      return matchesUser && matchesQuery;
    });
  }, [postsList, search, selectedUserId]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.body.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await postsApi.create({
        userId: Number(formState.userId),
        title: formState.title.trim(),
        body: formState.body.trim(),
      });
      setPostsList((prev) => [
        {
          ...created,
          id: created.id ?? Date.now(),
          userId: Number(formState.userId),
          isLocal: true,
        },
        ...prev,
      ]);
      setFormState((prev) => ({ ...prev, title: "", body: "" }));
      setShowForm(false);
      setFeedback({
        type: "success",
        text: `Gönderi #${created.id} API'ye gönderildi (JSONPlaceholder simülasyonu olarak listeye eklendi).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gönderi oluşturulamadı.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>
            📝 Tüm Gönderiler
          </h1>
          <span className="user-id-pill">{filteredPosts.length} Gönderi</span>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn btn-primary"
        >
          {showForm ? "✕ Formu Kapat" : "+ Yeni Gönderi"}
        </button>
      </div>

      {feedback && (
        <div className={`status-banner ${feedback.type === "error" ? "error" : ""}`}>
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreatePost} className="form-card">
          <h3>Yeni Gönderi Oluştur</h3>
          <div className="form-grid">
            <select
              className="form-select"
              value={formState.userId}
              onChange={(e) => setFormState((prev) => ({ ...prev, userId: e.target.value }))}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} (@{u.username.toLowerCase()})
                </option>
              ))}
            </select>
            <input
              type="text"
              className="form-input"
              placeholder="Gönderi başlığı..."
              value={formState.title}
              onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>
          <textarea
            className="form-textarea"
            placeholder="Gönderi içeriği..."
            value={formState.body}
            onChange={(e) => setFormState((prev) => ({ ...prev, body: e.target.value }))}
            required
          />
          <div className="form-actions">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
              İptal
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Gönderiliyor..." : "Gönderiyi Yayınla"}
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar">
        <input
          type="search"
          className="form-input"
          style={{ flex: "1 1 260px" }}
          placeholder="Başlık veya içerikte ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ flex: "0 1 240px" }}
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
        >
          <option value="all">Tüm Kullanıcılar</option>
          {users.map((u) => (
            <option key={u.id} value={String(u.id)}>
              @{u.username.toLowerCase()} ({u.name})
            </option>
          ))}
        </select>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="user-meta-box" style={{ textAlign: "center", padding: "28px" }}>
          Filtreye uyan gönderi bulunamadı.
        </div>
      ) : (
        <div className="list-stack">
          {filteredPosts.map((post) => {
            const author = userMap.get(post.userId);
            const isFav = isPostFavorite(post.id);

            return (
              <div key={post.id} className="modern-item" style={{ alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                    <span className="user-id-pill">#{post.id}</span>
                    {author && (
                      <Link
                        to={`/users/${author.id}`}
                        className="user-id-pill"
                        style={{ color: "var(--primary)" }}
                      >
                        👤 @{author.username.toLowerCase()}
                      </Link>
                    )}
                    {post.isLocal && (
                      <span className="user-id-pill" style={{ color: "#4ade80" }}>
                        ✓ Yeni (Simülasyon)
                      </span>
                    )}
                  </div>
                  <strong style={{ display: "block", color: "var(--text-main)", marginBottom: "4px" }}>
                    {post.title}
                  </strong>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.84rem" }}>
                    {post.body}
                  </p>
                </div>

                <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                  <button
                    onClick={() => toggleFavoritePost(post)}
                    className={`heart-btn ${isFav ? "active" : "inactive"}`}
                    title={isFav ? "Favorilerden çıkar" : "Favorilere ekle"}
                  >
                    ♥
                  </button>
                  {!post.isLocal && (
                    <Link
                      to={`/users/${post.userId}/posts/${post.id}`}
                      className="btn btn-outline"
                      style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                    >
                      Oku →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
