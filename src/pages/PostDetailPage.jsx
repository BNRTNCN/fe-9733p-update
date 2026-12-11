import { useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { postsApi } from "../api";
import { useFavoritesStore } from "../store/useFavoritesStore";

export default function PostDetailPage() {
  const { user, post: loadedPost, comments } = useLoaderData();
  const [postEdits, setPostEdits] = useState(null);
  const post = postEdits && postEdits.id === loadedPost.id ? postEdits : loadedPost;

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: post.title, body: post.body });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { toggleFavoritePost, isPostFavorite } = useFavoritesStore();
  const isFav = isPostFavorite(post.id);

  const handleOpenEdit = () => {
    setEditForm({ title: post.title, body: post.body });
    setEditing((v) => !v);
    setFeedback(null);
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.body.trim()) return;

    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...post,
        title: editForm.title.trim(),
        body: editForm.body.trim(),
      };
      const updated = await postsApi.update(post.id, payload);
      setPostEdits({ ...payload, ...updated, id: post.id });
      setEditing(false);
      setFeedback({ type: "success", text: "Gönderi API'ye gönderildi ve güncellendi." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gönderi güncellenemedi.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {feedback && (
        <div className={`status-banner ${feedback.type === "error" ? "error" : ""}`}>
          {feedback.text}
        </div>
      )}

      <article className="hero-card">
        <div className="hero-banner" style={{ flexWrap: "wrap", gap: "8px" }}>
          <Link to={`/users/${user.id}`} className="user-id-pill" style={{ color: "var(--primary)", fontSize: "0.82rem" }}>
            👤 @{user.username.toLowerCase()}
          </Link>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleOpenEdit} className="btn btn-outline">
              {editing ? "✕ İptal" : "✎ Düzenle"}
            </button>
            <button onClick={() => toggleFavoritePost(post)} className={`btn ${isFav ? "btn-danger" : "btn-outline"}`}>
              {isFav ? "♥ Favorilerde" : "♡ Favorilere Ekle"}
            </button>
          </div>
        </div>

        <div className="hero-body">
          {editing ? (
            <form onSubmit={handleUpdatePost} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                type="text"
                className="form-input"
                value={editForm.title}
                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
              <textarea
                className="form-textarea"
                value={editForm.body}
                onChange={(e) => setEditForm((prev) => ({ ...prev, body: e.target.value }))}
                required
              />
              <div className="form-actions">
                <button type="button" onClick={() => setEditing(false)} className="btn btn-outline">
                  İptal
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="page-title" style={{ marginBottom: "14px" }}>{post.title}</h1>
              <div className="user-meta-box" style={{ marginBottom: 0, fontSize: "0.95rem", color: "var(--text-main)" }}>
                {post.body}
              </div>
            </>
          )}
        </div>
      </article>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3>💬 Yorumlar</h3>
        <span className="user-id-pill">{comments.length} Yorum</span>
      </div>

      <div className="list-stack">
        {comments.map((comment) => (
          <div key={comment.id} className="modern-item" style={{ flexDirection: "column", alignItems: "stretch", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ color: "var(--text-main)" }}>{comment.name}</strong>
              <span className="user-id-pill">{comment.email}</span>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>{comment.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
