import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../../components/layout/admin/AdminHeader";
import AdminMenu from "../../components/layout/admin/AdminMenu";

export default function AdminLayout() {
  return (
    <div className="admin-shell flex h-screen flex-col overflow-hidden bg-slate-950">
      <AdminHeader />
      <div className="mx-auto flex min-h-0 w-full max-w-[1800px] flex-1 overflow-hidden">
        <AdminMenu />
        <main className="min-w-0 flex-1 overflow-y-auto bg-slate-50 p-4 text-slate-900 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
