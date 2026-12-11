import test from "node:test";
import assert from "node:assert/strict";
import { apiClient } from "../src/api/client.js";
import { usersApi, postsApi, albumsApi, todosApi } from "../src/api/index.js";

function createFetchMock({ ok = true, status = 200, body = {} } = {}) {
  const calls = [];
  const mock = async (url, options) => {
    calls.push({ url, options });
    return {
      ok,
      status,
      json: async () => body,
    };
  };
  return { mock, calls };
}

test("apiClient targets jsonplaceholder.typicode.com and merges headers", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const { mock, calls } = createFetchMock({ body: [{ id: 1 }] });
  globalThis.fetch = mock;

  const result = await apiClient("/users", {
    method: "POST",
    headers: { "X-Custom": "1" },
    body: JSON.stringify({ name: "Ada" }),
  });

  assert.deepEqual(result, [{ id: 1 }]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://jsonplaceholder.typicode.com/users");
  assert.equal(calls[0].options.method, "POST");
  assert.equal(
    calls[0].options.headers["Content-Type"],
    "application/json; charset=UTF-8"
  );
  assert.equal(calls[0].options.headers["X-Custom"], "1");
});

test("apiClient throws on HTTP errors instead of returning fake fallback data", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const { mock } = createFetchMock({ ok: false, status: 404, body: {} });
  globalThis.fetch = mock;

  await assert.rejects(
    () => apiClient("/users/999"),
    /API Hatası \(404\): \/users\/999/
  );
});

test("resource API wrappers call expected endpoints and methods", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const { mock, calls } = createFetchMock({ body: { id: 1 } });
  globalThis.fetch = mock;

  await usersApi.getAll();
  await usersApi.getById(2);
  await postsApi.getByUserId(2);
  await postsApi.getComments(3);
  await albumsApi.getPhotos(4);
  await todosApi.update(5, { completed: true });

  assert.deepEqual(
    calls.map((c) => [c.url, c.options.method ?? "GET"]),
    [
      ["https://jsonplaceholder.typicode.com/users", "GET"],
      ["https://jsonplaceholder.typicode.com/users/2", "GET"],
      ["https://jsonplaceholder.typicode.com/users/2/posts", "GET"],
      ["https://jsonplaceholder.typicode.com/posts/3/comments", "GET"],
      ["https://jsonplaceholder.typicode.com/albums/4/photos", "GET"],
      ["https://jsonplaceholder.typicode.com/todos/5", "PATCH"],
    ]
  );
});
