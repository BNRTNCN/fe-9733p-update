import { apiClient } from "./client.js";

export const albumsApi = {
  // Tüm albümleri listele (GET /albums)
  getAll: () => apiClient("/albums"),

  // Kullanıcıya ait albümleri listele (GET /users/:userId/albums)
  getByUserId: (userId) => apiClient(`/users/${userId}/albums`),

  // Tekil albüm detayı (GET /albums/:albumId)
  getById: (albumId) => apiClient(`/albums/${albumId}`),

  // Albüme ait fotoğrafları getir (GET /albums/:albumId/photos)
  getPhotos: (albumId) => apiClient(`/albums/${albumId}/photos`),

  // Yeni albüm oluştur (POST /albums)
  create: (albumData) =>
    apiClient("/albums", {
      method: "POST",
      body: JSON.stringify(albumData),
    }),

  // Albüm güncelle (PUT /albums/:albumId)
  update: (albumId, albumData) =>
    apiClient(`/albums/${albumId}`, {
      method: "PUT",
      body: JSON.stringify(albumData),
    }),
};