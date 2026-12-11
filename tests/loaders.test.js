import test from "node:test";
import assert from "node:assert/strict";
import {
  usersLoader,
  userDetailLoader,
  postsLoader,
  albumsLoader,
  todosLoader,
  postDetailLoader,
  albumDetailLoader,
} from "../src/router/loaders.js";

function installRouteFetchMock(routes) {
  globalThis.fetch = async (url) => {
    const pathname = new URL(url).pathname;
    if (!(pathname in routes)) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => routes[pathname] };
  };
}

test("list loaders fetch users, posts, albums, and todos", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  installRouteFetchMock({
    "/users": [{ id: 1, name: "Leanne" }],
    "/posts": [{ id: 10, userId: 1, title: "Post" }],
    "/albums": [{ id: 20, userId: 1, title: "Album" }],
    "/todos": [{ id: 30, userId: 1, title: "Todo", completed: false }],
  });

  assert.equal((await usersLoader()).length, 1);
  assert.equal((await postsLoader()).posts[0].id, 10);
  assert.equal((await albumsLoader()).albums[0].id, 20);
  assert.equal((await todosLoader()).todos[0].id, 30);
});

test("userDetailLoader returns user or throws 404 Response when null", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  installRouteFetchMock({
    "/users/1": { id: 1, name: "Leanne" },
    "/users/2": null,
  });

  const user = await userDetailLoader({ params: { userId: "1" } });
  assert.equal(user.id, 1);

  await assert.rejects(
    () => userDetailLoader({ params: { userId: "2" } }),
    (err) => err instanceof Response && err.status === 404
  );
});

test("postDetailLoader and albumDetailLoader reject mismatched userId with 404", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  installRouteFetchMock({
    "/users/1": { id: 1, username: "Bret" },
    "/users/2": { id: 2, username: "Antonette" },
    "/posts/1": { id: 1, userId: 1, title: "Hello", body: "World" },
    "/posts/1/comments": [{ id: 1, postId: 1, name: "Comment" }],
    "/albums/1": { id: 1, userId: 1, title: "Photos" },
    "/albums/1/photos": [{ id: 1, albumId: 1, title: "Pic" }],
  });

  const validPost = await postDetailLoader({ params: { userId: "1", postId: "1" } });
  assert.equal(validPost.post.id, 1);
  assert.equal(validPost.comments.length, 1);

  const validAlbum = await albumDetailLoader({ params: { userId: "1", albumId: "1" } });
  assert.equal(validAlbum.album.id, 1);
  assert.equal(validAlbum.photos.length, 1);

  await assert.rejects(
    () => postDetailLoader({ params: { userId: "2", postId: "1" } }),
    (err) => err instanceof Response && err.status === 404
  );

  await assert.rejects(
    () => albumDetailLoader({ params: { userId: "2", albumId: "1" } }),
    (err) => err instanceof Response && err.status === 404
  );
});
