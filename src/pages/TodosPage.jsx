import { useMemo, useState } from "react";
import { useLoaderData, Link } from "react-router-dom";
import { todosApi } from "../api";

export default function TodosPage() {
  const { todos, users } = useLoaderData();
  const [todosList, setTodosList] = useState(todos);
  const [statusFilter, setStatusFilter] = useState("all"); // all | completed | pending
  const [selectedUserId, setSelectedUserId] = useState("all");
  const [search, setSearch] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newUserId, setNewUserId] = useState(String(users[0]?.id ?? 1));
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const filteredTodos = useMemo(() => {
    const query = search.trim().toLowerCase();
    return todosList.filter((todo) => {
      if (statusFilter === "completed" && !todo.completed) return false;
      if (statusFilter === "pending" && todo.completed) return false;
      if (selectedUserId !== "all" && String(todo.userId) !== selectedUserId) return false;
      if (query && !todo.title.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [todosList, statusFilter, selectedUserId, search]);

  const completedCount = useMemo(
    () => todosList.filter((t) => t.completed).length,
    [todosList]
  );

  const handleCreateTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await todosApi.create({
        userId: Number(newUserId),
        title: newTitle.trim(),
        completed: false,
      });
      setTodosList((prev) => [
        {
          ...created,
          id: created.id ?? Date.now(),
          userId: Number(newUserId),
          completed: false,
        },
        ...prev,
      ]);
      setNewTitle("");
      setFeedback({
        type: "success",
        text: `Görev #${created.id} API'ye gönderildi ve listeye eklendi.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Görev oluşturulamadı.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleTodo = async (todo) => {
    const nextCompleted = !todo.completed;
    setTodosList((prev) =>
      prev.map((item) =>
        item.id === todo.id ? { ...item, completed: nextCompleted } : item
      )
    );

    try {
      await todosApi.update(todo.id, { completed: nextCompleted });
    } catch {
      setTodosList((prev) =>
        prev.map((item) =>
          item.id === todo.id ? { ...item, completed: todo.completed } : item
        )
      );
      setFeedback({
        type: "error",
        text: "Görev durumu güncellenemedi.",
      });
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          ✅ Tüm Görevler
        </h1>
        <span className="user-id-pill">
          {completedCount} / {todosList.length} Tamamlandı
        </span>
      </div>

      {feedback && (
        <div className={`status-banner ${feedback.type === "error" ? "error" : ""}`}>
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleCreateTodo} className="form-card">
        <h3>Yeni Görev Ekle</h3>
        <div className="form-grid">
          <select
            className="form-select"
            value={newUserId}
            onChange={(e) => setNewUserId(e.target.value)}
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
            placeholder="Yapılacak görev..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? "Ekleniyor..." : "+ Görev Ekle"}
          </button>
        </div>
      </form>

      <div role="tablist" className="tablist">
        <button
          role="tab"
          aria-selected={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          className={`tab-btn ${statusFilter === "all" ? "active" : ""}`}
        >
          Tümü ({todosList.length})
        </button>
        <button
          role="tab"
          aria-selected={statusFilter === "completed"}
          onClick={() => setStatusFilter("completed")}
          className={`tab-btn ${statusFilter === "completed" ? "active" : ""}`}
        >
          ✓ Tamamlanan ({completedCount})
        </button>
        <button
          role="tab"
          aria-selected={statusFilter === "pending"}
          onClick={() => setStatusFilter("pending")}
          className={`tab-btn ${statusFilter === "pending" ? "active" : ""}`}
        >
          ◷ Bekleyen ({todosList.length - completedCount})
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="form-input"
          style={{ flex: "1 1 260px" }}
          placeholder="Görevlerde ara..."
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

      {filteredTodos.length === 0 ? (
        <div className="user-meta-box" style={{ textAlign: "center", padding: "28px" }}>
          Filtreye uyan görev bulunamadı.
        </div>
      ) : (
        <div className="list-stack">
          {filteredTodos.map((todo) => {
            const owner = userMap.get(todo.userId);
            return (
              <div key={todo.id} className="modern-item">
                <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", flex: 1 }}>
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

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                  {owner && (
                    <Link
                      to={`/users/${owner.id}`}
                      className="user-id-pill"
                      style={{ color: "var(--primary)" }}
                    >
                      @{owner.username.toLowerCase()}
                    </Link>
                  )}
                  <span className="user-id-pill" style={{ color: todo.completed ? "#4ade80" : "#fbbf24" }}>
                    {todo.completed ? "✓ Tamamlandı" : "◷ Bekliyor"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
