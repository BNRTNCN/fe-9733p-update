import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import UsersPage from "./pages/UsersPage";
import UserDetailPage from "./pages/UserDetailPage";
import PostsPage from "./pages/PostsPage";
import PostDetailPage from "./pages/PostDetailPage";
import AlbumsPage from "./pages/AlbumsPage";
import AlbumDetailPage from "./pages/AlbumDetailPage";
import TodosPage from "./pages/TodosPage";
import FavoritesPage from "./pages/FavoritesPage";
import ErrorPage from "./pages/ErrorPage";
import {
  usersLoader,
  userDetailLoader,
  postsLoader,
  postDetailLoader,
  albumsLoader,
  albumDetailLoader,
  todosLoader,
} from "./router/loaders";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Navigate to="/users" replace /> },
          { path: "users", element: <UsersPage />, loader: usersLoader },
          { path: "users/:userId", element: <UserDetailPage />, loader: userDetailLoader },
          { path: "posts", element: <PostsPage />, loader: postsLoader },
          { path: "users/:userId/posts/:postId", element: <PostDetailPage />, loader: postDetailLoader },
          { path: "albums", element: <AlbumsPage />, loader: albumsLoader },
          { path: "users/:userId/albums/:albumId", element: <AlbumDetailPage />, loader: albumDetailLoader },
          { path: "todos", element: <TodosPage />, loader: todosLoader },
          { path: "favorites", element: <FavoritesPage /> },
          { path: "*", element: <ErrorPage /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
