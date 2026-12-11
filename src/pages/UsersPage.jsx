import { useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { usersApi } from "../api";

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UsersPage() {
  const loadedUsers = useLoaderData();
  const [users, setUsers] = useState(loadedUsers);
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    username: "",
    email: "",
    companyName: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.username.trim() || !formState.email.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await usersApi.create({
        name: formState.name.trim(),
        username: formState.username.trim(),
        email: formState.email.trim(),
        company: { name: formState.companyName.trim() || "Bağımsız" },
      });

      setUsers((prev) => [
        ...prev,
        {
          ...created,
          id: created.id ?? Date.now(),
          company: created.company ?? { name: formState.companyName.trim() || "Bağımsız" },
          isLocal: true,
        },
      ]);
      setFormState({ name: "", username: "", email: "", companyName: "" });
      setShowForm(false);
      setFeedback({
        type: "success",
        text: `Üye #${created.id} API'ye gönderildi (JSONPlaceholder simülasyonu olarak listeye eklendi).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Üye oluşturulamadı.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>
            Kullanıcılar
          </h1>
          <span className="user-id-pill" style={{ fontSize: "0.8rem", padding: "5px 12px" }}>
            Toplam {users.length} Üye
          </span>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
          {showForm ? "✕ Formu Kapat" : "+ Yeni Üye"}
        </button>
      </div>

      {feedback && (
        <div className={`status-banner ${feedback.type === "error" ? "error" : ""}`}>
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreateUser} className="form-card">
          <h3>Yeni Üye Oluştur</h3>
          <div className="form-grid">
            <input
              type="text"
              className="form-input"
              placeholder="Ad Soyad"
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              type="text"
              className="form-input"
              placeholder="Kullanıcı adı"
              value={formState.username}
              onChange={(e) => setFormState((prev) => ({ ...prev, username: e.target.value }))}
              required
            />
            <input
              type="email"
              className="form-input"
              placeholder="E-posta"
              value={formState.email}
              onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              type="text"
              className="form-input"
              placeholder="Şirket (opsiyonel)"
              value={formState.companyName}
              onChange={(e) => setFormState((prev) => ({ ...prev, companyName: e.target.value }))}
            />
          </div>
          <div className="form-actions">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
              İptal
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Kaydediliyor..." : "Üyeyi Oluştur"}
            </button>
          </div>
        </form>
      )}

      <div className="grid-cards">
        {users.map((user) => (
          <div key={user.id} className="user-card">
            <div className="user-card-banner">
              <span className="user-id-pill">#{String(user.id).padStart(2, "0")}</span>
            </div>

            <div className="user-card-body">
              <div className="user-avatar-ring">{getInitials(user.name)}</div>

              <h3 className="user-name">{user.name}</h3>
              <span className="user-handle">@{user.username.toLowerCase()}</span>

              <div className="user-meta-box">
                <div className="user-meta-row" title={user.email}>
                  <span>✉</span>
                  <span>{user.email}</span>
                </div>
                <div className="user-meta-row" title={user.company?.name}>
                  <span>◈</span>
                  <span>{user.company?.name}</span>
                </div>
              </div>

              <div className="user-card-footer">
                {user.isLocal ? (
                  <span className="user-id-pill" style={{ color: "#4ade80", display: "inline-block" }}>
                    ✓ Yeni Üye (Simülasyon)
                  </span>
                ) : (
                  <Link to={`/users/${user.id}`} className="btn btn-primary" style={{ width: "100%" }}>
                    Profili Görüntüle →
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
