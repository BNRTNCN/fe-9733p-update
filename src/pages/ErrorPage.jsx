import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";

/**
 * Route loader/render hatalarını ve eşleşmeyen 404 rotalarını gösterir.
 */
export default function ErrorPage() {
  const error = useRouteError();

  let title = "404 - Sayfa Bulunamadı";
  let message = "Aradığınız sayfa bulunamadı veya taşınmış olabilir.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} - ${error.statusText || "Sayfa Bulunamadı"}`;
    if (typeof error.data === "string" && error.data) {
      message = error.data;
    }
  } else if (error instanceof Error) {
    title = "Bir hata oluştu";
    message = error.message;
  }

  return (
    <div className="hero-card" style={{ maxWidth: "640px", margin: "40px auto" }}>
      <div className="hero-banner">
        <span className="user-id-pill" style={{ color: "var(--danger)" }}>
          ⚠ Hata
        </span>
        <Link to="/users" className="btn btn-outline" style={{ padding: "5px 12px", fontSize: "0.8rem" }}>
          ← Kullanıcılara Dön
        </Link>
      </div>
      <div className="hero-body">
        <h1 className="page-title" style={{ marginBottom: "10px" }}>
          {title}
        </h1>
        <p className="card-subtitle" style={{ marginBottom: "18px" }}>
          {message}
        </p>
        <Link to="/users" className="btn btn-primary">
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
