import { usersApi, postsApi, albumsApi, todosApi } from "../api/index.js";

export async function usersLoader() {
  return usersApi.getAll();
}

export async function userDetailLoader({ params }) {
  const user = await usersApi.getById(params.userId);
  if (!user) {
    throw new Response("Kullanıcı bulunamadı.", { status: 404, statusText: "Not Found" });
  }
  return user;
}

export async function postsLoader() {
  const [posts, users] = await Promise.all([postsApi.getAll(), usersApi.getAll()]);
  return { posts, users };
}

export async function albumsLoader() {
  const [albums, users] = await Promise.all([albumsApi.getAll(), usersApi.getAll()]);
  return { albums, users };
}

export async function todosLoader() {
  const [todos, users] = await Promise.all([todosApi.getAll(), usersApi.getAll()]);
  return { todos, users };
}

export async function postDetailLoader({ params }) {
  const [user, post, comments] = await Promise.all([
    usersApi.getById(params.userId),
    postsApi.getById(params.postId),
    postsApi.getComments(params.postId),
  ]);

  if (!user || !post || String(post.userId) !== String(params.userId)) {
    throw new Response("Bu kullanıcıya ait gönderi bulunamadı.", { status: 404, statusText: "Not Found" });
  }

  return { user, post, comments };
}

export async function albumDetailLoader({ params }) {
  const [user, album, photos] = await Promise.all([
    usersApi.getById(params.userId),
    albumsApi.getById(params.albumId),
    albumsApi.getPhotos(params.albumId),
  ]);

  if (!user || !album || String(album.userId) !== String(params.userId)) {
    throw new Response("Bu kullanıcıya ait albüm bulunamadı.", { status: 404, statusText: "Not Found" });
  }

  return { user, album, photos };
}
