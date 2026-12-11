const BASE_URL = import.meta.env?.VITE_API_BASE_URL || "https://jsonplaceholder.typicode.com";

export async function apiClient(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Hatası (${response.status}): ${endpoint}`);
  }

  return response.json();
}
