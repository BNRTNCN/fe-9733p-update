import { useState } from "react";
import { Link } from "react-router-dom";
import { useFavoritesStore } from "../store/useFavoritesStore";

function getPhotoSrc(photo) {
  if (!photo.thumbnailUrl || photo.thumbnailUrl === "https://picsum.photos") {
    return `https://picsum.photos/seed/${photo.id}/200/200`;
  }
  return photo.thumbnailUrl;
}

export default function FavoritesPage() {
  const { photos, posts, toggleFavoritePhoto, toggleFavoritePost, clearFavorites } =
    useFavoritesStore();
  const [filter, setFilter] = useState("all"); // 'all' | 'photos' | 'posts'

  const totalCount = photos.length + posts.length;

  return (
    <div>
      {/* Üst Hero Banner Kartı */}
      <div className="hero-card">
        <div className="hero-banner" style={{ flexWrap: "wrap", gap: "8px" }}>
          <Link to="/users" className="btn btn-outline" style={{ padding: "5px 12px", fontSize: "0.8rem" }}>
            ← Keşfetmeye Dön
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="user-id-pill">Toplam {totalCount} Kayıtlı Öğe</span>
            {totalCount > 0 && (
              <button
                onClick={clearFavorites}
                className="btn btn-danger"
                style={{ padding: "5px 12px", fontSize: "0.8rem" }}
              >
                ✕ Tümünü Temizle
              </button>
            )}
          </div>
        </div>
        <div className="hero-body">
          <h1 className="page-title" style={{ marginBottom: "6px" }}>♥ Favorilerim</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Kaydettiğiniz fotoğraflara tıklayarak albümlerine gidebilir veya listenizden çıkarabilirsiniz.
          </p>
        </div>
      </div>

      {/* Filtre Sekmeleri */}
      <div role="tablist" className="tablist">
        <button
          role="tab"
          aria-selected={filter === "all"}
          onClick={() => setFilter("all")}
          className={`tab-btn ${filter === "all" ? "active" : ""}`}
        >
          Tümü ({totalCount})
        </button>
        <button
          role="tab"
          aria-selected={filter === "photos"}
          onClick={() => setFilter("photos")}
          className={`tab-btn ${filter === "photos" ? "active" : ""}`}
        >
          🖼️ Fotoğraflar ({photos.length})
        </button>
        <button
          role="tab"
          aria-selected={filter === "posts"}
          onClick={() => setFilter("posts")}
          className={`tab-btn ${filter === "posts" ? "active" : ""}`}
        >
          📝 Postlar ({posts.length})
        </button>
      </div>

      {/* Favori Fotoğraflar Bölümü */}
      {(filter === "all" || filter === "photos") && (
        <section style={{ marginBottom: "36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3>🖼️ Favori Fotoğraflar</h3>
            <span className="user-id-pill">{photos.length} Fotoğraf</span>
          </div>

          {photos.length === 0 ? (
            <div className="user-meta-box" style={{ textAlign: "center", padding: "28px" }}>
              Henüz favorilere eklenmiş bir fotoğraf bulunmuyor.
            </div>
          ) : (
            <div className="grid-photos">
              {photos.map((photo) => {
                const albumUrl =
                  photo.userId != null && photo.albumId != null
                    ? `/users/${photo.userId}/albums/${photo.albumId}`
                    : null;
                const imgElement = (
                  <img
                    src={getPhotoSrc(photo)}
                    alt={photo.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://picsum.photos/seed/${photo.id}/200/200`;
                    }}
                  />
                );

                return (
                  <div key={photo.id} className="photo-card">
                    {albumUrl ? (
                      <Link to={albumUrl} className="photo-img-wrap">
                        {imgElement}
                      </Link>
                    ) : (
                      <div className="photo-img-wrap">{imgElement}</div>
                    )}
                    <div className="photo-body">
                      <div>
                        <span className="user-id-pill" style={{ marginBottom: "8px", display: "inline-block" }}>
                          Albüm #{photo.albumId}
                        </span>
                        {albumUrl ? (
                          <Link
                            to={albumUrl}
                            style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-main)" }}
                          >
                            {photo.title}
                          </Link>
                        ) : (
                          <span style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-main)" }}>
                            {photo.title}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => toggleFavoritePhoto(photo)}
                        className="btn btn-danger"
                        style={{ width: "100%", marginTop: "6px" }}
                      >
                        ✕ Favorilerden Kaldır
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Favori Postlar Bölümü */}
      {(filter === "all" || filter === "posts") && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3>📝 Favori Postlar</h3>
            <span className="user-id-pill">{posts.length} Gönderi</span>
          </div>

          {posts.length === 0 ? (
            <div className="user-meta-box" style={{ textAlign: "center", padding: "28px" }}>
              Henüz favorilere eklenmiş bir gönderi bulunmuyor.
            </div>
          ) : (
            <div className="list-stack">
              {posts.map((post) => {
                const postUrl =
                  !post.isLocal && post.userId != null
                    ? `/users/${post.userId}/posts/${post.id}`
                    : null;

                return (
                  <div key={post.id} className="modern-item">
                    <div style={{ flex: 1 }}>
                      <span className="user-id-pill" style={{ marginRight: "10px" }}>
                        Post #{post.id}
                      </span>
                      {postUrl ? (
                        <Link
                          to={postUrl}
                          style={{ fontWeight: 600, color: "var(--text-main)" }}
                        >
                          {post.title}
                        </Link>
                      ) : (
                        <span style={{ fontWeight: 600, color: "var(--text-main)" }}>
                          {post.title}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {postUrl ? (
                        <Link
                          to={postUrl}
                          className="btn btn-outline"
                          style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                        >
                          Aç →
                        </Link>
                      ) : (
                        <span className="user-id-pill" style={{ color: "#4ade80" }}>
                          Simülasyon
                        </span>
                      )}
                      <button
                        onClick={() => toggleFavoritePost(post)}
                        className="btn btn-danger"
                        style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                      >
                        ✕ Kaldır
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
