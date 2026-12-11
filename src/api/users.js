import { apiClient } from "./client.js";

export const usersApi = {
  // Listeleme (GET /users)
  getAll: () => apiClient("/users"),

  // Detay (GET /users/:userId)
  getById: (userId) => apiClient(`/users/${userId}`),

  // Oluşturma (POST /users)
  create: (userData) =>
    apiClient("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  // Güncelleme (PUT /users/:userId)
  update: (userId, userData) =>
    apiClient(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    }),
};
