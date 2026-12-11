import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      photos: [],
      posts: [],

      toggleFavoritePhoto: (photo) => {
        const currentPhotos = get().photos;
        const exists = currentPhotos.some((item) => item.id === photo.id);

        if (exists) {
          set({ photos: currentPhotos.filter((item) => item.id !== photo.id) });
        } else {
          set({ photos: [...currentPhotos, photo] });
        }
      },

      isPhotoFavorite: (photoId) => {
        return get().photos.some((item) => item.id === photoId);
      },

      toggleFavoritePost: (post) => {
        const currentPosts = get().posts;
        const exists = currentPosts.some((item) => item.id === post.id);

        if (exists) {
          set({ posts: currentPosts.filter((item) => item.id !== post.id) });
        } else {
          set({ posts: [...currentPosts, post] });
        }
      },

      isPostFavorite: (postId) => {
        return get().posts.some((item) => item.id === postId);
      },

      clearFavorites: () => {
        set({ photos: [], posts: [] });
      },
    }),
    {
      name: "favorites-storage",
    }
  )
);