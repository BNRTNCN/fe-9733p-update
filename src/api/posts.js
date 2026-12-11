import { apiClient } from "./client.js";

export const postsApi = {
  // Tüm postları listele (GET /posts)
  getAll: () => apiClient("/posts"),

  // Kullanıcıya ait postları listele (GET /users/:userId/posts)
  getByUserId: (userId) => apiClient(`/users/${userId}/posts`),

  // Tekil post detayı (GET /posts/:postId)
  getById: (postId) => apiClient(`/posts/${postId}`),

  // Post yorumlarını getir (GET /posts/:postId/comments)
  getComments: (postId) => apiClient(`/posts/${postId}/comments`),

  // Yeni post oluştur (POST /posts)
  create: (postData) =>
    apiClient("/posts", {
      method: "POST",
      body: JSON.stringify(postData),
    }),

  // Post güncelle (PUT /posts/:postId)
  update: (postId, postData) =>
    apiClient(`/posts/${postId}`, {
      method: "PUT",
      body: JSON.stringify(postData),
    }),
};
