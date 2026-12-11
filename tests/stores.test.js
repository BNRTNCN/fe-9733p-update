import test from "node:test";
import assert from "node:assert/strict";

function installMemoryStorage() {
  const store = new Map();
  globalThis.window = globalThis;
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

installMemoryStorage();

const { useFavoritesStore } = await import("../src/store/useFavoritesStore.js");
const { useThemeStore } = await import("../src/store/useThemeStore.js");

test("useFavoritesStore toggles photos/posts and clears favorites", () => {
  const store = useFavoritesStore.getState();
  store.clearFavorites();

  const photo = { id: 10, albumId: 1, userId: 1, title: "Sunset" };
  const post = { id: 20, userId: 1, title: "Hello" };

  store.toggleFavoritePhoto(photo);
  store.toggleFavoritePost(post);

  assert.equal(useFavoritesStore.getState().isPhotoFavorite(10), true);
  assert.equal(useFavoritesStore.getState().isPostFavorite(20), true);

  store.toggleFavoritePhoto(photo);
  assert.equal(useFavoritesStore.getState().isPhotoFavorite(10), false);
  assert.equal(useFavoritesStore.getState().posts.length, 1);

  store.clearFavorites();
  assert.equal(useFavoritesStore.getState().photos.length, 0);
  assert.equal(useFavoritesStore.getState().posts.length, 0);
});

test("useThemeStore toggles between dark and light", () => {
  assert.equal(useThemeStore.getState().theme, "dark");
  useThemeStore.getState().toggleTheme();
  assert.equal(useThemeStore.getState().theme, "light");
  useThemeStore.getState().toggleTheme();
  assert.equal(useThemeStore.getState().theme, "dark");
});
