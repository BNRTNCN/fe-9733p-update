import { useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { albumsApi } from "../api";
import { useFavoritesStore } from "../store/useFavoritesStore";

export default function AlbumDetailPage() {
  const { user, album: loadedAlbum, photos } = useLoaderData();
  const [albumEdits, setAlbumEdits] = useState(null);
  const album = albumEdits && albumEdits.id === loadedAlbum.id ? albumEdits : loadedAlbum;

  const [editing, setEditing] = useState(false);
  const [titleInput, setTitleInput] = useState(album.title);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { toggleFavoritePhoto, isPhotoFavorite } = useFavoritesStore();

  const handleOpenEdit = () => {
    setTitleInput(album.title);
    setEditing((v) => !v);
    setFeedback(null);
  };

  const handleUpdateAlbum = async (e) => {
    e.preventDefault();
    if (!titleInput.trim()) return;

    setSaving(true);
    setFeedback(null);
    try {
      const payload = { ...album, title: titleInput.trim() };
      const updated = await albumsApi.update(album.id, payload);
      setAlbumEdits({ ...payload, ...updated, id: album.id });
      setEditing(false);
      setFeedback({ type: "success", text: "Albüm başlığı API'ye gönderildi ve güncellendi." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Albüm güncellenemedi.",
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

      <div className="hero-card">
        <div className="hero-banner" style={{ flexWrap: "wrap", gap: "8px" }}>
          <Link
            to={`/users/${user.id}`}
            className="user-id-pill"
            style={{ color: "var(--primary)", fontSize: "0.82rem" }}
          >
            👤 @{user.username.toLowerCase()}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button onClick={handleOpenEdit} className="btn btn-outline" style={{ padding: "5px 12px", fontSize: "0.8rem" }}>
              {editing ? "✕ İptal" : "✎ Düzenle"}
            </button>
            <span className="user-id-pill">{photos.length} Fotoğraf</span>
          </div>
        </div>
        <div className="hero-body">
          {editing ? (
            <form onSubmit={handleUpdateAlbum} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                className="form-input"
                style={{ flex: "1 1 260px" }}
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                required
              />
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </form>
          ) : (
            <h1 className="page-title" style={{ marginBottom: 0 }}>
              🖼️ {album.title}
            </h1>
          )}
        </div>
      </div>

      <div className="grid-photos">
        {photos.map((photo) => {
          const isFav = isPhotoFavorite(photo.id);
          const photoWithUser = { userId: user.id, ...photo };

          return (
            <div key={photo.id} className="photo-card">
              <div className="photo-img-wrap">
                <img
                  src={photo.thumbnailUrl}
                  alt={photo.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://picsum.photos/seed/${photo.id}/200/200`;
                  }}
                />
                <button
                  onClick={() => toggleFavoritePhoto(photoWithUser)}
                  className={`photo-floating-heart ${isFav ? "active" : "inactive"}`}
                  title={isFav ? "Favorilerden çıkar" : "Favorilere ekle"}
                >
                  ♥
                </button>
              </div>
              <div className="photo-body">
                <p style={{ fontSize: "0.85rem", fontWeight: 500 }}>{photo.title}</p>
                <span className="user-id-pill" style={{ alignSelf: "flex-start" }}>
                  #{photo.id}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
