import { Outlet } from "react-router-dom";
import FooterLayout from "../../components/layout/footer/Footer";
import SiteHeader from "../../components/layout/header/SiteHeader";

export default function UserLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50">
      <SiteHeader />
      <main className="relative z-10 flex-1 animate-fade-in-up">
        <Outlet />
      </main>
      <FooterLayout />
    </div>
  );
}
