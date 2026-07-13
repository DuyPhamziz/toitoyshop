import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../app/providers/useApp";

export default function RequireAdmin({ children }) {
  const { isLoggedIn, isAdmin } = useApp();
  const location = useLocation();

  useEffect(() => {
    if (isLoggedIn && !isAdmin) {
      alert("Bạn không có quyền truy cập trang quản trị.");
    }
  }, [isLoggedIn, isAdmin]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
