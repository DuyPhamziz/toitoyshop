import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { notificationService } from '../../services/notificationService';

/**
 * ProtectedRoute - Route yêu cầu đăng nhập
 */
export function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (!isLoggedIn) {
      notificationService.warning('Vui lòng đăng nhập');
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * AdminRoute - Route chỉ admin có thể truy cập
 */
export function AdminRoute({ children }) {
  const { isLoggedIn, isAdmin } = useAuth();

  useEffect(() => {
    if (isLoggedIn && !isAdmin()) {
      notificationService.error('Bạn không có quyền truy cập trang này');
    }
  }, [isLoggedIn, isAdmin]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

/**
 * StaffRoute - Route chỉ staff và admin có thể truy cập
 */
export function StaffRoute({ children }) {
  const { isLoggedIn, getUserRole } = useAuth();
  const role = getUserRole();

  useEffect(() => {
    if (isLoggedIn && role !== 'staff' && role !== 'admin') {
      notificationService.error('Bạn không có quyền truy cập trang này');
    }
  }, [isLoggedIn, role]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'staff' && role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

/**
 * PublicRoute - Route công khai (redirect nếu đã login)
 */
export function PublicRoute({ children, redirectTo = '/' }) {
  const { isLoggedIn } = useAuth();

  if (isLoggedIn) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}
