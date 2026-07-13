import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../app/providers/useApp";

export default function RequireBackoffice({ children }) {
  const { isLoggedIn, isAdmin, isStaff } = useApp();
  const location = useLocation();

  useEffect(() => {
    if (isLoggedIn && !isAdmin && !isStaff) {
      alert("Bạn không có quyền truy cập khu quản lý.");
    }
  }, [isLoggedIn, isAdmin, isStaff]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin && !isStaff) {
    return <Navigate to="/" replace />;
  }

  return children;
}
