import { useMemo, useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { albumsApi } from "../api";

export default function AlbumsPage() {
  const { albums, users } = useLoaderData();
  const [albumsList, setAlbumsList] = useState(albums);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState({
    userId: String(users[0]?.id ?? 1),
    title: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const filteredAlbums = useMemo(() => {
    const query = search.trim().toLowerCase();
    return albumsList.filter((album) => {
      const matchesUser =
        selectedUserId === "all" || String(album.userId) === selectedUserId;
      const matchesQuery = !query || album.title.toLowerCase().includes(query);
      return matchesUser && matchesQuery;
    });
  }, [albumsList, search, selectedUserId]);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!formState.title.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await albumsApi.create({
        userId: Number(formState.userId),
        title: formState.title.trim(),
      });
      setAlbumsList((prev) => [
        {
          ...created,
          id: created.id ?? Date.now(),
          userId: Number(formState.userId),
          isLocal: true,
        },
        ...prev,
      ]);
      setFormState((prev) => ({ ...prev, title: "" }));
      setShowForm(false);
      setFeedback({
        type: "success",
        text: `Albüm #${created.id} API'ye gönderildi (JSONPlaceholder simülasyonu olarak listeye eklendi).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Albüm oluşturulamadı.",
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
            🖼️ Tüm Albümler
          </h1>
          <span className="user-id-pill">{filteredAlbums.length} Albüm</span>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn btn-primary"
        >
          {showForm ? "✕ Formu Kapat" : "+ Yeni Albüm"}
        </button>
      </div>

      {feedback && (
        <div className={`status-banner ${feedback.type === "error" ? "error" : ""}`}>
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreateAlbum} className="form-card">
          <h3>Yeni Albüm Oluştur</h3>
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
              placeholder="Albüm adı..."
              value={formState.title}
              onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>
          <div className="form-actions">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
              İptal
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Oluşturuluyor..." : "Albümü Oluştur"}
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar">
        <input
          type="search"
          className="form-input"
          style={{ flex: "1 1 260px" }}
          placeholder="Albüm başlığında ara..."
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

      {filteredAlbums.length === 0 ? (
        <div className="user-meta-box" style={{ textAlign: "center", padding: "28px" }}>
          Filtreye uyan albüm bulunamadı.
        </div>
      ) : (
        <div className="grid-cards">
          {filteredAlbums.map((album) => {
            const owner = userMap.get(album.userId);
            return (
              <div key={album.id} className="user-card" style={{ minHeight: "auto" }}>
                <div className="user-card-banner" style={{ height: "54px", justifyContent: "space-between", alignItems: "center" }}>
                  {owner ? (
                    <Link
                      to={`/users/${owner.id}`}
                      className="user-id-pill"
                      style={{ color: "var(--primary)" }}
                    >
                      👤 @{owner.username.toLowerCase()}
                    </Link>
                  ) : (
                    <span />
                  )}
                  <span className="user-id-pill">Albüm #{album.id}</span>
                </div>
                <div className="user-card-body" style={{ paddingTop: "18px" }}>
                  <h3 className="user-name" style={{ marginBottom: "16px" }}>
                    📁 {album.title}
                  </h3>
                  <div className="user-card-footer">
                    {album.isLocal ? (
                      <span className="user-id-pill" style={{ color: "#4ade80" }}>
                        ✓ Yeni Oluşturuldu (Simülasyon)
                      </span>
                    ) : (
                      <Link
                        to={`/users/${album.userId}/albums/${album.id}`}
                        className="btn btn-primary"
                        style={{ width: "100%" }}
                      >
                        Fotoğrafları Gör →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
