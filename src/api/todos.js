import { apiClient } from "./client.js";

export const todosApi = {
  // Tüm todo'ları listele (GET /todos)
  getAll: () => apiClient("/todos"),

  // Kullanıcıya ait todo'ları listele (GET /users/:userId/todos)
  getByUserId: (userId) => apiClient(`/users/${userId}/todos`),

  // Yeni todo oluştur (POST /todos)
  create: (todoData) =>
    apiClient("/todos", {
      method: "POST",
      body: JSON.stringify(todoData),
    }),

  // Todo güncelle (PATCH /todos/:todoId)
  update: (todoId, todoData) =>
    apiClient(`/todos/${todoId}`, {
      method: "PATCH",
      body: JSON.stringify(todoData),
    }),
};